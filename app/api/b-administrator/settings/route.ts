import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  getSiteSettings,
  saveSiteSettings,
} from "@/app/lib/site-settings-service";
import { validateThumbnailSource } from "@/lib/site-settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ ok: true, data: settings });
  } catch (error) {
    console.error("Failed to load global settings:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load global settings right now." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { ok: false, error: "Invalid settings payload." },
      { status: 400 }
    );
  }

  const rawThumbnailUrl = (body as Record<string, unknown>).thumbnailUrl;
  const thumbnailResult = validateThumbnailSource(rawThumbnailUrl ?? "");
  if (!thumbnailResult.ok) {
    return NextResponse.json(
      { ok: false, error: thumbnailResult.error },
      { status: 400 }
    );
  }

  try {
    const settings = await saveSiteSettings(
      { thumbnailUrl: thumbnailResult.value },
      session.user.id
    );
    return NextResponse.json({ ok: true, data: settings });
  } catch (error) {
    console.error("Failed to save global settings:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to save global settings right now." },
      { status: 500 }
    );
  }
}
