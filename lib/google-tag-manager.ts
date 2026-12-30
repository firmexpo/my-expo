export const GOOGLE_TAG_MANAGER_ID = "G-N8TZP040KX";
export const GOOGLE_TAG_MANAGER_SCRIPT_URL = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_MANAGER_ID}`;

export function isGoogleTagManagerEnabled(): boolean {
  return process.env.SHOW_GOOGLE_TAG_MANAGER === "true";
}
