import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  deleteAdminQuoteRequest,
  updateAdminQuoteRequest,
} from "@/app/lib/shipping-quote-service";
import {
  invalidJsonResponse,
  shippingQuoteErrorResponse,
} from "@/app/lib/shipping-quote-http";
import {
  adminShippingQuoteUpdateSchema,
  shippingQuoteInputError,
} from "@/app/lib/shipping-quote-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function validId(id: string): boolean {
  return id.length > 0 && id.length <= 191;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!validId(id)) {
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

  const parsed = adminShippingQuoteUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: shippingQuoteInputError(parsed.error) },
      { status: 400 },
    );
  }

  try {
    const updated = await updateAdminQuoteRequest(id, parsed.data);
    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to update the shipping quote request right now.",
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!validId(id)) {
    return NextResponse.json(
      { ok: false, error: "Shipping quote request not found." },
      { status: 404 },
    );
  }

  try {
    await deleteAdminQuoteRequest(id);
    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to delete the shipping quote request right now.",
    );
  }
}
