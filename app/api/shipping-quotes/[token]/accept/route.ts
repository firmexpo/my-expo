import { NextRequest, NextResponse } from "next/server";
import { acceptOfferByToken } from "@/app/lib/shipping-quote-service";
import {
  invalidJsonResponse,
  shippingQuoteErrorResponse,
} from "@/app/lib/shipping-quote-http";
import {
  shippingQuoteInputError,
  shippingQuoteOfferAcceptSchema,
} from "@/app/lib/shipping-quote-validation";
import {
  extractClientIp,
  extractRecaptchaToken,
  verifyRecaptchaToken,
} from "@/lib/recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ token: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const { token } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const parsed = shippingQuoteOfferAcceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsed.error) },
      { status: 400 },
    );
  }

  const verification = await verifyRecaptchaToken({
    token: extractRecaptchaToken(body),
    action: RECAPTCHA_ACTIONS.acceptQuote,
    remoteIp: extractClientIp(request),
  });
  if (!verification.ok) {
    return NextResponse.json(
      { ok: false, error: verification.error },
      { status: verification.status },
    );
  }

  try {
    const result = await acceptOfferByToken(token, parsed.data.offerId);
    return NextResponse.json({
      ok: true,
      data: {
        status: "AWARDED",
        offerId: result.offerId,
        alreadyAccepted: result.alreadyAccepted,
      },
    });
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to accept the carrier quote right now.",
    );
  }
}
