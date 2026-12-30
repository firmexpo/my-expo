import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCarrierOffer } from "@/app/lib/shipping-quote-service";
import {
  invalidJsonResponse,
  shippingQuoteErrorResponse,
} from "@/app/lib/shipping-quote-http";
import {
  shippingQuoteInputError,
  shippingQuoteOfferSchema,
} from "@/app/lib/shipping-quote-validation";
import {
  extractClientIp,
  extractRecaptchaToken,
  verifyRecaptchaToken,
} from "@/lib/recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const referenceSchema = z
  .string()
  .trim()
  .min(1, "Enter the quote request reference.")
  .max(24, "Enter a valid quote request reference.");

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const referenceSource =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).reference
      : undefined;
  const parsedReference = referenceSchema.safeParse(referenceSource);
  if (!parsedReference.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsedReference.error) },
      { status: 400 },
    );
  }

  const parsed = shippingQuoteOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsed.error) },
      { status: 400 },
    );
  }

  const verification = await verifyRecaptchaToken({
    token: extractRecaptchaToken(body),
    action: RECAPTCHA_ACTIONS.carrierOffer,
    remoteIp: extractClientIp(request),
  });
  if (!verification.ok) {
    return NextResponse.json(
      { ok: false, error: verification.error },
      { status: verification.status },
    );
  }

  try {
    const created = await createCarrierOffer(
      parsedReference.data,
      parsed.data,
    );
    return NextResponse.json(
      {
        ok: true,
        data: {
          id: created.id,
          reference: created.reference,
          status: created.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to submit the carrier quote right now.",
    );
  }
}
