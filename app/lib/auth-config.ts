export const ADMIN_SESSION_COOKIE = "firm_expo_admin_session";
export const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
export const ADMIN_SESSION_MAX_AGE_SECONDS = ADMIN_SESSION_TTL_MS / 1000;
export const DEFAULT_ADMIN_PATH = "/b-administrator";

export function getSafeAdminNextPath(value: string | null | undefined): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return DEFAULT_ADMIN_PATH;
  }

  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost") return DEFAULT_ADMIN_PATH;
    if (
      url.pathname !== DEFAULT_ADMIN_PATH &&
      !url.pathname.startsWith(`${DEFAULT_ADMIN_PATH}/`)
    ) {
      return DEFAULT_ADMIN_PATH;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_ADMIN_PATH;
  }
}
