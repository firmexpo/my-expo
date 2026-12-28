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

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

function metadataForDb(metadata: BusinessEventMetadata): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(metadata)) as Prisma.InputJsonValue;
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

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const rows = await prisma.businessEvent.findMany({
      include: { page: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });

    return NextResponse.json({
      ok: true,
      data: { items: rows.map(serializeBusinessEventRow) },
    });
  } catch (error) {
    console.error("Failed to list business events:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load business events right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

  const parsed = businessEventInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: businessEventInputError(parsed.error) },
      { status: 400 }
    );
  }

  const { name, slug, pageId, status, metadata } = parsed.data;

  try {
    if (!(await validatePage(pageId))) {
      return NextResponse.json(
        {
          ok: false,
          error: "Choose an enabled HTML page from the page builder.",
        },
        { status: 400 }
      );
    }

    const row = await prisma.businessEvent.create({
      data: {
        name,
        slug,
        status: businessEventStatusToDb(status),
        metadata: metadataForDb(normalizeBusinessEventMetadata(metadata)),
        pageId,
        createdById: session.user.id,
        updatedById: session.user.id,
      },
      include: { page: { select: { name: true } } },
    });

    return NextResponse.json(
      { ok: true, data: serializeBusinessEventRow(row) },
      { status: 201 }
    );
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

    console.error("Failed to create business event:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to create the business event right now." },
      { status: 500 }
    );
  }
}
