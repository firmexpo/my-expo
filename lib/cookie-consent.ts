export const COOKIE_CONSENT_COOKIE = "firmexpo_cookie_consent";
export const COOKIE_CONSENT_ACCEPTED = "accepted";
export const COOKIE_CONSENT_ESSENTIAL = "essential";
export const COOKIE_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;
export const COOKIE_SETTINGS_EVENT = "firmexpo:open-cookie-settings";

export type CookieConsentChoice =
  | typeof COOKIE_CONSENT_ACCEPTED
  | typeof COOKIE_CONSENT_ESSENTIAL;

export function parseCookieConsentChoice(
  value: string | null | undefined,
): CookieConsentChoice | null {
  if (value === COOKIE_CONSENT_ACCEPTED) return COOKIE_CONSENT_ACCEPTED;
  if (value === COOKIE_CONSENT_ESSENTIAL) return COOKIE_CONSENT_ESSENTIAL;
  return null;
}
