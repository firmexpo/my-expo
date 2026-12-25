import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeSiteSettings,
  type SiteSettings,
  type SiteSettingsSnapshot,
} from "@/lib/site-settings";

const SITE_SETTINGS_KEY = "global";

function settingsForDb(settings: SiteSettings): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(settings)) as Prisma.InputJsonValue;
}

export async function getSiteSettings(): Promise<SiteSettingsSnapshot> {
  const row = await prisma.globalSetting.findUnique({
    where: { key: SITE_SETTINGS_KEY },
    include: { updatedBy: { select: { name: true } } },
  });
  const settings = normalizeSiteSettings(row?.value);

  return {
    ...settings,
    updatedAt: row?.updatedAt.toISOString() ?? null,
    updatedByName: row?.updatedBy?.name ?? null,
  };
}

export async function getGlobalThumbnailUrl(): Promise<string> {
  const row = await prisma.globalSetting.findUnique({
    where: { key: SITE_SETTINGS_KEY },
    select: { value: true },
  });
  return normalizeSiteSettings(row?.value).thumbnailUrl;
}

export async function saveSiteSettings(
  settings: SiteSettings,
  userId: string
): Promise<SiteSettingsSnapshot> {
  const normalized = normalizeSiteSettings(settings);
  const value = settingsForDb(normalized);

  const row = await prisma.globalSetting.upsert({
    where: { key: SITE_SETTINGS_KEY },
    create: {
      key: SITE_SETTINGS_KEY,
      value,
      updatedById: userId,
    },
    update: {
      value,
      updatedById: userId,
    },
    include: { updatedBy: { select: { name: true } } },
  });

  return {
    ...normalizeSiteSettings(row.value),
    updatedAt: row.updatedAt.toISOString(),
    updatedByName: row.updatedBy?.name ?? null,
  };
}
