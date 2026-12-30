import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  getAdminQuoteRequests,
  getPublicCarrierOptions,
} from "@/app/lib/shipping-quote-service";
import { shippingQuoteErrorResponse } from "@/app/lib/shipping-quote-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  try {
    const [items, carriers] = await Promise.all([
      getAdminQuoteRequests(),
      getPublicCarrierOptions(),
    ]);
    return NextResponse.json({ ok: true, data: { items, carriers } });
  } catch (error) {
    return shippingQuoteErrorResponse(
      error,
      "Unable to load shipping quotes right now.",
    );
  }
}
