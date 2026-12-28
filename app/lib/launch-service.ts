import {
  PageBuilderMode as PrismaPageBuilderMode,
  LaunchStatus as PrismaLaunchStatus,
  type PageBuilderPage,
  type Launch,
} from "@prisma/client";
import { decodeBase64Utf8 } from "@/app/lib/page-builder-codec";
import { prisma } from "@/lib/prisma";
import {
  normalizeLaunchMetadata,
  type LaunchRecord,
  type LaunchStatus,
} from "@/lib/launches";

type LaunchWithPage = Launch & {
  page: Pick<PageBuilderPage, "name">;
};

export function launchStatusFromDb(
  status: PrismaLaunchStatus
): LaunchStatus {
  if (status === PrismaLaunchStatus.PUBLIC) return "public";
  if (status === PrismaLaunchStatus.REVIEW) return "review";
  if (status === PrismaLaunchStatus.PENDING) return "pending";
  return "draft";
}

export function launchStatusToDb(status: LaunchStatus): PrismaLaunchStatus {
  if (status === "public") return PrismaLaunchStatus.PUBLIC;
  if (status === "review") return PrismaLaunchStatus.REVIEW;
  if (status === "pending") return PrismaLaunchStatus.PENDING;
  return PrismaLaunchStatus.DRAFT;
}

export function serializeLaunchRow(row: LaunchWithPage): LaunchRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: launchStatusFromDb(row.status),
    metadata: normalizeLaunchMetadata(row.metadata),
    pageId: row.pageId,
    pageName: row.page.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export type LaunchSitemapEntry = {
  slug: string;
  updatedAt: Date;
};

export async function getPublicLaunchSitemapEntries(): Promise<
  LaunchSitemapEntry[]
> {
  const rows = await prisma.launch.findMany({
    where: { status: PrismaLaunchStatus.PUBLIC },
    select: { slug: true, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows;
}

export async function getPublicLaunches(): Promise<LaunchRecord[]> {
  const rows = await prisma.launch.findMany({
    where: { status: PrismaLaunchStatus.PUBLIC },
    include: { page: { select: { name: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map(serializeLaunchRow);
}

export async function getPublicLaunchPage(slug: string): Promise<
  | (LaunchRecord & {
      pageHtml: string;
    })
  | null
> {
  const row = await prisma.launch.findUnique({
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
    row.status !== PrismaLaunchStatus.PUBLIC ||
    row.page.mode !== PrismaPageBuilderMode.HTML
  ) {
    return null;
  }

  return {
    ...serializeLaunchRow(row),
    pageHtml: decodeBase64Utf8(row.page.pageCodeBase64),
  };
}
