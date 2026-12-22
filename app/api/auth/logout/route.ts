import { NextResponse } from "next/server";
import { destroyAdminSession } from "@/app/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    await destroyAdminSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin logout failed:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to sign out right now." },
      { status: 500 }
    );
  }
}
