import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSession,
  setAdminSessionCookie,
  validateAdminCredentials,
} from "@/app/lib/auth";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

function getClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return request.headers.get("x-real-ip");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid email address and password." },
      { status: 400 }
    );
  }

  try {
    const user = await validateAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );

    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const session = await createAdminSession(user.id, {
      ipAddress: getClientIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    await setAdminSessionCookie(session.token, session.expiresAt);

    return NextResponse.json({
      ok: true,
      user: { email: user.email, name: user.name, role: user.role },
    });
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
