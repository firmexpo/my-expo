import {
  PageBuilderMode as PrismaPageBuilderMode,
  PageBuilderStatus as PrismaPageBuilderStatus,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import { pageStatusFromDb } from "@/app/lib/page-builder-service";
import { normalizePageBuilderCategory } from "@/lib/page-builder-categories";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const pages = await prisma.pageBuilderPage.findMany({
      where: {
        mode: PrismaPageBuilderMode.HTML,
        status: PrismaPageBuilderStatus.ENABLED,
      },
      select: {
        id: true,
        name: true,
        category: true,
        status: true,
        updatedAt: true,
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    });

    return NextResponse.json({
      ok: true,
      data: {
        items: pages.map((page) => ({
          id: page.id,
          name: page.name,
          category: normalizePageBuilderCategory(page.category),
          status: pageStatusFromDb(page.status),
          updatedAt: page.updatedAt.toISOString(),
        })),
      },
    });
  } catch (error) {
    console.error("Failed to list business event page options:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load builder pages right now." },
      { status: 500 }
    );
  }
}
