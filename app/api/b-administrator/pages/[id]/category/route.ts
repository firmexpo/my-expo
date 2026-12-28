import { NextRequest, NextResponse } from "next/server";
import {
  PageBuilderMode as PrismaPageBuilderMode,
} from "@prisma/client";
import { getAdminSession } from "@/app/lib/auth";
import { pageCategorySchema } from "@/app/lib/page-builder-codec";
import { serializePageBuilderRow } from "@/app/lib/page-builder-service";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

function notFoundResponse() {
  return NextResponse.json(
    { ok: false, error: "Page not found." },
    { status: 404 }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!id || id.length > 191) return notFoundResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = pageCategorySchema.safeParse(
    body && typeof body === "object"
      ? (body as { category?: unknown }).category
      : undefined
  );
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Choose a valid page category." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.pageBuilderPage.findUnique({
      where: { id },
      select: { id: true, mode: true },
    });
    if (!existing || existing.mode !== PrismaPageBuilderMode.HTML) {
      return notFoundResponse();
    }

    const row = await prisma.pageBuilderPage.update({
      where: { id },
      data: {
        category: parsed.data,
        updatedById: session.user.id,
        updatedAt: new Date(),
      },
      include: {
        _count: { select: { summits: true, launches: true, businessEvents: true } },
      },
    });

    return NextResponse.json({
      ok: true,
      data: serializePageBuilderRow(
        row,
        row._count.summits,
        row._count.launches,
        row._count.businessEvents,
      ),
    });
  } catch (error) {
    console.error("Failed to update page builder category:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the page category right now." },
      { status: 500 }
    );
  }
}
