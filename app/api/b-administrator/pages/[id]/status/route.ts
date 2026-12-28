import { NextRequest, NextResponse } from "next/server";
import { PageBuilderMode as PrismaPageBuilderMode } from "@prisma/client";
import { getAdminSession } from "@/app/lib/auth";
import { pageStatusSchema } from "@/app/lib/page-builder-codec";
import {
  pageStatusToDb,
  serializePageBuilderRow,
} from "@/app/lib/page-builder-service";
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

  const parsed = pageStatusSchema.safeParse(
    body && typeof body === "object"
      ? (body as { status?: unknown }).status
      : undefined
  );
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Choose draft, disabled, or enabled." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.pageBuilderPage.findUnique({
      where: { id },
      select: {
        id: true,
        mode: true,
        _count: { select: { summits: true, launches: true, businessEvents: true } },
      },
    });
    if (!existing || existing.mode !== PrismaPageBuilderMode.HTML) {
      return notFoundResponse();
    }

    if (
      parsed.data !== "enabled" &&
      (existing._count.summits > 0 ||
        existing._count.launches > 0 ||
        existing._count.businessEvents > 0)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This page is linked to a summit, launch, or business event and must stay enabled. Reassign or delete it first.",
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const row = await prisma.pageBuilderPage.update({
      where: { id },
      data: {
        status: pageStatusToDb(parsed.data),
        updatedById: session.user.id,
        updatedAt: now,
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
    console.error("Failed to update page builder status:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the page status right now." },
      { status: 500 }
    );
  }
}
