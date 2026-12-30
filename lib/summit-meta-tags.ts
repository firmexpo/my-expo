import {
  normalizeSummitMetadata,
  type SummitMetadata,
} from "./summits";

export type SummitMetaTagsParseResult = {
  metadata: SummitMetadata;
  hideFromIndex?: boolean;
  recognizedCount: number;
  ignoredCount: number;
};

const META_TAG_PATTERN = /<meta\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const LINK_TAG_PATTERN = /<link\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const TITLE_TAG_PATTERN = /<title\b[^>]*>([\s\S]*?)<\/title>/gi;
const ATTRIBUTE_PATTERN =
  /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: "\u00a0",
  quot: '"',
};

function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|[a-z]+);/gi,
    (entity, code: string) => {
      const lower = code.toLowerCase();
      if (lower.startsWith("#x") || lower.startsWith("#")) {
        const codePoint =
          lower.startsWith("#x")
            ? Number.parseInt(lower.slice(2), 16)
            : Number.parseInt(lower.slice(1), 10);
        return Number.isFinite(codePoint) &&
          codePoint >= 0 &&
          codePoint <= 0x10ffff
          ? String.fromCodePoint(codePoint)
          : entity;
      }
      return NAMED_ENTITIES[lower] ?? entity;
    }
  );
}

function parseAttributes(raw: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const match of raw.matchAll(ATTRIBUTE_PATTERN)) {
    const name = match[1]?.toLowerCase();
    if (!name) continue;
    attributes[name] = decodeHtmlEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
}

function splitKeywords(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseSummitMetaTags(input: string): SummitMetaTagsParseResult {
  if (!input.trim()) {
    return { metadata: {}, recognizedCount: 0, ignoredCount: 0 };
  }

  let title: string | undefined;
  let description: string | undefined;
  let canonical: string | undefined;
  let hideFromIndex: boolean | undefined;
  const keywords: string[] = [];
  const openGraph: Record<string, unknown> = {};
  const twitter: Record<string, unknown> = {};
  const geo: Record<string, unknown> = {};
  const openGraphImages: Record<string, unknown>[] = [];
  const twitterImages: string[] = [];
  let currentOpenGraphImage: Record<string, unknown> | null = null;
  let recognizedCount = 0;
  let ignoredCount = 0;

  for (const match of input.matchAll(META_TAG_PATTERN)) {
    const attributes = parseAttributes(match[1] ?? "");
    const key = (attributes.name ?? attributes.property ?? "")
      .trim()
      .toLowerCase();
    const content = (attributes.content ?? "").trim();

    if (!key || !content) {
      ignoredCount += 1;
      continue;
    }

    let handled = true;

    switch (key) {
      case "description":
        description = content;
        break;
      case "title":
        title = content;
        break;
      case "keywords": {
        const items = splitKeywords(content);
        for (const item of items) {
          if (!keywords.includes(item)) keywords.push(item);
        }
        if (items.length === 0) handled = false;
        break;
      }
      case "robots": {
        const tokens = content.toLowerCase().split(/[\s,]+/).filter(Boolean);
        if (tokens.includes("noindex")) hideFromIndex = true;
        else if (tokens.includes("index")) hideFromIndex = false;
        else handled = false;
        break;
      }
      case "geo.region":
        geo.region = content;
        break;
      case "geo.placename":
        geo.placename = content;
        break;
      case "og:type":
        openGraph.type = content;
        break; 
      case "og:site_name":
        openGraph.siteName = content;
        break;
      case "og:title":
        openGraph.title = content;
        break;
      case "og:description":
        openGraph.description = content;
        break;
      case "og:url":
        openGraph.url = content;
        break;
      case "og:locale":
        openGraph.locale = content;
        break;
      case "og:image": {
        const image: Record<string, unknown> = { url: content };
        openGraphImages.push(image);
        currentOpenGraphImage = image;
        break;
      }
      case "og:image:url":
      case "og:image:secure_url": {
        if (!currentOpenGraphImage) {
          const image: Record<string, unknown> = { url: content };
          openGraphImages.push(image);
          currentOpenGraphImage = image;
        } else if (!currentOpenGraphImage.url) {
          currentOpenGraphImage.url = content;
        }
        break;
      }
      case "og:image:width":
      case "og:image:height": {
        if (!currentOpenGraphImage) {
          handled = false;
          break;
        }
        const numeric = Number(content);
        currentOpenGraphImage[key === "og:image:width" ? "width" : "height"] =
          Number.isFinite(numeric) ? numeric : content;
        break;
      }
      case "og:image:alt": {
        if (!currentOpenGraphImage) {
          handled = false;
          break;
        }
        currentOpenGraphImage.alt = content;
        break;
      }
      case "twitter:card":
        twitter.card = content;
        break;
      case "twitter:site":
        twitter.site = content;
        break;
      case "twitter:title":
        twitter.title = content;
        break;
      case "twitter:description":
        twitter.description = content;
        break;
      case "twitter:creator":
        twitter.creator = content;
        break;
      case "twitter:image":
      case "twitter:image:src":
        if (!twitterImages.includes(content)) twitterImages.push(content);
        break;
      default:
        handled = false;
    }

    if (handled) recognizedCount += 1;
    else ignoredCount += 1;
  }

  for (const match of input.matchAll(TITLE_TAG_PATTERN)) {
    const content = decodeHtmlEntities(match[1] ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (content) {
      title = content;
      recognizedCount += 1;
    }
  }

  for (const match of input.matchAll(LINK_TAG_PATTERN)) {
    const attributes = parseAttributes(match[1] ?? "");
    const rels = (attributes.rel ?? "").toLowerCase().split(/\s+/);
    const href = (attributes.href ?? "").trim();
    if (rels.includes("canonical") && href) {
      canonical = href;
      recognizedCount += 1;
    }
  }

  if (openGraphImages.length) openGraph.images = openGraphImages;
  if (twitterImages.length) twitter.images = twitterImages;

  const patch: SummitMetadata = {};
  if (title) patch.title = title;
  if (description) patch.description = description;
  if (keywords.length) patch.keywords = keywords;
  if (canonical) patch.alternates = { canonical };
  if (Object.keys(openGraph).length) {
    patch.openGraph = openGraph as SummitMetadata["openGraph"];
  }
  if (Object.keys(twitter).length) {
    patch.twitter = twitter as SummitMetadata["twitter"];
  }
  if (Object.keys(geo).length) {
    patch.geo = geo as SummitMetadata["geo"];
  }

  return {
    metadata: normalizeSummitMetadata(patch),
    ...(hideFromIndex !== undefined ? { hideFromIndex } : {}),
    recognizedCount,
    ignoredCount,
  };
}

export function mergeSummitMetaTags(
  current: SummitMetadata,
  parsed: SummitMetaTagsParseResult
): SummitMetadata {
  const patch = parsed.metadata;
  const merged = normalizeSummitMetadata({
    ...current,
    ...patch,
    ...(current.alternates || patch.alternates
      ? { alternates: { ...current.alternates, ...patch.alternates } }
      : {}),
    ...(current.openGraph || patch.openGraph
      ? {
          openGraph: {
            ...current.openGraph,
            ...patch.openGraph,
            ...(patch.openGraph?.images
              ? { images: patch.openGraph.images }
              : current.openGraph?.images
                ? { images: current.openGraph.images }
                : {}),
          },
        }
      : {}),
    ...(current.twitter || patch.twitter
      ? {
          twitter: {
            ...current.twitter,
            ...patch.twitter,
            ...(patch.twitter?.images
              ? { images: patch.twitter.images }
              : current.twitter?.images
                ? { images: current.twitter.images }
                : {}),
          },
        }
      : {}),
    ...(current.geo || patch.geo
      ? { geo: { ...current.geo, ...patch.geo } }
      : {}),
  });

  if (parsed.hideFromIndex === true) merged.hideFromIndex = true;
  else if (parsed.hideFromIndex === false) delete merged.hideFromIndex;

  return merged;
}
