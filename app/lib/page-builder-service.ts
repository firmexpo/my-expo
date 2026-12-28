import {
  PageBuilderMode as PrismaPageBuilderMode,
  PageBuilderStatus as PrismaPageBuilderStatus,
  type PageBuilderPage,
} from "@prisma/client";
import type {
  PageBuilderRecord,
  PageStatus,
} from "@/app/b-administrator/lib/templates";
import { decodeTemplateState } from "./page-builder-codec";
import { normalizePageBuilderCategory } from "@/lib/page-builder-categories";

export function pageStatusFromDb(
  status: PrismaPageBuilderStatus
): PageStatus {
  if (status === PrismaPageBuilderStatus.ENABLED) return "enabled";
  if (status === PrismaPageBuilderStatus.DISABLED) return "disabled";
  return "draft";
}

export function pageStatusToDb(status: PageStatus): PrismaPageBuilderStatus {
  if (status === "enabled") return PrismaPageBuilderStatus.ENABLED;
  if (status === "disabled") return PrismaPageBuilderStatus.DISABLED;
  return PrismaPageBuilderStatus.DRAFT;
}

export function serializePageBuilderRow(
  row: PageBuilderPage,
  linkedSummitCount?: number,
  linkedLaunchCount?: number,
  linkedBusinessEventCount?: number
): PageBuilderRecord {
  if (row.mode !== PrismaPageBuilderMode.HTML) {
    throw new Error(`Page builder record ${row.id} is not an HTML page.`);
  }

  const state = decodeTemplateState(row.templateStateBase64);
  if (!state) {
    throw new Error(`Page builder record ${row.id} has invalid template state.`);
  }

  return {
    ...state,
    id: row.id,
    name: row.name,
    category: normalizePageBuilderCategory(row.category),
    status: pageStatusFromDb(row.status),
    updatedAt: row.updatedAt.toISOString(),
    ...(linkedSummitCount === undefined ? {} : { linkedSummitCount }),
    ...(linkedLaunchCount === undefined ? {} : { linkedLaunchCount }),
    ...(linkedBusinessEventCount === undefined
      ? {}
      : { linkedBusinessEventCount }),
  };
}
