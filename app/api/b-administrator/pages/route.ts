import { randomUUID } from "crypto";
import { PageBuilderMode as PrismaPageBuilderMode } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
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

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(6),
});

function unauthorizedResponse() {
  return NextResponse.json(
    { ok: false, error: "Authentication required." },
    { status: 401 }
  );
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return unauthorizedResponse();

  const searchParams = request.nextUrl.searchParams;
  const parsed = paginationSchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    pageSize: searchParams.get("pageSize") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid pagination parameters." },
      { status: 400 }
    );
  }

  const q = (searchParams.get("q") ?? "").trim();
  if (q.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Keep search queries under 100 characters." },
      { status: 400 }
    );
  }

  const { page, pageSize } = parsed.data;
  const where = {
    mode: PrismaPageBuilderMode.HTML,
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
  };

  try {
    const [total, rows] = await prisma.$transaction([
      prisma.pageBuilderPage.count({ where }),
      prisma.pageBuilderPage.findMany({
        where,
        include: {
          _count: { select: { summits: true, launches: true, businessEvents: true } },
        },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
    const items = rows.map((row) =>
      serializePageBuilderRow(
        row,
        row._count.summits,
        row._count.launches,
        row._count.businessEvents,
      )
    );

    return NextResponse.json({
      ok: true,
      data: {
        items,
        pagination: {
          page,
          pageSize,
          total,
          totalPages,
          hasPreviousPage: page > 1,
          hasNextPage: page < totalPages,
        },
      },
    });
  } catch (error) {
    console.error("Failed to list page builder pages:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load page builder pages right now." },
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

  const parsed = pageTemplateInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: pageTemplateError(parsed.error) },
      { status: 400 }
    );
  }

  const now = new Date();
  const template: TemplateDocument = {
    id: randomUUID(),
    ...parsed.data,
    updatedAt: now.toISOString(),
  };

  try {
    const row = await prisma.pageBuilderPage.create({
      data: {
        id: template.id,
        name: template.name,
        category: template.category,
        mode: PrismaPageBuilderMode.HTML,
        pageCodeBase64: encodePageCode(template),
        templateStateBase64: encodeTemplateState(template),
        createdById: session.user.id,
        updatedById: session.user.id,
        createdAt: now,
        updatedAt: now,
      },
    });

    return NextResponse.json(
      { ok: true, data: serializePageBuilderRow(row) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create page builder page:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to save the page right now." },
      { status: 500 }
    );
  }
}
