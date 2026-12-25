import type {
  SiteSettings,
  SiteSettingsSnapshot,
} from "@/lib/site-settings";
import { requestApi } from "./page-builder-api";

export async function fetchSiteSettings(): Promise<SiteSettingsSnapshot> {
  return requestApi<SiteSettingsSnapshot>("/api/b-administrator/settings");
}

export async function updateSiteSettings(
  settings: SiteSettings
): Promise<SiteSettingsSnapshot> {
  return requestApi<SiteSettingsSnapshot>("/api/b-administrator/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}
