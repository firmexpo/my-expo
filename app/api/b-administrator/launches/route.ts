import {
  PageBuilderMode as PrismaPageBuilderMode,
  PageBuilderStatus as PrismaPageBuilderStatus,
  Prisma,
} from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  serializeLaunchRow,
  launchStatusToDb,
} from "@/app/lib/launch-service";
import {
  launchInputError,
  launchInputSchema,
} from "@/app/lib/launch-validation";
import { prisma } from "@/lib/prisma";
import {
  normalizeLaunchMetadata,
  type LaunchMetadata,
} from "@/lib/launches";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

function metadataForDb(metadata: LaunchMetadata): Prisma.InputJsonValue {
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
    const rows = await prisma.launch.findMany({
      include: { page: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });

    return NextResponse.json({
      ok: true,
      data: { items: rows.map(serializeLaunchRow) },
    });
  } catch (error) {
    console.error("Failed to list launches:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load launches right now." },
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

  const parsed = launchInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: launchInputError(parsed.error) },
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

    const row = await prisma.launch.create({
      data: {
        name,
        slug,
        status: launchStatusToDb(status),
        metadata: metadataForDb(normalizeLaunchMetadata(metadata)),
        pageId,
        createdById: session.user.id,
        updatedById: session.user.id,
      },
      include: { page: { select: { name: true } } },
    });

    return NextResponse.json(
      { ok: true, data: serializeLaunchRow(row) },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { ok: false, error: "Another launch already uses that URL." },
        { status: 409 }
      );
    }

    console.error("Failed to create launch:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to create the launch right now." },
      { status: 500 }
    );
  }
}
