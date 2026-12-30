import { NextRequest, NextResponse } from "next/server";
import {
  PageBuilderMode as PrismaPageBuilderMode,
  Prisma,
} from "@prisma/client";
import { getAdminSession } from "@/app/lib/auth";
import {
  encodePageCode,
  encodeTemplateState,
  pageTemplateError,
  pageTemplateInputSchema,
} from "@/app/lib/page-builder-codec";
import { serializePageBuilderRow } from "@/app/lib/page-builder-service";
import type { TemplateDocument } from "@/app/b-administrator/lib/templates";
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

function invalidIdResponse() {
  return NextResponse.json(
    { ok: false, error: "Page not found." },
    { status: 404 }
  );
}

function validPageId(id: string): boolean {
  return id.length > 0 && id.length <= 191;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validPageId(id)) return invalidIdResponse();

  try {
    const row = await prisma.pageBuilderPage.findUnique({
      where: { id },
      include: {
        _count: { select: { summits: true, launches: true, businessEvents: true } },
      },
    });
    if (!row || row.mode !== PrismaPageBuilderMode.HTML) {
      return invalidIdResponse();
    }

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
    console.error("Failed to load page builder page:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the page right now." },
      { status: 500 }
    );
  }
}

async function updatePage(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validPageId(id)) return invalidIdResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = pageTemplateInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: pageTemplateError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.pageBuilderPage.findUnique({
      where: { id },
      select: { id: true, mode: true },
    });
    if (!existing || existing.mode !== PrismaPageBuilderMode.HTML) {
      return invalidIdResponse();
    }

    const now = new Date();
    const template: TemplateDocument = {
      id,
      ...parsed.data,
      updatedAt: now.toISOString(),
    };

    const row = await prisma.pageBuilderPage.update({
      where: { id },
      data: {
        name: template.name,
        category: template.category,
        mode: PrismaPageBuilderMode.HTML,
        pageCodeBase64: encodePageCode(template),
        templateStateBase64: encodeTemplateState(template),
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
    console.error("Failed to update page builder page:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the page right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updatePage(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updatePage(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validPageId(id)) return invalidIdResponse();

  try {
    const existing = await prisma.pageBuilderPage.findUnique({
      where: { id },
      select: {
        id: true,
        mode: true,
        _count: {
          select: { summits: true, launches: true, businessEvents: true },
        },
      },
    });
    if (!existing || existing.mode !== PrismaPageBuilderMode.HTML) {
      return invalidIdResponse();
    }

    if (
      existing._count.summits > 0 ||
      existing._count.launches > 0 ||
      existing._count.businessEvents > 0
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This page is used by a summit, launch, or business event. Reassign or delete it first.",
        },
        { status: 409 }
      );
    }

    const result = await prisma.pageBuilderPage.deleteMany({
      where: { id, mode: PrismaPageBuilderMode.HTML },
    });
    if (result.count === 0) return invalidIdResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This page is used by a summit, launch, or business event. Reassign or delete it first.",
        },
        { status: 409 }
      );
    }

    console.error("Failed to delete page builder page:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the page right now." },
      { status: 500 }
    );
  }
}
