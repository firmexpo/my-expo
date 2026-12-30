import {
  CarrierCoverageRange as PrismaCarrierCoverageRange,
  CarrierStatus as PrismaCarrierStatus,
  type ShippingCarrier,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeCarrierRecordFields,
  type CarrierCoverageRange,
  type CarrierRecord,
  type CarrierStatus,
  type CarrierVisibility,
} from "@/lib/carriers";

export function carrierStatusFromDb(
  status: PrismaCarrierStatus
): CarrierStatus {
  return status === PrismaCarrierStatus.PUBLIC ? "public" : "draft";
}

export function carrierStatusToDb(status: CarrierStatus): PrismaCarrierStatus {
  return status === "public"
    ? PrismaCarrierStatus.PUBLIC
    : PrismaCarrierStatus.DRAFT;
}

export function carrierCoverageRangeFromDb(
  coverageRange: PrismaCarrierCoverageRange
): CarrierCoverageRange {
  return coverageRange === PrismaCarrierCoverageRange.SELECTED_REGION
    ? "selected_region"
    : "worldwide";
}

export function carrierCoverageRangeToDb(
  coverageRange: CarrierCoverageRange
): PrismaCarrierCoverageRange {
  return coverageRange === "selected_region"
    ? PrismaCarrierCoverageRange.SELECTED_REGION
    : PrismaCarrierCoverageRange.WORLDWIDE;
}

export function serializeCarrierRow(row: ShippingCarrier): CarrierRecord {
  return normalizeCarrierRecordFields({
    id: row.id,
    name: row.name,
    status: carrierStatusFromDb(row.status),
    coverageRange: carrierCoverageRangeFromDb(row.coverageRange),
    coverageRegions: row.coverageRegions,
    coverageCountries: row.coverageCountries,
    contactName: row.contactName,
    contactRole: row.contactRole,
    email: row.email,
    phone: row.phone,
    website: row.website,
    address: row.address,
    description: row.description,
    services: row.services as unknown as string[],
    logoUrl: row.logoUrl,
    coverImageUrl: row.coverImageUrl,
    visibility: row.visibility as unknown as CarrierVisibility,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function getPublicCarriers(): Promise<CarrierRecord[]> {
  const rows = await prisma.shippingCarrier.findMany({
    where: { status: PrismaCarrierStatus.PUBLIC },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows.map(serializeCarrierRow);
}

export async function getPublicCarrierById(
  id: string
): Promise<CarrierRecord | null> {
  const row = await prisma.shippingCarrier.findFirst({
    where: { id, status: PrismaCarrierStatus.PUBLIC },
  });

  return row ? serializeCarrierRow(row) : null;
}

export type CarrierSitemapEntry = {
  id: string;
  name: string;
  updatedAt: Date;
};

export async function getPublicCarrierSitemapEntries(): Promise<
  CarrierSitemapEntry[]
> {
  const rows = await prisma.shippingCarrier.findMany({
    where: { status: PrismaCarrierStatus.PUBLIC },
    select: {
      id: true,
      name: true,
      updatedAt: true,
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });

  return rows;
}
