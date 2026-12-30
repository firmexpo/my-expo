import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import { createAdminOffer } from "@/app/lib/shipping-quote-service";
import {
  invalidJsonResponse,
  shippingQuoteErrorResponse,
} from "@/app/lib/shipping-quote-http";
import {
  adminShippingQuoteOfferSchema,
  shippingQuoteInputError,
} from "@/app/lib/shipping-quote-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 191) {
    return NextResponse.json(
      { ok: false, error: "Shipping quote request not found." },
      { status: 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const parsed = adminShippingQuoteOfferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsed.error) },
      { status: 400 },
    );
  }

  try {
    const updated = await createAdminOffer(id, parsed.data);
    return NextResponse.json({ ok: true, data: updated }, { status: 201 });
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to add the carrier quote right now.",
    );
  }
}
