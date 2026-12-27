import {
  DealerStatus as PrismaDealerStatus,
  DealerSupplyRange as PrismaDealerSupplyRange,
  type Dealer,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeDealerRecordFields,
  type DealerRecord,
  type DealerStatus,
  type DealerSupplyRange,
  type DealerVisibility,
} from "@/lib/dealers";

export function dealerStatusFromDb(
  status: PrismaDealerStatus
): DealerStatus {
  return status === PrismaDealerStatus.PUBLIC ? "public" : "draft";
}

export function dealerStatusToDb(status: DealerStatus): PrismaDealerStatus {
  return status === "public"
    ? PrismaDealerStatus.PUBLIC
    : PrismaDealerStatus.DRAFT;
}

export function dealerSupplyRangeFromDb(
  supplyRange: PrismaDealerSupplyRange
): DealerSupplyRange {
  return supplyRange === PrismaDealerSupplyRange.SELECTED_REGION
    ? "selected_region"
    : "worldwide";
}

export function dealerSupplyRangeToDb(
  supplyRange: DealerSupplyRange
): PrismaDealerSupplyRange {
  return supplyRange === "selected_region"
    ? PrismaDealerSupplyRange.SELECTED_REGION
    : PrismaDealerSupplyRange.WORLDWIDE;
}

export function serializeDealerRow(row: Dealer): DealerRecord {
  return normalizeDealerRecordFields({
    id: row.id,
    name: row.name,
    companyName: row.companyName,
    status: dealerStatusFromDb(row.status),
    supplyRange: dealerSupplyRangeFromDb(row.supplyRange),
    supplyRegions: row.supplyRegions,
    contactName: row.contactName,
    contactRole: row.contactRole,
    email: row.email,
    phone: row.phone,
    website: row.website,
    address: row.address,
    description: row.description,
    brands: row.brands as unknown as string[],
    categories: row.categories as unknown as string[],
    highlights: row.highlights as unknown as string[],
    logoUrl: row.logoUrl,
    coverImageUrl: row.coverImageUrl,
    visibility: row.visibility as unknown as DealerVisibility,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function getPublicDealers(): Promise<DealerRecord[]> {
  const rows = await prisma.dealer.findMany({
    where: { status: PrismaDealerStatus.PUBLIC },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map(serializeDealerRow);
}

export async function getPublicDealerById(
  id: string
): Promise<DealerRecord | null> {
  const row = await prisma.dealer.findFirst({
    where: { id, status: PrismaDealerStatus.PUBLIC },
  });

  return row ? serializeDealerRow(row) : null;
}

export type DealerSitemapEntry = {
  id: string;
  name: string;
  updatedAt: Date;
};

export async function getPublicDealerSitemapEntries(): Promise<
  DealerSitemapEntry[]
> {
  const rows = await prisma.dealer.findMany({
    where: { status: PrismaDealerStatus.PUBLIC },
    select: {
      id: true,
      name: true,
      updatedAt: true,
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows;
}
