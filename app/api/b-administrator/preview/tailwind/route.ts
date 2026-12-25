import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/app/lib/auth";
import { compileTailwindForPreview } from "@/app/b-administrator/lib/preview-tailwind";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const inputSchema = z.object({
  html: z.string().max(6_000_000),
});

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Keep preview HTML under 6 million characters." },
      { status: 400 }
    );
  }

  try {
    const css = await compileTailwindForPreview(parsed.data.html);
    return NextResponse.json({ ok: true, data: { css } });
  } catch (error) {
    console.error("Failed to compile Tailwind preview CSS:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to compile Tailwind styles for this page." },
      { status: 500 }
    );
  }
}
