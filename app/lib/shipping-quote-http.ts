import { NextResponse } from "next/server";
import { ShippingQuoteError } from "./shipping-quote-service";

export function shippingQuoteErrorResponse(
  error: unknown,
  fallback: string,
): NextResponse {
  if (error instanceof ShippingQuoteError) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: error.status },
    );
  }
  console.error(fallback, error);
  return NextResponse.json({ ok: false, error: fallback }, { status: 500 });
}

export function invalidJsonResponse(): NextResponse {
  return NextResponse.json(
    { ok: false, error: "Invalid request." },
    { status: 400 },
  );
}
