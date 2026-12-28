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
    { ok: false, error: "Launch not found." },
    { status: 404 }
  );
}

function metadataForDb(metadata: LaunchMetadata): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(metadata)) as Prisma.InputJsonValue;
}

function validLaunchId(id: string): boolean {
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
  if (!validLaunchId(id)) return notFoundResponse();

  try {
    const row = await prisma.launch.findUnique({
      where: { id },
      include: { page: { select: { name: true } } },
    });
    if (!row) return notFoundResponse();

    return NextResponse.json({
      ok: true,
      data: serializeLaunchRow(row),
    });
  } catch (error) {
    console.error("Failed to load launch:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the launch right now." },
      { status: 500 }
    );
  }
}

async function updateLaunch(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validLaunchId(id)) return notFoundResponse();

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
    const existing = await prisma.launch.findUnique({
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

    const row = await prisma.launch.update({
      where: { id },
      data: {
        name,
        slug,
        status: launchStatusToDb(status),
        metadata: metadataForDb(normalizeLaunchMetadata(metadata)),
        pageId,
        updatedById: session.user.id,
      },
      include: { page: { select: { name: true } } },
    });

    return NextResponse.json({
      ok: true,
      data: serializeLaunchRow(row),
    });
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

    console.error("Failed to update launch:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to update the launch right now." },
      { status: 500 }
    );
  }
}

export function PUT(request: NextRequest, context: RouteContext) {
  return updateLaunch(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return updateLaunch(request, context);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  if (!validLaunchId(id)) return notFoundResponse();

  try {
    const result = await prisma.launch.deleteMany({ where: { id } });
    if (result.count === 0) return notFoundResponse();

    return NextResponse.json({ ok: true, data: { id } });
  } catch (error) {
    console.error("Failed to delete launch:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to delete the launch right now." },
      { status: 500 }
    );
  }
}
