import {
  PageBuilderMode as PrismaPageBuilderMode,
  PageBuilderStatus as PrismaPageBuilderStatus,
  Prisma,
} from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  serializeBusinessEventRow,
  businessEventStatusToDb,
} from "@/app/lib/business-event-service";
import {
  businessEventInputError,
  businessEventInputSchema,
} from "@/app/lib/business-event-validation";
import { prisma } from "@/lib/prisma";
import {
  normalizeBusinessEventMetadata,
  type BusinessEventMetadata,
} from "@/lib/business-events";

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
    { ok: false, error: "Business event not found." },
    { status: 404 }
  );
}

function metadataForDb(metadata: BusinessEventMetadata): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(metadata)) as Prisma.InputJsonValue;
}

function validBusinessEventId(id: string): boolean {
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
  if (!validBusinessEventId(id)) return notFoundResponse();

  try {
    const row = await prisma.businessEvent.findUnique({
      where: { id },
      include: { page: { select: { name: true } } },
    });
    if (!row) return notFoundResponse();

    return NextResponse.json({
      ok: true,
      data: serializeBusinessEventRow(row),
    });
  } catch (error) {
    console.error("Failed to load business event:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the business event right now." },
      { status: 500 }
    );
  }
}

async function updateBusinessEvent(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validBusinessEventId(id)) return notFoundResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = businessEventInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: businessEventInputError(parsed.error) },
      { status: 400 }
    );
  }

  const { name, slug, pageId, status, metadata } = parsed.data;

  try {
    const existing = await prisma.businessEvent.findUnique({
      where: { id },
      select: { id: true },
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

    const row = await prisma.businessEvent.update({
      where: { id },
      data: {
        name,
        slug,
        status: businessEventStatusToDb(status),
        metadata: metadataForDb(normalizeBusinessEventMetadata(metadata)),
        pageId,
        updatedById: session.user.id,
      },
      include: { page: { select: { name: true } } },
    });

    return NextResponse.json({
      ok: true,
      data: serializeBusinessEventRow(row),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { ok: false, error: "Another business event already uses that URL." },
        { status: 409 }
      );
    }

    console.error("Failed to update business event:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the business event right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updateBusinessEvent(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updateBusinessEvent(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validBusinessEventId(id)) return notFoundResponse();

  try {
    const result = await prisma.businessEvent.deleteMany({ where: { id } });
    if (result.count === 0) return notFoundResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    console.error("Failed to delete business event:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the business event right now." },
      { status: 500 }
    );
  }
}
