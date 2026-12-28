import type { PageBuilderCategory } from "@/lib/page-builder-categories";

import { site } from "./site";
import { normalizeSummitThumbnailSource } from "./site-settings";
import { injectSummitChrome } from "./summit-chrome";

export const LAUNCH_STATUSES = [
  "draft",
  "pending",
  "review",
  "public",
] as const;

export type LaunchStatus = (typeof LAUNCH_STATUSES)[number];

export const LAUNCH_STATUS_LABELS: Record<LaunchStatus, string> = {
  draft: "Draft",
  pending: "Pending",
  review: "Review",
  public: "Public",
};

export type LaunchImage =
  | string
  | {
      url?: string;
      width?: number;
      height?: number;
      alt?: string;
      [key: string]: unknown;
    };

export type LaunchJsonLd = Record<string, unknown> | unknown[];

export type LaunchMetadata = {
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
    images?: LaunchImage[];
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
  jsonLd?: LaunchJsonLd;
  company?: string;
  launchDate?: string;
  category?: string;
  productUrl?: string;
  thumbnailUrl?: string;
  hideFromIndex?: boolean;
  [key: string]: unknown;
};

export type LaunchRecord = {
  id: string;
  name: string;
  slug: string;
  status: LaunchStatus;
  metadata: LaunchMetadata;
  pageId: string;
  pageName: string;
  createdAt: string;
  updatedAt: string;
};

export type LaunchPageOption = {
  id: string;
  name: string;
  category: PageBuilderCategory;
  status: "draft" | "disabled" | "enabled";
  updatedAt: string;
};

export type LaunchInput = {
  name: string;
  slug: string;
  status: LaunchStatus;
  pageId: string;
  metadata: LaunchMetadata;
};

export type LaunchImageDetails = {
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
  "jsonLd",
  "company",
  "launchDate",
  "category",
  "productUrl",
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

function normalizeImages(value: unknown): LaunchImage[] | undefined {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  const images = values.flatMap((item): LaunchImage[] => {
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

    return [image as LaunchImage];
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
): LaunchMetadata["alternates"] | undefined {
  const record = asRecord(value);
  if (!record) return undefined;

  const alternates: Record<string, unknown> = { ...record };
  const canonical = cleanString(record.canonical);
  if (canonical) alternates.canonical = canonical;
  else delete alternates.canonical;

  return alternates as LaunchMetadata["alternates"];
}

function normalizeOpenGraph(
  value: unknown
): LaunchMetadata["openGraph"] | undefined {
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

  return openGraph as LaunchMetadata["openGraph"];
}

function normalizeTwitter(
  value: unknown
): LaunchMetadata["twitter"] | undefined {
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

  return twitter as LaunchMetadata["twitter"];
}

function normalizeJsonLdValue(value: unknown): LaunchJsonLd | undefined {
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

export function normalizeLaunchMetadata(value: unknown): LaunchMetadata {
  const record = asRecord(value);
  if (!record) return {};

  const metadata: LaunchMetadata = {};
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
  const jsonLd = normalizeJsonLdValue(record.jsonLd);
  const company = cleanString(record.company);
  const launchDate = cleanString(record.launchDate);
  const category = cleanString(record.category);
  const productUrl = cleanString(record.productUrl);
  const thumbnailUrl = normalizeSummitThumbnailSource(record.thumbnailUrl);
  const hideFromIndex = record.hideFromIndex === true;

  if (title) metadata.title = title;
  if (description) metadata.description = description;
  if (keywords) metadata.keywords = keywords;
  if (alternates) metadata.alternates = alternates;
  if (openGraph) metadata.openGraph = openGraph;
  if (twitter) metadata.twitter = twitter;
  if (jsonLd) metadata.jsonLd = jsonLd;
  if (company) metadata.company = company;
  if (launchDate) metadata.launchDate = launchDate;
  if (category) metadata.category = category;
  if (productUrl) metadata.productUrl = productUrl;
  if (thumbnailUrl) metadata.thumbnailUrl = thumbnailUrl;
  if (hideFromIndex) metadata.hideFromIndex = true;

  return metadata;
}

export function slugifyLaunchName(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 191)
    .replace(/-+$/g, "");

  return slug || "launch";
}

export function isValidLaunchSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 191;
}

export function launchPath(slug: string): string {
  return `/launches/${slug}`;
}

export function isLaunchHiddenFromIndex(metadata: LaunchMetadata): boolean {
  return metadata.hideFromIndex === true;
}

function getLaunchThumbnailImage(
  metadata: LaunchMetadata
): LaunchImageDetails | null {
  const thumbnailUrl = normalizeSummitThumbnailSource(metadata.thumbnailUrl);
  return thumbnailUrl ? { url: thumbnailUrl } : null;
}

export function getLaunchCardImage(
  metadata: LaunchMetadata,
  fallbackThumbnailUrl?: string
): LaunchImageDetails | null {
  const thumbnail = getLaunchThumbnailImage(metadata);
  if (thumbnail) return thumbnail;
  return getFirstLaunchImage(metadata, fallbackThumbnailUrl);
}

export function getFirstLaunchImage(
  metadata: LaunchMetadata,
  fallbackThumbnailUrl?: string
): LaunchImageDetails | null {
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

  const thumbnail = getLaunchThumbnailImage(metadata);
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

export type LaunchRenderFallback = {
  name: string;
  slug: string;
  globalThumbnailUrl?: string;
};

function buildDefaultLaunchJsonLd(
  metadata: LaunchMetadata,
  fallback: LaunchRenderFallback
): Record<string, unknown> {
  const title = cleanString(metadata.title) || fallback.name;
  const description = cleanString(metadata.description);
  const canonical = absoluteUrl(
    cleanString(metadata.alternates?.canonical) || launchPath(fallback.slug)
  );
  const image = getFirstLaunchImage(metadata, fallback.globalThumbnailUrl);
  const company = cleanString(metadata.company);
  const category = cleanString(metadata.category);
  const productUrl = cleanString(metadata.productUrl);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    url: canonical,
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
  };

  if (description) jsonLd.description = description;
  if (metadata.launchDate) jsonLd.datePublished = metadata.launchDate;
  if (category) jsonLd.articleSection = category;
  if (company) {
    jsonLd.author = {
      "@type": "Organization",
      name: company,
    };
  }
  if (productUrl) jsonLd.sameAs = absoluteUrl(productUrl);
  if (image) jsonLd.image = [absoluteUrl(image.url)];

  return jsonLd;
}

function resolveLaunchJsonLd(
  metadata: LaunchMetadata,
  fallback: LaunchRenderFallback
): LaunchJsonLd {
  const custom = normalizeJsonLdValue(metadata.jsonLd);
  if (custom) {
    if (Array.isArray(custom)) return custom;
    if ("@context" in custom) return custom;
    return { "@context": "https://schema.org", ...custom };
  }
  return buildDefaultLaunchJsonLd(metadata, fallback);
}

function stripManagedHeadTags(head: string): string {
  return head
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(
      /<link\b[^>]*\brel\s*=\s*(?:"canonical"|'canonical'|canonical)[^>]*\/?>/gi,
      ""
    )
    .replace(
      /<meta\b[^>]*\b(?:name|property)\s*=\s*(?:"(?:description|keywords|og:[^"]+|twitter:[^"]+)"|'(?:description|keywords|og:[^']+|twitter:[^']+)')[^>]*\/?>/gi,
      ""
    )
    .replace(
      /<script\b[^>]*\btype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi,
      ""
    );
}

function renderMetadataTags(
  metadata: LaunchMetadata,
  fallback: LaunchRenderFallback
): string {
  const title = cleanString(metadata.title) || fallback.name;
  const description = cleanString(metadata.description);
  const keywords = metadata.keywords?.filter(Boolean).join(", ");
  const canonical = absoluteUrl(
    cleanString(metadata.alternates?.canonical) || launchPath(fallback.slug)
  );
  const openGraph = metadata.openGraph ?? {};
  const openGraphTitle = cleanString(openGraph.title) || title;
  const openGraphDescription =
    cleanString(openGraph.description) || description;
  const openGraphUrl = absoluteUrl(cleanString(openGraph.url) || canonical);
  const openGraphSiteName = cleanString(openGraph.siteName) || site.name;
  const openGraphLocale = cleanString(openGraph.locale) || site.locale;
  const openGraphType = cleanString(openGraph.type) || "article";
  const openGraphImage = getFirstLaunchImage(
    metadata,
    fallback.globalThumbnailUrl
  );

  const twitter = metadata.twitter ?? {};
  const twitterTitle = cleanString(twitter.title) || openGraphTitle;
  const twitterDescription =
    cleanString(twitter.description) || openGraphDescription;
  const twitterSite = cleanString(twitter.site) || site.twitterHandle;
  const twitterCreator = cleanString(twitter.creator) || site.twitterHandle;
  const twitterCard =
    cleanString(twitter.card) ||
    (openGraphImage ? "summary_large_image" : "summary");
  const twitterImage = cleanString(twitter.images?.[0]) || openGraphImage?.url;

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="robots" content="index, follow" />`,
  ];

  if (description) {
    tags.push(
      `<meta name="description" content="${escapeHtml(description)}" />`
    );
  }
  if (keywords) {
    tags.push(`<meta name="keywords" content="${escapeHtml(keywords)}" />`);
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
    `<script type="application/ld+json">${escapeJsonLd(resolveLaunchJsonLd(metadata, fallback))}</script>`
  );

  return tags.join("\n    ");
}

function buildLaunchDocument(
  pageHtml: string,
  metadataInput: unknown,
  fallback: LaunchRenderFallback
): string {
  const metadata = normalizeLaunchMetadata(metadataInput);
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
    <p>This launch page is empty.</p>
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
        (match) => `<head>\n    ${metadataTags}\n  </head>\n  ${match}`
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

export function buildLaunchHtml(
  pageHtml: string,
  metadataInput: unknown,
  fallback: LaunchRenderFallback
): string {
  return injectSummitChrome(
    buildLaunchDocument(pageHtml, metadataInput, fallback),
    "launches"
  );
}
