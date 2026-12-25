export const MAX_THUMBNAIL_SOURCE_LENGTH = 5_000_000;

export type SiteSettings = {
  thumbnailUrl: string;
};

export type SiteSettingsSnapshot = SiteSettings & {
  updatedAt: string | null;
  updatedByName: string | null;
};

export type ThumbnailSourceValidation =
  | { ok: true; value: string }
  | { ok: false; error: string };

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

const RAW_BASE64_MEDIA_TYPES: Array<[string, string]> = [
  ["iVBORw0KGgo", "image/png"],
  ["/9j/", "image/jpeg"],
  ["R0lGOD", "image/gif"],
  ["UklGR", "image/webp"],
  ["Qk0", "image/bmp"],
  ["AAABAA", "image/x-icon"],
  ["AAAAFGZ0eX", "image/avif"],
  ["AAAAIGZ0eX", "image/avif"],
  ["PHN2Zy", "image/svg+xml"],
  ["PD94bWw", "image/svg+xml"],
  ["PD94bW", "image/svg+xml"],
];

function invalid(error: string): ThumbnailSourceValidation {
  return { ok: false, error };
}

function detectRawBase64MediaType(payload: string): string | null {
  for (const [prefix, mediaType] of RAW_BASE64_MEDIA_TYPES) {
    if (payload.startsWith(prefix)) return mediaType;
  }
  return null;
}

function validBase64Payload(payload: string): boolean {
  return (
    payload.length > 0 &&
    payload.length % 4 !== 1 &&
    BASE64_PATTERN.test(payload)
  );
}

export function validateThumbnailSource(value: unknown): ThumbnailSourceValidation {
  if (value === null || value === undefined) return { ok: true, value: "" };
  if (typeof value !== "string") {
    return invalid("Thumbnail source must be a URL or base64 image data.");
  }

  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: "" };

  if (/^data:/i.test(trimmed)) {
    const match =
      /^data:(image\/[a-z0-9.+-]+)(?:;[^,;]*)*;base64,([\s\S]*)$/i.exec(
        trimmed
      );
    if (!match) {
      return invalid(
        "Use a base64 image URL in the form data:image/png;base64,…."
      );
    }

    const mediaType = match[1].toLowerCase();
    const payload = match[2].replace(/\s+/g, "");
    if (!validBase64Payload(payload)) {
      return invalid("The base64 image data is not valid.");
    }

    const normalized = `data:${mediaType};base64,${payload}`;
    if (normalized.length > MAX_THUMBNAIL_SOURCE_LENGTH) {
      return invalid(
        "Thumbnail source is too large. Keep it under 5,000,000 characters."
      );
    }
    return { ok: true, value: normalized };
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (validBase64Payload(compact)) {
    const mediaType = detectRawBase64MediaType(compact);
    if (mediaType) {
      const normalized = `data:${mediaType};base64,${compact}`;
      if (normalized.length > MAX_THUMBNAIL_SOURCE_LENGTH) {
        return invalid(
          "Thumbnail source is too large. Keep it under 5,000,000 characters."
        );
      }
      return { ok: true, value: normalized };
    }
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || /\s/.test(trimmed)) {
      return invalid("Use a full https:// URL or a site-relative path.");
    }
    if (trimmed.length > MAX_THUMBNAIL_SOURCE_LENGTH) {
      return invalid(
        "Thumbnail source is too large. Keep it under 5,000,000 characters."
      );
    }
    return { ok: true, value: trimmed };
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return invalid("Thumbnail URL must start with http:// or https://.");
    }
    if (trimmed.length > MAX_THUMBNAIL_SOURCE_LENGTH) {
      return invalid(
        "Thumbnail source is too large. Keep it under 5,000,000 characters."
      );
    }
    return { ok: true, value: trimmed };
  } catch {
    if (compact.length > 24 && validBase64Payload(compact)) {
      return invalid(
        "Raw base64 must be a supported PNG, JPEG, GIF, WebP, BMP, ICO, AVIF, or SVG image."
      );
    }
    return invalid(
      "Enter an http(s) URL, a site-relative path, a data:image/...;base64,… URL, or raw base64 image data."
    );
  }
}

export function normalizeSiteSettings(value: unknown): SiteSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { thumbnailUrl: "" };
  }

  const result = validateThumbnailSource(
    (value as Record<string, unknown>).thumbnailUrl
  );
  return { thumbnailUrl: result.ok ? result.value : "" };
}

export function normalizeSummitThumbnailSource(value: unknown): string {
  const result = validateThumbnailSource(value);
  return result.ok ? result.value : "";
}
