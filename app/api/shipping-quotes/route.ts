import { NextRequest, NextResponse } from "next/server";
import { createQuoteRequest } from "@/app/lib/shipping-quote-service";
import {
  invalidJsonResponse,
  shippingQuoteErrorResponse,
} from "@/app/lib/shipping-quote-http";
import {
  shippingQuoteInputError,
  shippingQuoteRequestSchema,
} from "@/app/lib/shipping-quote-validation";
import {
  extractClientIp,
  extractRecaptchaToken,
  verifyRecaptchaToken,
} from "@/lib/recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const parsed = shippingQuoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsed.error) },
      { status: 400 },
    );
  }

  const verification = await verifyRecaptchaToken({
    token: extractRecaptchaToken(body),
    action: RECAPTCHA_ACTIONS.shippingQuoteRequest,
    remoteIp: extractClientIp(request),
  });
  if (!verification.ok) {
    return NextResponse.json(
      { ok: false, error: verification.error },
      { status: verification.status },
    );
  }

  try {
    const created = await createQuoteRequest(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        data: {
          reference: created.reference,
          trackingPath: created.trackingPath,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to submit the shipping quote request right now.",
    );
  }
}
