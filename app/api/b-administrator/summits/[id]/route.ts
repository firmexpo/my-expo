import {
  PageBuilderMode as PrismaPageBuilderMode,
  PageBuilderStatus as PrismaPageBuilderStatus,
  Prisma,
} from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  serializeSummitRow,
  summitStatusToDb,
} from "@/app/lib/summit-service";
import {
  summitInputError,
  summitInputSchema,
} from "@/app/lib/summit-validation";
import { prisma } from "@/lib/prisma";
import {
  normalizeSummitMetadata,
  RESERVED_SUMMIT_SLUGS,
  type SummitMetadata,
} from "@/lib/summits";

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
    { ok: false, error: "Summit not found." },
    { status: 404 }
  );
}

function metadataForDb(metadata: SummitMetadata): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(metadata)) as Prisma.InputJsonValue;
}

function validSummitId(id: string): boolean {
  return id.length > 0 && id.length <= 191;
}

async function validatePage(pageId: string): Promise<boolean> {
  const page = await prisma.pageBuilderPage.findUnique({
    where: { id: pageId },
    select: { mode: true, status: true },
  });
  return Boolean(
    page &&
      page.mode === PrismaPageBuilderMode.HTML &&
      page.status === PrismaPageBuilderStatus.ENABLED
  );
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validSummitId(id)) return notFoundResponse();

  try {
    const row = await prisma.summit.findUnique({
      where: { id },
      include: { page: { select: { name: true } } },
    });
    if (!row) return notFoundResponse();

    return NextResponse.json({
      ok: true,
      data: serializeSummitRow(row),
    });
  } catch (error) {
    console.error("Failed to load summit:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the summit right now." },
      { status: 500 }
    );
  }
}

async function updateSummit(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validSummitId(id)) return notFoundResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = summitInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: summitInputError(parsed.error) },
      { status: 400 }
    );
  }

  const { name, slug, pageId, status, metadata } = parsed.data;

  if (RESERVED_SUMMIT_SLUGS.has(slug)) {
    return NextResponse.json(
      {
        ok: false,
        error: "That URL is used by an existing static summit page.",
      },
      { status: 409 }
    );
  }

  try {
    const existing = await prisma.summit.findUnique({
      where: { id },
      select: { id: true, reviewToken: true },
    });
    if (!existing) return notFoundResponse();

    if (!(await validatePage(pageId))) {
      return NextResponse.json(
        {
          ok: false,
          error: "Choose an enabled HTML page from the page builder.",
        },
        { status: 400 }
      );
    }

    const row = await prisma.summit.update({
      where: { id },
      data: {
        name,
        slug,
        status: summitStatusToDb(status),
        reviewToken:
          status === "review" || status === "public"
            ? existing.reviewToken
            : null,
        metadata: metadataForDb(normalizeSummitMetadata(metadata)),
        pageId,
        updatedById: session.user.id,
      },
      include: { page: { select: { name: true } } },
    });

    return NextResponse.json({
      ok: true,
      data: serializeSummitRow(row),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { ok: false, error: "Another summit already uses that URL." },
        { status: 409 }
      );
    }

    console.error("Failed to update summit:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the summit right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updateSummit(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updateSummit(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validSummitId(id)) return notFoundResponse();

  try {
    const result = await prisma.summit.deleteMany({ where: { id } });
    if (result.count === 0) return notFoundResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    console.error("Failed to delete summit:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the summit right now." },
      { status: 500 }
    );
  }
}
