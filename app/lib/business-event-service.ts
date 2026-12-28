import {
  BusinessEventStatus as PrismaBusinessEventStatus,
  PageBuilderMode as PrismaPageBuilderMode,
  type BusinessEvent,
  type PageBuilderPage,
} from "@prisma/client";
import { decodeBase64Utf8 } from "@/app/lib/page-builder-codec";
import { prisma } from "@/lib/prisma";
import {
  normalizeBusinessEventMetadata,
  type BusinessEventRecord,
  type BusinessEventStatus,
} from "@/lib/business-events";

type BusinessEventWithPage = BusinessEvent & {
  page: Pick<PageBuilderPage, "name">;
};

export function businessEventStatusFromDb(
  status: PrismaBusinessEventStatus
): BusinessEventStatus {
  if (status === PrismaBusinessEventStatus.PUBLIC) return "public";
  if (status === PrismaBusinessEventStatus.REVIEW) return "review";
  if (status === PrismaBusinessEventStatus.PENDING) return "pending";
  return "draft";
}

export function businessEventStatusToDb(
  status: BusinessEventStatus
): PrismaBusinessEventStatus {
  if (status === "public") return PrismaBusinessEventStatus.PUBLIC;
  if (status === "review") return PrismaBusinessEventStatus.REVIEW;
  if (status === "pending") return PrismaBusinessEventStatus.PENDING;
  return PrismaBusinessEventStatus.DRAFT;
}

export function serializeBusinessEventRow(
  row: BusinessEventWithPage
): BusinessEventRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: businessEventStatusFromDb(row.status),
    metadata: normalizeBusinessEventMetadata(row.metadata),
    pageId: row.pageId,
    pageName: row.page.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export type BusinessEventSitemapEntry = {
  slug: string;
  updatedAt: Date;
};

export async function getPublicBusinessEventSitemapEntries(): Promise<
  BusinessEventSitemapEntry[]
> {
  const rows = await prisma.businessEvent.findMany({
    where: { status: PrismaBusinessEventStatus.PUBLIC },
    select: { slug: true, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows;
}

export async function getPublicBusinessEvents(): Promise<
  BusinessEventRecord[]
> {
  const rows = await prisma.businessEvent.findMany({
    where: { status: PrismaBusinessEventStatus.PUBLIC },
    include: { page: { select: { name: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map(serializeBusinessEventRow);
}

export async function getPublicBusinessEventPage(slug: string): Promise<
  | (BusinessEventRecord & {
      pageHtml: string;
    })
  | null
> {
  const row = await prisma.businessEvent.findUnique({
    where: { slug },
    include: {
      page: {
        select: {
          name: true,
          mode: true,
          pageCodeBase64: true,
        },
      },
    },
  });

  if (
    !row ||
    row.status !== PrismaBusinessEventStatus.PUBLIC ||
    row.page.mode !== PrismaPageBuilderMode.HTML
  ) {
    return null;
  }

  return {
    ...serializeBusinessEventRow(row),
    pageHtml: decodeBase64Utf8(row.page.pageCodeBase64),
  };
}
