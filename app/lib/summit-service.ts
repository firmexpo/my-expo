import {
  PageBuilderMode as PrismaPageBuilderMode,
  SummitStatus as PrismaSummitStatus,
  type PageBuilderPage,
  type Summit,
} from "@prisma/client";
import { decodeBase64Utf8 } from "@/app/lib/page-builder-codec";
import { prisma } from "@/lib/prisma";
import {
  normalizeSummitMetadata,
  type SummitRecord,
  type SummitStatus,
} from "@/lib/summits";

type SummitWithPage = Summit & {
  page: Pick<PageBuilderPage, "name">;
};

export function summitStatusFromDb(
  status: PrismaSummitStatus
): SummitStatus {
  if (status === PrismaSummitStatus.PUBLIC) return "public";
  if (status === PrismaSummitStatus.REVIEW) return "review";
  if (status === PrismaSummitStatus.PENDING) return "pending";
  return "draft";
}

export function summitStatusToDb(status: SummitStatus): PrismaSummitStatus {
  if (status === "public") return PrismaSummitStatus.PUBLIC;
  if (status === "review") return PrismaSummitStatus.REVIEW;
  if (status === "pending") return PrismaSummitStatus.PENDING;
  return PrismaSummitStatus.DRAFT;
}

export function serializeSummitRow(row: SummitWithPage): SummitRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: summitStatusFromDb(row.status),
    metadata: normalizeSummitMetadata(row.metadata),
    pageId: row.pageId,
    pageName: row.page.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export type SummitSitemapEntry = {
  slug: string;
  updatedAt: Date;
};

export async function getPublicSummitSitemapEntries(): Promise<
  SummitSitemapEntry[]
> {
  const rows = await prisma.summit.findMany({
    where: { status: PrismaSummitStatus.PUBLIC },
    select: { slug: true, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows;
}

export async function getPublicSummits(): Promise<SummitRecord[]> {
  const rows = await prisma.summit.findMany({
    where: { status: PrismaSummitStatus.PUBLIC },
    include: { page: { select: { name: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map(serializeSummitRow);
}

export async function getPublicSummitPage(slug: string): Promise<
  | (SummitRecord & {
      pageHtml: string;
    })
  | null
> {
  const row = await prisma.summit.findUnique({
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
    row.status !== PrismaSummitStatus.PUBLIC ||
    row.page.mode !== PrismaPageBuilderMode.HTML
  ) {
    return null;
  }

  return {
    ...serializeSummitRow(row),
    pageHtml: decodeBase64Utf8(row.page.pageCodeBase64),
  };
}
