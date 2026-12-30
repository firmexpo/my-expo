import type { PageBuilderCategory } from "@/lib/page-builder-categories";

import { site } from "./site";
import { normalizeSummitThumbnailSource } from "./site-settings";
import { injectSummitChrome, type SiteChromeSection } from "./summit-chrome";

export const SUMMIT_STATUSES = [
  "draft",
  "pending",
  "review",
  "public",
] as const;

export type SummitStatus = (typeof SUMMIT_STATUSES)[number];

export const SUMMIT_STATUS_LABELS: Record<SummitStatus, string> = {
  draft: "Draft",
  pending: "Pending",
  review: "Review",
  public: "Public",
};

export const RESERVED_SUMMIT_SLUGS = new Set([
  "mbp-2026-bangkok",
  "vibrant-gujarat-global-summit-2027",
  "web-summit-qatar-2027",
]);

export type SummitImage =
  | string
  | {
      url?: string;
      width?: number;
      height?: number;
      alt?: string;
      [key: string]: unknown;
    };

export type SummitGeoMetadata = {
  region?: string;
  placename?: string;
  [key: string]: unknown;
};

export type SummitJsonLd = Record<string, unknown> | unknown[];

export type SummitMetadata = {
  title?: string;
  description?: string;
  keywords?: string[];
  alternates?: {
    canonical?: string;
    [key: string]: unknown;
  };
  openGraph?: {
    type?: string;
    siteName?: string;
    title?: string;
    description?: string;
    url?: string;
    locale?: string;
    images?: SummitImage[];
    [key: string]: unknown;
  };
  twitter?: {
    card?: string;
    title?: string;
    description?: string;
    site?: string;
    creator?: string;
    images?: string[];
    [key: string]: unknown;
  };
  geo?: SummitGeoMetadata;
  jsonLd?: SummitJsonLd;
  country?: string;
  startDate?: string;
  endDate?: string;
  thumbnailUrl?: string;
  hideFromIndex?: boolean;
  [key: string]: unknown;
};

export type SummitRecord = {
  id: string;
  name: string;
  slug: string;
  status: SummitStatus;
  metadata: SummitMetadata;
  pageId: string;
  pageName: string;
  createdAt: string;
  updatedAt: string;
};

export type SummitPageOption = {
  id: string;
  name: string;
  category: PageBuilderCategory;
  status: "draft" | "disabled" | "enabled";
  updatedAt: string;
};

export type SummitInput = {
  name: string;
  slug: string;
  status: SummitStatus;
  pageId: string;
  metadata: SummitMetadata;
};

export type SummitImageDetails = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

const TOP_LEVEL_METADATA_KEYS = new Set([
  "title",
  "description",
  "keywords",
  "alternates",
  "openGraph",
  "twitter",
  "geo",
  "geo.region",
  "geo.placename",
  "jsonLd",
  "country",
  "startDate",
  "endDate",
  "thumbnailUrl",
  "hideFromIndex",
]);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function cleanString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function cleanNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string" || !value.trim()) return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function normalizeStringList(value: unknown): string[] | undefined {
  const values = Array.isArray(value) ? value : [value];
  const items = values
    .map((item) => cleanString(item))
    .filter((item): item is string => Boolean(item));
  return items.length ? items : undefined;
}

function normalizeImages(value: unknown): SummitImage[] | undefined {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  const images = values.flatMap((item): SummitImage[] => {
    const url = cleanString(item);
    if (url) return [url];

    const record = asRecord(item);
    if (!record) return [];

    const image: Record<string, unknown> = { ...record };
    const imageUrl = cleanString(record.url);
    const width = cleanNumber(record.width);
    const height = cleanNumber(record.height);
    const alt = cleanString(record.alt);

    if (imageUrl) image.url = imageUrl;
    else delete image.url;
    if (width !== undefined) image.width = width;
    else delete image.width;
    if (height !== undefined) image.height = height;
    else delete image.height;
    if (alt) image.alt = alt;
    else delete image.alt;

    return [image as SummitImage];
  });

  return images.length ? images : undefined;
}

function normalizeImageUrls(value: unknown): string[] | undefined {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  const urls = values.flatMap((item): string[] => {
    const url = cleanString(item);
    if (url) return [url];
    const record = asRecord(item);
    const recordUrl = cleanString(record?.url);
    return recordUrl ? [recordUrl] : [];
  });
  return urls.length ? urls : undefined;
}

function normalizeAlternates(
  value: unknown
): SummitMetadata["alternates"] | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const alternates: Record<string, unknown> = { ...record };
  const canonical = cleanString(record.canonical);
  if (canonical) alternates.canonical = canonical;
  else delete alternates.canonical;

  return alternates as SummitMetadata["alternates"];
}

function normalizeOpenGraph(
  value: unknown
): SummitMetadata["openGraph"] | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const openGraph: Record<string, unknown> = { ...record };
  for (const key of [
    "type",
    "siteName",
    "title",
    "description",
    "url",
    "locale",
  ] as const) {
    const cleaned = cleanString(record[key]);
    if (cleaned) openGraph[key] = cleaned;
    else delete openGraph[key];
  }

  const images = normalizeImages(record.images);
  if (images) openGraph.images = images;
  else delete openGraph.images;

  return openGraph as SummitMetadata["openGraph"];
}

function normalizeTwitter(
  value: unknown
): SummitMetadata["twitter"] | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const twitter: Record<string, unknown> = { ...record };
  for (const key of [
    "card",
    "title",
    "description",
    "site",
    "creator",
  ] as const) {
    const cleaned = cleanString(record[key]);
    if (cleaned) twitter[key] = cleaned;
    else delete twitter[key];
  }

  const images = normalizeImageUrls(record.images);
  if (images) twitter.images = images;
  else delete twitter.images;

  return twitter as SummitMetadata["twitter"];
}

function normalizeGeoMetadata(
  value: unknown,
  legacyRegion: unknown,
  legacyPlacename: unknown
): SummitGeoMetadata | undefined {
  const record = asRecord(value);
  const geo: Record<string, unknown> = record ? { ...record } : {};
  const region = cleanString(record?.region) ?? cleanString(legacyRegion);
  const placename =
    cleanString(record?.placename) ?? cleanString(legacyPlacename);

  if (region) geo.region = region;
  else delete geo.region;
  if (placename) geo.placename = placename;
  else delete geo.placename;

  return Object.keys(geo).length ? (geo as SummitGeoMetadata) : undefined;
}

function normalizeJsonLdValue(value: unknown): SummitJsonLd | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    try {
      return normalizeJsonLdValue(JSON.parse(trimmed));
    } catch {
      return undefined;
    }
  }
  if (Array.isArray(value)) {
    const items = value.filter(
      (item) => item !== null && typeof item === "object"
    );
    return items.length ? items : undefined;
  }
  const record = asRecord(value);
  return record ?? undefined;
}

export function normalizeSummitMetadata(value: unknown): SummitMetadata {
  const record = asRecord(value);
  if (!record) return {};

  const metadata: SummitMetadata = {};
  for (const [key, rawValue] of Object.entries(record)) {
    if (TOP_LEVEL_METADATA_KEYS.has(key)) continue;
    metadata[key] = rawValue;
  }

  const title = cleanString(record.title);
  const description = cleanString(record.description);
  const keywords = normalizeStringList(record.keywords);
  const alternates = normalizeAlternates(record.alternates);
  const openGraph = normalizeOpenGraph(record.openGraph);
  const twitter = normalizeTwitter(record.twitter);
  const geo = normalizeGeoMetadata(
    record.geo,
    record["geo.region"],
    record["geo.placename"]
  );
  const jsonLd = normalizeJsonLdValue(record.jsonLd);
  const country = cleanString(record.country);
  const startDate = cleanString(record.startDate);
  const endDate = cleanString(record.endDate);
  const thumbnailUrl = normalizeSummitThumbnailSource(record.thumbnailUrl);
  const hideFromIndex = record.hideFromIndex === true;

  if (title) metadata.title = title;
  if (description) metadata.description = description;
  if (keywords) metadata.keywords = keywords;
  if (alternates) metadata.alternates = alternates;
  if (openGraph) metadata.openGraph = openGraph;
  if (twitter) metadata.twitter = twitter;
  if (geo) metadata.geo = geo;
  if (jsonLd) metadata.jsonLd = jsonLd;
  if (country) metadata.country = country;
  if (startDate) metadata.startDate = startDate;
  if (endDate) metadata.endDate = endDate;
  if (thumbnailUrl) metadata.thumbnailUrl = thumbnailUrl;
  if (hideFromIndex) metadata.hideFromIndex = true;

  return metadata;
}

export function slugifySummitName(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 191)
    .replace(/-+$/g, "");

  return slug || "summit";
}

export function isValidSummitSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 191;
}

export function summitPath(slug: string): string {
  return `/summits/${slug}`;
}

function summitEndTimestamp(value: string | undefined): number | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = Date.parse(`${trimmed}T23:59:59.999Z`);
    return Number.isNaN(parsed) ? null : parsed;
  }
  const parsed = Date.parse(trimmed);
  return Number.isNaN(parsed) ? null : parsed;
}

export function isSummitEventPast(
  dates: Pick<SummitMetadata, "startDate" | "endDate">,
  now: Date = new Date()
): boolean {
  const end = summitEndTimestamp(dates.endDate) ?? summitEndTimestamp(dates.startDate);
  return end !== null && end < now.getTime();
}

export function isSummitHiddenFromIndex(
  metadata: SummitMetadata,
  now: Date = new Date()
): boolean {
  return metadata.hideFromIndex === true || isSummitEventPast(metadata, now);
}

function getSummitThumbnailImage(
  metadata: SummitMetadata
): SummitImageDetails | null {
  const thumbnailUrl = normalizeSummitThumbnailSource(metadata.thumbnailUrl);
  return thumbnailUrl ? { url: thumbnailUrl } : null;
}

export function getSummitCardImage(
  metadata: SummitMetadata,
  fallbackThumbnailUrl?: string
): SummitImageDetails | null {
  const thumbnail = getSummitThumbnailImage(metadata);
  if (thumbnail) return thumbnail;
  return getFirstSummitImage(metadata, fallbackThumbnailUrl);
}

export function getFirstSummitImage(
  metadata: SummitMetadata,
  fallbackThumbnailUrl?: string
): SummitImageDetails | null {
  const openGraphImages = metadata.openGraph?.images;
  const firstOpenGraphImage = Array.isArray(openGraphImages)
    ? openGraphImages[0]
    : undefined;
  const openGraphUrl = cleanString(firstOpenGraphImage);
  if (openGraphUrl) return { url: openGraphUrl };

  const openGraphRecord = asRecord(firstOpenGraphImage);
  const openGraphRecordUrl = cleanString(openGraphRecord?.url);
  if (openGraphRecordUrl) {
    return {
      url: openGraphRecordUrl,
      width: cleanNumber(openGraphRecord?.width),
      height: cleanNumber(openGraphRecord?.height),
      alt: cleanString(openGraphRecord?.alt),
    };
  }

  const twitterUrl = metadata.twitter?.images?.[0];
  const cleanedTwitterUrl = cleanString(twitterUrl);
  if (cleanedTwitterUrl) return { url: cleanedTwitterUrl };

  const thumbnail = getSummitThumbnailImage(metadata);
  if (thumbnail) return thumbnail;

  const fallbackThumbnail = normalizeSummitThumbnailSource(fallbackThumbnailUrl);
  return fallbackThumbnail ? { url: fallbackThumbnail } : null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function absoluteUrl(value: string): string {
  try {
    return new URL(value, site.url).toString();
  } catch {
    return value;
  }
}

function escapeJsonLd(value: unknown): string {
  const json = JSON.stringify(value);
  return (json ?? "null")
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export type SummitRenderFallback = {
  name: string;
  slug: string;
  globalThumbnailUrl?: string;
  pathPrefix?: string;
  robots?: string;
};

function fallbackPublicPath(fallback: SummitRenderFallback): string {
  const prefix = (fallback.pathPrefix ?? "/summits").replace(/\/+$/, "");
  return `${prefix}/${fallback.slug}`;
}

function buildDefaultSummitJsonLd(
  metadata: SummitMetadata,
  fallback: SummitRenderFallback
): Record<string, unknown> {
  const title = cleanString(metadata.title) || fallback.name;
  const description = cleanString(metadata.description);
  const canonical = absoluteUrl(
    cleanString(metadata.alternates?.canonical) || fallbackPublicPath(fallback)
  );
  const image = getFirstSummitImage(metadata, fallback.globalThumbnailUrl);
  const geo = metadata.geo;
  const country = cleanString(metadata.country);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: title,
    url: canonical,
    organizer: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
  };

  if (description) jsonLd.description = description;
  if (metadata.startDate) jsonLd.startDate = metadata.startDate;
  if (metadata.endDate) jsonLd.endDate = metadata.endDate;
  if (image) jsonLd.image = [absoluteUrl(image.url)];

  if (geo?.placename || geo?.region || country) {
    const address: Record<string, unknown> = {
      "@type": "PostalAddress",
    };
    if (geo?.placename) address.addressLocality = geo.placename;
    if (geo?.region) address.addressRegion = geo.region;
    if (country) address.addressCountry = country;

    const location: Record<string, unknown> = {
      "@type": "Place",
      address,
    };
    if (geo?.placename) location.name = geo.placename;
    jsonLd.location = location;
  }

  return jsonLd;
}

function resolveSummitJsonLd(
  metadata: SummitMetadata,
  fallback: SummitRenderFallback
): SummitJsonLd {
  const custom = normalizeJsonLdValue(metadata.jsonLd);
  if (custom) {
    if (Array.isArray(custom)) return custom;
    if ("@context" in custom) return custom;
    return { "@context": "https://schema.org", ...custom };
  }
  return buildDefaultSummitJsonLd(metadata, fallback);
}

function stripManagedHeadTags(head: string): string {
  return head
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(
      /<link\b[^>]*\brel\s*=\s*(?:"canonical"|'canonical'|canonical)[^>]*\/?>/gi,
      ""
    )
    .replace(
      /<meta\b[^>]*\b(?:name|property)\s*=\s*(?:"(?:description|keywords|geo\.region|geo\.placename|og:[^"]+|twitter:[^"]+)"|'(?:description|keywords|geo\.region|geo\.placename|og:[^']+|twitter:[^']+)')[^>]*\/?>/gi,
      ""
    )
    .replace(
      /<script\b[^>]*\btype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi,
      ""
    );
}

function renderMetadataTags(
  metadata: SummitMetadata,
  fallback: SummitRenderFallback
): string {
  const title = cleanString(metadata.title) || fallback.name;
  const description = cleanString(metadata.description);
  const keywords = metadata.keywords?.filter(Boolean).join(", ");
  const canonical = absoluteUrl(
    cleanString(metadata.alternates?.canonical) || fallbackPublicPath(fallback)
  );
  const geoRegion = cleanString(metadata.geo?.region);
  const geoPlacename = cleanString(metadata.geo?.placename);

  const openGraph = metadata.openGraph ?? {};
  const openGraphTitle = cleanString(openGraph.title) || title;
  const openGraphDescription =
    cleanString(openGraph.description) || description;
  const openGraphUrl = absoluteUrl(
    cleanString(openGraph.url) || canonical
  );
  const openGraphSiteName = cleanString(openGraph.siteName) || site.name;
  const openGraphLocale = cleanString(openGraph.locale) || site.locale;
  const openGraphType = cleanString(openGraph.type) || "website";
  const openGraphImage = getFirstSummitImage(
    metadata,
    fallback.globalThumbnailUrl
  );

  const twitter = metadata.twitter ?? {};
  const twitterTitle = cleanString(twitter.title) || openGraphTitle;
  const twitterDescription =
    cleanString(twitter.description) || openGraphDescription;
  const twitterSite = cleanString(twitter.site) || site.twitterHandle;
  const twitterCreator =
    cleanString(twitter.creator) || site.twitterHandle;
  const twitterCard =
    cleanString(twitter.card) ||
    (openGraphImage ? "summary_large_image" : "summary");
  const twitterImage =
    cleanString(twitter.images?.[0]) || openGraphImage?.url;

  const robots = cleanString(fallback.robots) || "index, follow";
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
  ];

  if (description) {
    tags.push(
      `<meta name="description" content="${escapeHtml(description)}" />`
    );
  }
  if (keywords) {
    tags.push(
      `<meta name="keywords" content="${escapeHtml(keywords)}" />`
    );
  }
  if (geoRegion) {
    tags.push(
      `<meta name="geo.region" content="${escapeHtml(geoRegion)}" />`
    );
  }
  if (geoPlacename) {
    tags.push(
      `<meta name="geo.placename" content="${escapeHtml(geoPlacename)}" />`
    );
  }

  tags.push(`<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  tags.push(
    `<meta property="og:type" content="${escapeHtml(openGraphType)}" />`
  );
  tags.push(
    `<meta property="og:site_name" content="${escapeHtml(openGraphSiteName)}" />`
  );
  tags.push(
    `<meta property="og:title" content="${escapeHtml(openGraphTitle)}" />`
  );
  if (openGraphDescription) {
    tags.push(
      `<meta property="og:description" content="${escapeHtml(openGraphDescription)}" />`
    );
  }
  tags.push(
    `<meta property="og:url" content="${escapeHtml(openGraphUrl)}" />`
  );
  tags.push(
    `<meta property="og:locale" content="${escapeHtml(openGraphLocale)}" />`
  );

  if (openGraphImage) {
    tags.push(
      `<meta property="og:image" content="${escapeHtml(absoluteUrl(openGraphImage.url))}" />`
    );
    if (openGraphImage.width !== undefined) {
      tags.push(
        `<meta property="og:image:width" content="${escapeHtml(String(openGraphImage.width))}" />`
      );
    }
    if (openGraphImage.height !== undefined) {
      tags.push(
        `<meta property="og:image:height" content="${escapeHtml(String(openGraphImage.height))}" />`
      );
    }
    if (openGraphImage.alt) {
      tags.push(
        `<meta property="og:image:alt" content="${escapeHtml(openGraphImage.alt)}" />`
      );
    }
  }

  tags.push(
    `<meta name="twitter:card" content="${escapeHtml(twitterCard)}" />`
  );
  tags.push(
    `<meta name="twitter:title" content="${escapeHtml(twitterTitle)}" />`
  );
  if (twitterDescription) {
    tags.push(
      `<meta name="twitter:description" content="${escapeHtml(twitterDescription)}" />`
    );
  }
  tags.push(
    `<meta name="twitter:site" content="${escapeHtml(twitterSite)}" />`
  );
  tags.push(
    `<meta name="twitter:creator" content="${escapeHtml(twitterCreator)}" />`
  );
  if (twitterImage) {
    tags.push(
      `<meta name="twitter:image" content="${escapeHtml(absoluteUrl(twitterImage))}" />`
    );
  }

  tags.push(
    `<script type="application/ld+json">${escapeJsonLd(resolveSummitJsonLd(metadata, fallback))}</script>`
  );

  return tags.join("\n    ");
}

function buildSummitDocument(
  pageHtml: string,
  metadataInput: unknown,
  fallback: SummitRenderFallback
): string {
  const metadata = normalizeSummitMetadata(metadataInput);
  const metadataTags = renderMetadataTags(metadata, fallback);
  const html = pageHtml.trim();

  if (!html) {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${metadataTags}
  </head>
  <body>
    <p>This summit page is empty.</p>
  </body>
</html>`;
  }

  const hasHtmlElement = /<html[\s>]/i.test(html);
  const headBlock = /(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i;
  const openHead = /<head\b[^>]*>/i;
  const openBody = /<body\b[^>]*>/i;

  if (headBlock.test(html)) {
    const withMetadata = html.replace(
      headBlock,
      (_match, open: string, head: string, close: string) =>
        `${open}\n    ${metadataTags}${stripManagedHeadTags(head)}\n  ${close}`
    );

    if (!hasHtmlElement && openBody.test(withMetadata)) {
      return `<!doctype html>
<html lang="en">
${withMetadata.replace(/^\s*<!doctype[^>]*>\s*/i, "")}
</html>`;
    }

    return withMetadata;
  }

  if (openHead.test(html)) {
    return html.replace(
      openHead,
      (match) => `${match}\n    ${metadataTags}`
    );
  }

  if (hasHtmlElement) {
    if (openBody.test(html)) {
      return html.replace(
        openBody,
        (match) =>
          `<head>\n    ${metadataTags}\n  </head>\n  ${match}`
      );
    }

    if (/<\/html>/i.test(html)) {
      return html.replace(
        /<\/html>/i,
        `  <head>\n    ${metadataTags}\n  </head>\n</html>`
      );
    }

    return `${html}\n  <head>\n    ${metadataTags}\n  </head>`;
  }

  if (openBody.test(html)) {
    const bodyMatch = openBody.exec(html);
    const beforeBody = bodyMatch
      ? html
          .slice(0, bodyMatch.index)
          .replace(/^\s*<!doctype[^>]*>\s*/i, "")
          .trim()
      : "";
    const bodyAndAfter = bodyMatch ? html.slice(bodyMatch.index) : html;

    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${metadataTags}${beforeBody ? `\n    ${beforeBody}` : ""}
  </head>
  ${bodyAndAfter}
</html>`;
  }

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${metadataTags}
  </head>
  <body>
    ${html}
  </body>
</html>`;
}

export function buildSummitHtml(
  pageHtml: string,
  metadataInput: unknown,
  fallback: SummitRenderFallback,
  chromeSection: SiteChromeSection = "summits"
): string {
  return injectSummitChrome(
    buildSummitDocument(pageHtml, metadataInput, fallback),
    chromeSection
  );
}

export function injectSummitReviewBanner(html: string, summitName: string): string {
  const label = escapeHtml(summitName.trim() || "This summit");
  const banner = `<div id="firmexpo-review-banner" role="status"><strong>Review preview</strong><span>${label} is being reviewed and is not public yet.</span></div>`;
  const bodyMatch = /<body\b[^>]*>/i.exec(html);
  if (bodyMatch) {
    const insertAt = bodyMatch.index + bodyMatch[0].length;
    return `${html.slice(0, insertAt)}\n${banner}${html.slice(insertAt)}`;
  }
  return `${banner}\n${html}`;
}
