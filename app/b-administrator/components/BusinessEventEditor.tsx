"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "../admin.module.css";
import { groupPageBuilderOptions } from "@/lib/page-builder-categories";
import {
  ArrowRightIcon,
  BuilderIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  SaveIcon,
} from "./AdminIcons";
import {
  createBusinessEvent,
  fetchBusinessEventPageOptions,
  updateBusinessEvent,
} from "../lib/event-api";
import { fetchPageBuilderPage } from "../lib/page-builder-api";
import { injectPreviewCompatibilityStyles } from "../lib/page-preview";
import { usePreviewTailwindCss } from "../lib/use-preview-tailwind";
import { fetchSiteSettings } from "../lib/site-settings-api";
import ImageUploader from "./ImageUploader";
import {
  MAX_THUMBNAIL_SOURCE_LENGTH,
  validateThumbnailSource,
} from "@/lib/site-settings";
import {
  mergeSummitMetaTags,
  parseSummitMetaTags,
  type SummitMetaTagsParseResult,
} from "@/lib/summit-meta-tags";
import {
  BUSINESS_EVENT_STATUSES,
  BUSINESS_EVENT_STATUS_LABELS,
  isValidBusinessEventSlug,
  buildBusinessEventHtml,
  isBusinessEventPast,
  normalizeBusinessEventMetadata,
  slugifyBusinessEventName,
  businessEventPath,
  type BusinessEventMetadata,
  type BusinessEventPageOption,
  type BusinessEventRecord,
  type BusinessEventStatus,
} from "@/lib/business-events";

type MetadataPath = (string | number)[];

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function cloneMetadata(value: BusinessEventMetadata): BusinessEventMetadata {
  return JSON.parse(JSON.stringify(value)) as BusinessEventMetadata;
}

function readPath(source: unknown, path: MetadataPath): unknown {
  let cursor: unknown = source;
  for (const key of path) {
    if (Array.isArray(cursor) && typeof key === "number") {
      cursor = cursor[key];
    } else if (cursor && typeof cursor === "object") {
      cursor = (cursor as Record<string, unknown>)[String(key)];
    } else {
      return undefined;
    }
  }
  return cursor;
}

function readString(source: unknown, path: MetadataPath): string {
  const value = readPath(source, path);
  return typeof value === "string" ? value : "";
}

function readNumberString(source: unknown, path: MetadataPath): string {
  const value = readPath(source, path);
  return typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : "";
}

function setPath(
  source: BusinessEventMetadata,
  path: MetadataPath,
  value: unknown
): BusinessEventMetadata {
  const next = cloneMetadata(source);
  let cursor: Record<string | number, unknown> = next;

  for (let index = 0; index < path.length - 1; index += 1) {
    const key = path[index];
    const current = cursor[key];
    if (!current || typeof current !== "object") {
      cursor[key] = typeof path[index + 1] === "number" ? [] : {};
    }
    cursor = cursor[key] as Record<string | number, unknown>;
  }

  const last = path[path.length - 1];
  if (value === undefined || value === null || value === "") {
    if (Array.isArray(cursor) && typeof last === "number") {
      cursor.splice(last, 1);
    } else {
      delete cursor[last];
    }
  } else {
    cursor[last] = value;
  }

  return next;
}

function toNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseMetadataJson(value: string): BusinessEventMetadata | null {
  if (!value.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return normalizeBusinessEventMetadata(parsed);
  } catch {
    return null;
  }
}

function stringifyJsonLd(value: BusinessEventMetadata["jsonLd"]): string {
  if (value === undefined) return "";
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "";
  }
}

function parseJsonLdJson(
  value: string
):
  | { valid: true; value: BusinessEventMetadata["jsonLd"] | undefined }
  | { valid: false } {
  if (!value.trim()) return { valid: true, value: undefined };
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return { valid: false };
    if (
      Array.isArray(parsed) &&
      parsed.some((item) => item === null || typeof item !== "object")
    ) {
      return { valid: false };
    }
    return { valid: true, value: parsed as BusinessEventMetadata["jsonLd"] };
  } catch {
    return { valid: false };
  }
}

function syncCanonical(
  current: BusinessEventMetadata,
  previousSlug: string,
  nextSlug: string
): BusinessEventMetadata {
  const canonical = readString(current, ["alternates", "canonical"]);
  const previousPath = previousSlug ? businessEventPath(previousSlug) : "";
  if (canonical && canonical !== previousPath) return current;
  return setPath(current, ["alternates", "canonical"], businessEventPath(nextSlug));
}

function describeMetaTagsResult(parsed: SummitMetaTagsParseResult): string {
  const applied = `${parsed.recognizedCount} meta ${
    parsed.recognizedCount === 1 ? "tag" : "tags"
  } applied to the form and JSON.`;
  if (parsed.ignoredCount === 0) return applied;
  return `${applied} Skipped ${parsed.ignoredCount} unrelated ${
    parsed.ignoredCount === 1 ? "tag" : "tags"
  }.`;
}

function firstImageUrl(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const url = (value as Record<string, unknown>).url;
    return typeof url === "string" ? url : "";
  }
  return "";
}

export default function BusinessEventEditor({
  event,
  onCancel,
  onSaved,
}: {
  event: BusinessEventRecord | null;
  onCancel: () => void;
  onSaved: (event: BusinessEventRecord, created: boolean) => void;
}) {
  const isNew = event === null;
  const [name, setName] = useState(event?.name ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(event));
  const [pageId, setPageId] = useState(event?.pageId ?? "");
  const [status, setStatus] = useState<BusinessEventStatus>(
    event?.status ?? "draft"
  );
  const [metadata, setMetadata] = useState<BusinessEventMetadata>(() =>
    cloneMetadata(event?.metadata ?? {})
  );
  const [metadataJson, setMetadataJson] = useState(() =>
    JSON.stringify(event?.metadata ?? {}, null, 2)
  );
  const [metaTagsText, setMetaTagsText] = useState("");
  const [metaTagsError, setMetaTagsError] = useState("");
  const [metaTagsStatus, setMetaTagsStatus] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [jsonFocused, setJsonFocused] = useState(false);
  const [jsonLdText, setJsonLdText] = useState(() =>
    stringifyJsonLd(event?.metadata.jsonLd)
  );
  const [jsonLdError, setJsonLdError] = useState("");
  const [keywordsText, setKeywordsText] = useState(() =>
    (event?.metadata.keywords ?? []).join(", ")
  );
  const [pageOptions, setPageOptions] = useState<BusinessEventPageOption[]>([]);
  const [globalThumbnailUrl, setGlobalThumbnailUrl] = useState("");
  const [pagesLoading, setPagesLoading] = useState(true);
  const [pagesError, setPagesError] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setPagesLoading(true);
    setPagesError("");

    fetchBusinessEventPageOptions()
      .then((data) => {
        if (cancelled) return;
        setPageOptions(data.items);
      })
      .catch((caught) => {
        if (cancelled) return;
        setPagesError(messageFromError(caught));
      })
      .finally(() => {
        if (!cancelled) setPagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSettings()
      .then((settings) => {
        if (!cancelled) setGlobalThumbnailUrl(settings.thumbnailUrl);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!pageId) {
      setPreviewHtml("");
      setPreviewError("");
      setPreviewLoading(false);
      return;
    }

    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError("");

    fetchPageBuilderPage(pageId)
      .then((page) => {
        if (cancelled) return;
        setPreviewHtml(page.html);
      })
      .catch((caught) => {
        if (cancelled) return;
        setPreviewHtml("");
        setPreviewError(messageFromError(caught));
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pageId]);

  function updateMetadata(next: BusinessEventMetadata) {
    setMetadata(next);
    if (!jsonFocused) {
      setMetadataJson(JSON.stringify(next, null, 2));
    }
  }

  function applyMetadataToForm(next: BusinessEventMetadata) {
    setMetadata(next);
    setMetadataJson(JSON.stringify(next, null, 2));
    setJsonLdText(stringifyJsonLd(next.jsonLd));
    setJsonLdError("");
    setKeywordsText((next.keywords ?? []).join(", "));
    setJsonError("");
    setJsonFocused(false);
  }

  function applySlug(nextSlug: string, previousSlug: string) {
    setSlug(nextSlug);
    const nextMetadata = syncCanonical(metadata, previousSlug, nextSlug);
    if (nextMetadata !== metadata) {
      setMetadata(nextMetadata);
      if (!jsonFocused) {
        setMetadataJson(JSON.stringify(nextMetadata, null, 2));
      }
    }
  }

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      applySlug(slugifyBusinessEventName(value), slug);
    }
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    applySlug(value.toLowerCase(), slug);
  }

  function handleRegenerateSlug() {
    setSlugTouched(false);
    applySlug(slugifyBusinessEventName(name), slug);
  }

  function handleMetaTagsChange(value: string) {
    setMetaTagsText(value);
    if (!value.trim()) {
      setMetaTagsError("");
      setMetaTagsStatus("");
      return;
    }

    const parsed = parseSummitMetaTags(value);
    if (parsed.recognizedCount === 0) {
      setMetaTagsStatus("");
      setMetaTagsError(
        parsed.ignoredCount > 0
          ? "No supported business event meta tags found in the pasted text."
          : ""
      );
      return;
    }

    applyMetadataToForm(mergeSummitMetaTags(metadata, parsed));
    setMetaTagsError("");
    setMetaTagsStatus(describeMetaTagsResult(parsed));
  }

  function handleApplyMetaTags() {
    if (!metaTagsText.trim()) {
      setMetaTagsStatus("");
      setMetaTagsError("Paste one or more HTML meta tags first.");
      return;
    }

    const parsed = parseSummitMetaTags(metaTagsText);
    if (parsed.recognizedCount === 0) {
      setMetaTagsStatus("");
      setMetaTagsError(
        "No supported business event meta tags found. Use tags such as description, keywords, og:title, twitter:card, or geo.region."
      );
      return;
    }

    applyMetadataToForm(mergeSummitMetaTags(metadata, parsed));
    setMetaTagsError("");
    setMetaTagsStatus(describeMetaTagsResult(parsed));
  }

  function handleJsonChange(value: string) {
    setMetadataJson(value);
    const parsed = parseMetadataJson(value);
    if (parsed) {
      setMetadata(parsed);
      setJsonLdText(stringifyJsonLd(parsed.jsonLd));
      setJsonLdError("");
      setKeywordsText((parsed.keywords ?? []).join(", "));
      setJsonError("");
    } else {
      setJsonError("Metadata must be a valid JSON object.");
    }
  }

  function handleJsonBlur() {
    setJsonFocused(false);
    const parsed = parseMetadataJson(metadataJson);
    if (!parsed) {
      setJsonError("Metadata must be a valid JSON object.");
      return;
    }
    setJsonError("");
    setMetadata(parsed);
    setJsonLdText(stringifyJsonLd(parsed.jsonLd));
    setJsonLdError("");
    setKeywordsText((parsed.keywords ?? []).join(", "));
    setMetadataJson(JSON.stringify(parsed, null, 2));
  }

  function handleApplyJson() {
    const parsed = parseMetadataJson(metadataJson);
    if (!parsed) {
      setJsonError("Metadata must be a valid JSON object.");
      return;
    }
    setJsonError("");
    setJsonFocused(false);
    setMetadata(parsed);
    setJsonLdText(stringifyJsonLd(parsed.jsonLd));
    setJsonLdError("");
    setKeywordsText((parsed.keywords ?? []).join(", "));
    setMetadataJson(JSON.stringify(parsed, null, 2));
  }

  function handleJsonLdChange(value: string) {
    setJsonLdText(value);
    const parsed = parseJsonLdJson(value);
    if (!parsed.valid) {
      setJsonLdError("JSON-LD must be a valid JSON object or array.");
      return;
    }
    setJsonLdError("");
    updateMetadata(setPath(metadata, ["jsonLd"], parsed.value));
  }

  function handleJsonLdBlur() {
    const parsed = parseJsonLdJson(jsonLdText);
    if (!parsed.valid) {
      setJsonLdError("JSON-LD must be a valid JSON object or array.");
      return;
    }
    setJsonLdError("");
    setJsonLdText(stringifyJsonLd(parsed.value));
  }

  function setMetadataField(path: MetadataPath, value: unknown) {
    updateMetadata(setPath(metadata, path, value));
  }

  function parseKeywords(value: string): string[] | undefined {
    const keywords = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return keywords.length ? keywords : undefined;
  }

  function setKeywords(value: string) {
    setKeywordsText(value);
    setMetadataField(["keywords"], parseKeywords(value));
  }

  function handleKeywordsBlur() {
    setKeywordsText(parseKeywords(keywordsText)?.join(", ") ?? "");
  }

  function setOpenGraphImage(
    patch: Partial<{ url: string; width: string; height: string; alt: string }>
  ) {
    const current = readPath(metadata, ["openGraph", "images", 0]);
    const currentRecord =
      current && typeof current === "object" && !Array.isArray(current)
        ? (current as Record<string, unknown>)
        : {};
    const next = {
      ...currentRecord,
      ...(patch.url !== undefined
        ? { url: patch.url }
        : { url: firstImageUrl(current) }),
      ...(patch.width !== undefined
        ? { width: toNumber(patch.width) }
        : { width: toNumber(readNumberString(current, ["width"])) }),
      ...(patch.height !== undefined
        ? { height: toNumber(patch.height) }
        : { height: toNumber(readNumberString(current, ["height"])) }),
      ...(patch.alt !== undefined
        ? { alt: patch.alt }
        : { alt: readString(current, ["alt"]) }),
    };

    if (!next.url) {
      setMetadataField(["openGraph", "images"], undefined);
      return;
    }

    const image: Record<string, unknown> = { url: next.url };
    if (next.width !== undefined) image.width = next.width;
    if (next.height !== undefined) image.height = next.height;
    if (next.alt) image.alt = next.alt;
    setMetadataField(["openGraph", "images"], [image]);
  }

  function setTwitterImage(value: string) {
    const images = value.trim() ? [value.trim()] : undefined;
    setMetadataField(["twitter", "images"], images);
  }

  async function handleSave() {
    if (saving) return;
    setError("");

    const nextName = name.trim();
    const nextSlug = slug.trim().toLowerCase();

    if (!nextName) {
      setError("Add a business event name before saving.");
      return;
    }
    if (!isValidBusinessEventSlug(nextSlug)) {
      setError(
        "Add a URL slug using lowercase letters, numbers, and single hyphens."
      );
      return;
    }
    if (!pageId) {
      setError("Choose an enabled builder page for this business event.");
      return;
    }
    if (pagesLoading) {
      setError("Builder pages are still loading. Try saving again in a moment.");
      return;
    }
    if (pagesError) {
      setError(pagesError);
      return;
    }
    if (!pageOptions.some((page) => page.id === pageId)) {
      setError("Choose an enabled builder page for this business event.");
      return;
    }
    if (jsonError) {
      setError("Fix the metadata JSON or apply it before saving.");
      return;
    }
    if (jsonLdError) {
      setError("Fix the JSON-LD or clear it before saving.");
      return;
    }

    if (metadata.thumbnailUrl) {
      const thumbnailResult = validateThumbnailSource(metadata.thumbnailUrl);
      if (!thumbnailResult.ok) {
        setError(thumbnailResult.error);
        return;
      }
    }

    const finalMetadata = normalizeBusinessEventMetadata(metadata);
    if (
      finalMetadata.startDate &&
      finalMetadata.endDate &&
      finalMetadata.endDate < finalMetadata.startDate
    ) {
      setError("Calendar end date must be on or after the start date.");
      return;
    }
    setSaving(true);

    try {
      const input = {
        name: nextName,
        slug: nextSlug,
        pageId,
        status,
        metadata: finalMetadata,
      };
      const saved = event
        ? await updateBusinessEvent(event.id, input)
        : await createBusinessEvent(input);
      onSaved(saved, isNew);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setSaving(false);
    }
  }

  const selectedPage = pageOptions.find((page) => page.id === pageId);
  const selectedPageUnavailable =
    Boolean(pageId) && !pagesLoading && !selectedPage;
  const pageGroups = useMemo(
    () => groupPageBuilderOptions(pageOptions, "Business Events"),
    [pageOptions]
  );
  const previewTailwindCss = usePreviewTailwindCss(previewHtml);
  const renderedPreviewHtml = useMemo(
    () =>
      injectPreviewCompatibilityStyles(
        buildBusinessEventHtml(previewHtml, metadata, {
          name: name.trim() || "Business Event",
          slug: slug.trim() || "event",
          globalThumbnailUrl,
        }),
        previewTailwindCss
      ),
    [previewHtml, metadata, name, slug, globalThumbnailUrl, previewTailwindCss]
  );
  const openGraphImages = metadata.openGraph?.images;
  const openGraphImage =
    Array.isArray(openGraphImages) && openGraphImages.length
      ? openGraphImages[0]
      : undefined;
  const openGraphUrl = firstImageUrl(openGraphImage);
  const twitterImage = metadata.twitter?.images?.[0] ?? "";
  const hideFromIndex = metadata.hideFromIndex === true;
  const eventIsPast = isBusinessEventPast(metadata);

  return (
    <div className={styles.summitEditor}>
      <div className={styles.summitEditorTop}>
        <div className={styles.summitEditorHeading}>
          <button
            type="button"
            className={styles.summitEditorBack}
            onClick={onCancel}
            aria-label="Back to business events"
            title="Back to business events"
          >
            <ArrowRightIcon />
          </button>
          <div>
            <p className={styles.eyebrow}>
              {isNew ? "New business event" : "Edit business event"}
            </p>
            <h1 className={styles.summitEditorTitle}>
              {name || "Untitled business event"}
            </h1>
            <p className={styles.summitEditorPath}>
              {nextPublicPath(slug)}
            </p>
          </div>
        </div>
        <div className={styles.summitEditorActions}>
          <button
            type="button"
            className={styles.buttonSecondary}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <SaveIcon />
            {saving ? "Saving…" : isNew ? "Create event" : "Save changes"}
          </button>
        </div>
      </div>

      {error ? (
        <p className={styles.pbNoticeError} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.summitEditorGrid}>
        <div className={styles.summitFormColumn}>
          <section className={styles.summitFormPanel}>
            <div className={styles.summitPanelHeader}>
              <h2 className={styles.summitPanelTitle}>Page &amp; basics</h2>
              <p className={styles.summitPanelHint}>
                Every business event renders the HTML page selected here.
              </p>
            </div>

            <div className={styles.summitFieldGrid}>
              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>
                  Builder page
                  {pagesLoading ? " · loading…" : ""}
                </span>
                <select
                  className={styles.summitSelect}
                  value={pageId}
                  onChange={(event) => setPageId(event.target.value)}
                  disabled={pagesLoading || saving}
                >
                  <option value="">Select an HTML page…</option>
                  {selectedPageUnavailable ? (
                    <option value={pageId} disabled>
                      {event?.pageName || "Current page"} · not enabled
                    </option>
                  ) : null}
                  {pageGroups.map((group) => (
                    <optgroup
                      key={group.category}
                      label={`${group.category} (${group.items.length})`}
                    >
                      {group.items.map((page) => (
                        <option key={page.id} value={page.id}>
                          {page.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {selectedPage ? (
                  <span className={styles.summitFieldHint}>
                    Selected: {selectedPage.name} · {selectedPage.category} ·
                    edit live in the builder
                  </span>
                ) : pagesError ? (
                  <span className={styles.summitFieldError}>{pagesError}</span>
                ) : selectedPageUnavailable ? (
                  <span className={styles.summitFieldError}>
                    The linked page is no longer enabled. Choose an enabled page
                    before saving.
                  </span>
                ) : !pagesLoading && pageOptions.length === 0 ? (
                  <span className={styles.summitFieldHint}>
                    No enabled builder pages yet.{" "}
                    <Link href="/b-administrator/pages">
                      Enable one in the pages table.
                    </Link>
                  </span>
                ) : null}
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Event name</span>
                <input
                  className={styles.summitInput}
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Global Manufacturing Expo 2027"
                  maxLength={160}
                  disabled={saving}
                />
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>URL slug</span>
                <div className={styles.summitSlugRow}>
                  <span className={styles.summitSlugPrefix}>/events/</span>
                  <input
                    className={`${styles.summitInput} ${styles.summitSlugInput}`}
                    value={slug}
                    onChange={(event) => handleSlugChange(event.target.value)}
                    placeholder="global-manufacturing-expo-2027"
                    maxLength={191}
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className={styles.summitInlineButton}
                    onClick={handleRegenerateSlug}
                    disabled={!name.trim() || saving}
                    title="Generate a slug from the event name"
                  >
                    Auto
                  </button>
                </div>
                <span className={styles.summitFieldHint}>
                  Typing the name creates the URL automatically.
                </span>
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Status</span>
                <select
                  className={styles.summitSelect}
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as BusinessEventStatus)
                  }
                  disabled={saving}
                >
                  {BUSINESS_EVENT_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {BUSINESS_EVENT_STATUS_LABELS[item]}
                    </option>
                  ))}
                </select>
                <span className={styles.summitFieldHint}>
                  Only public business events are served on the public site.
                </span>
              </label>

              <div
                className={`${styles.summitField} ${styles.summitFieldWide}`}
              >
                <span className={styles.summitFieldLabel}>
                  Event index visibility
                </span>
                <div className={styles.summitIndexControl}>
                  <button
                    type="button"
                    className={`${styles.summitInlineButton} ${
                      hideFromIndex && !eventIsPast
                        ? styles.summitIndexToggleActive
                        : ""
                    }`}
                    onClick={() =>
                      setMetadataField(
                        ["hideFromIndex"],
                        hideFromIndex ? undefined : true
                      )
                    }
                    disabled={saving || eventIsPast}
                    aria-pressed={eventIsPast || hideFromIndex}
                    title={
                      eventIsPast
                        ? "Past business events stay available at their public URL but are hidden from /events automatically"
                        : hideFromIndex
                          ? "Show this business event in /events again"
                          : "Hide this business event from /events while keeping its public URL live"
                    }
                  >
                    {hideFromIndex && !eventIsPast ? (
                      <EyeIcon />
                    ) : (
                      <EyeOffIcon />
                    )}
                    {eventIsPast
                      ? "Past event — hidden from index"
                      : hideFromIndex
                        ? "Show in /events index"
                        : "Hide from /events index"}
                  </button>
                  <p className={styles.summitIndexNote}>
                    {eventIsPast
                      ? "This event has passed, so it is hidden from /events automatically. Its public URL stays live for Google and direct links."
                      : hideFromIndex
                        ? "Hidden from /events. Its public URL stays live for Google and direct links."
                        : "Upcoming events are listed in /events. Hiding only affects the index; the public URL always stays live."}
                  </p>
                </div>
              </div>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Country</span>
                <input
                  className={styles.summitInput}
                  value={metadata.country ?? ""}
                  onChange={(event) =>
                    setMetadataField(["country"], event.target.value)
                  }
                  placeholder="Qatar"
                  maxLength={120}
                  disabled={saving}
                />
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>
                  Calendar range
                </span>
                <div className={styles.summitDateRange}>
                  <input
                    type="date"
                    className={styles.summitInput}
                    value={metadata.startDate ?? ""}
                    onChange={(event) =>
                      setMetadataField(["startDate"], event.target.value)
                    }
                    max={metadata.endDate || undefined}
                    aria-label="Calendar start date"
                    disabled={saving}
                  />
                  <span
                    className={styles.summitDateRangeSeparator}
                    aria-hidden="true"
                  >
                    –
                  </span>
                  <input
                    type="date"
                    className={styles.summitInput}
                    value={metadata.endDate ?? ""}
                    onChange={(event) =>
                      setMetadataField(["endDate"], event.target.value)
                    }
                    min={metadata.startDate || undefined}
                    aria-label="Calendar end date"
                    disabled={saving}
                  />
                </div>
                <span className={styles.summitFieldHint}>
                  Optional start and end dates for this business event.
                </span>
              </label>

            </div>
          </section>

          <section className={styles.summitFormPanel}>
            <div className={styles.summitPanelHeader}>
              <h2 className={styles.summitPanelTitle}>Metadata</h2>
              <p className={styles.summitPanelHint}>
                Paste the metadata JSON and it fills the editable fields
                below, or edit any field directly.
              </p>
            </div>

            <div className={styles.summitMetaTagsBlock}>
              <div className={styles.summitMetaTagsHeader}>
                <span className={styles.summitFieldLabel}>Paste meta tags</span>
                <span className={styles.summitFieldHint}>
                  Paste one or more HTML meta tags (or title and canonical
                  link tags). The form and metadata JSON fill automatically.
                </span>
              </div>
              <div className={styles.summitJsonBox}>
                <textarea
                  className={`${styles.summitJsonArea} ${styles.summitMetaTagsArea}`}
                  value={metaTagsText}
                  onChange={(event) =>
                    handleMetaTagsChange(event.target.value)
                  }
                  spellCheck={false}
                  aria-label="Pasted meta tags"
                  placeholder={'<meta name="description" content="..." />\n<meta property="og:title" content="..." />\n<meta name="twitter:card" content="summary_large_image" />'}
                  disabled={saving}
                />
                <div className={styles.summitJsonFooter}>
                  <span
                    className={
                      metaTagsError
                        ? styles.summitJsonError
                        : styles.summitJsonStatus
                    }
                  >
                    {metaTagsError ||
                      metaTagsStatus ||
                      "Paste one or more <meta> tags from the page head."}
                  </span>
                  <button
                    type="button"
                    className={styles.summitInlineButton}
                    onClick={handleApplyMetaTags}
                    disabled={saving}
                  >
                    <CheckIcon />
                    Apply meta tags
                  </button>
                </div>
              </div>
            </div>

            <div className={styles.summitJsonBox}>
              <textarea
                className={styles.summitJsonArea}
                value={metadataJson}
                onChange={(event) => handleJsonChange(event.target.value)}
                onFocus={() => setJsonFocused(true)}
                onBlur={handleJsonBlur}
                spellCheck={false}
                aria-label="Metadata JSON"
                placeholder='{"title":"..."}'
                disabled={saving}
              />
              <div className={styles.summitJsonFooter}>
                <span
                  className={
                    jsonError
                      ? styles.summitJsonError
                      : styles.summitJsonStatus
                  }
                >
                  {jsonError || "Paste metadata JSON to autofill the form."}
                </span>
                <button
                  type="button"
                  className={styles.summitInlineButton}
                  onClick={handleApplyJson}
                  disabled={saving}
                >
                  <CheckIcon />
                  Apply JSON
                </button>
              </div>
            </div>

            <div className={styles.summitMetaGrid}>
              <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <span className={styles.summitFieldLabel}>Meta title</span>
                <input
                  className={styles.summitInput}
                  value={metadata.title ?? ""}
                  onChange={(event) =>
                    setMetadataField(["title"], event.target.value)
                  }
                  placeholder="Global Manufacturing Expo 2027 — Berlin, 12–14 May"
                  disabled={saving}
                />
              </label>

              <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <span className={styles.summitFieldLabel}>Meta description</span>
                <textarea
                  className={styles.summitTextarea}
                  value={metadata.description ?? ""}
                  onChange={(event) =>
                    setMetadataField(["description"], event.target.value)
                  }
                  rows={3}
                  disabled={saving}
                />
              </label>

              <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <span className={styles.summitFieldLabel}>
                  Keywords <small>comma separated</small>
                </span>
                <input
                  className={styles.summitInput}
                  value={keywordsText}
                  onChange={(event) => setKeywords(event.target.value)}
                  onBlur={handleKeywordsBlur}
                  placeholder="Global Manufacturing Expo 2027, Berlin trade conference"
                  disabled={saving}
                />
              </label>

              <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <span className={styles.summitFieldLabel}>
                  Canonical URL
                </span>
                <input
                  className={styles.summitInput}
                  value={metadata.alternates?.canonical ?? ""}
                  onChange={(event) =>
                    setMetadataField(
                      ["alternates", "canonical"],
                      event.target.value
                    )
                  }
                  placeholder={businessEventPath(slug || "event-slug")}
                  disabled={saving}
                />
              </label>

              <div className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <ImageUploader
                  name="thumbnailUrl"
                  id="event-thumbnail"
                  label="Event thumbnail"
                  value={metadata.thumbnailUrl ?? ""}
                  onChange={(next) =>
                    setMetadataField(["thumbnailUrl"], next)
                  }
                  folder="events"
                  maxLength={MAX_THUMBNAIL_SOURCE_LENGTH}
                  disabled={saving}
                  hint="Shown on this business event's card in the event index. Also used as the social image when og:image and twitter:image are not set. Leave empty to use the global thumbnail."
                />
              </div>
            </div>

            <details className={styles.summitDetails} open>
              <summary>Geographic SEO</summary>
              <div className={styles.summitMetaGrid}>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>geo.region</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.geo?.region ?? ""}
                    onChange={(event) =>
                      setMetadataField(["geo", "region"], event.target.value)
                    }
                    placeholder="IN-GJ"
                    disabled={saving}
                  />
                  <span className={styles.summitFieldHint}>
                    ISO 3166-2 region code, e.g. IN-GJ or QA-DA.
                  </span>
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>
                    geo.placename
                  </span>
                  <input
                    className={styles.summitInput}
                    value={metadata.geo?.placename ?? ""}
                    onChange={(event) =>
                      setMetadataField(["geo", "placename"], event.target.value)
                    }
                    placeholder="Gandhinagar"
                    disabled={saving}
                  />
                  <span className={styles.summitFieldHint}>
                    City or place name for geographic search results.
                  </span>
                </label>
              </div>
            </details>

            <details className={styles.summitDetails}>
              <summary>Structured data (JSON-LD)</summary>
              <div className={styles.summitJsonBox}>
                <textarea
                  className={styles.summitJsonArea}
                  value={jsonLdText}
                  onChange={(event) => handleJsonLdChange(event.target.value)}
                  onBlur={handleJsonLdBlur}
                  spellCheck={false}
                  aria-label="JSON-LD structured data"
                  placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "Event"\n}`}
                  disabled={saving}
                />
                <div className={styles.summitJsonFooter}>
                  <span
                    className={
                      jsonLdError
                        ? styles.summitJsonError
                        : styles.summitJsonStatus
                    }
                  >
                    {jsonLdError ||
                      "Leave blank to auto-generate Event schema. Paste a JSON object or array to override it."}
                  </span>
                </div>
              </div>
            </details>

            <details className={styles.summitDetails} open>
              <summary>Open Graph</summary>
              <div className={styles.summitMetaGrid}>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:type</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.openGraph?.type ?? ""}
                    onChange={(event) =>
                      setMetadataField(["openGraph", "type"], event.target.value)
                    }
                    placeholder="website"
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:site_name</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.openGraph?.siteName ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["openGraph", "siteName"],
                        event.target.value
                      )
                    }
                    placeholder="Firm Expo"
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>og:title</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.openGraph?.title ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["openGraph", "title"],
                        event.target.value
                      )
                    }
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>
                    og:description
                  </span>
                  <textarea
                    className={styles.summitTextarea}
                    value={metadata.openGraph?.description ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["openGraph", "description"],
                        event.target.value
                      )
                    }
                    rows={2}
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:url</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.openGraph?.url ?? ""}
                    onChange={(event) =>
                      setMetadataField(["openGraph", "url"], event.target.value)
                    }
                    placeholder={businessEventPath(slug || "event-slug")}
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:locale</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.openGraph?.locale ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["openGraph", "locale"],
                        event.target.value
                      )
                    }
                    placeholder="en_US"
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>og:image URL</span>
                  <input
                    className={styles.summitInput}
                    value={openGraphUrl}
                    onChange={(event) =>
                      setOpenGraphImage({ url: event.target.value })
                    }
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:image width</span>
                  <input
                    className={styles.summitInput}
                    value={readNumberString(metadata, [
                      "openGraph",
                      "images",
                      0,
                      "width",
                    ])}
                    onChange={(event) =>
                      setOpenGraphImage({ width: event.target.value })
                    }
                    inputMode="numeric"
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>og:image height</span>
                  <input
                    className={styles.summitInput}
                    value={readNumberString(metadata, [
                      "openGraph",
                      "images",
                      0,
                      "height",
                    ])}
                    onChange={(event) =>
                      setOpenGraphImage({ height: event.target.value })
                    }
                    inputMode="numeric"
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>og:image alt</span>
                  <input
                    className={styles.summitInput}
                    value={readString(metadata, [
                      "openGraph",
                      "images",
                      0,
                      "alt",
                    ])}
                    onChange={(event) =>
                      setOpenGraphImage({ alt: event.target.value })
                    }
                    disabled={saving}
                  />
                </label>
              </div>
            </details>

            <details className={styles.summitDetails} open>
              <summary>Twitter card</summary>
              <div className={styles.summitMetaGrid}>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>twitter:card</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.twitter?.card ?? ""}
                    onChange={(event) =>
                      setMetadataField(["twitter", "card"], event.target.value)
                    }
                    placeholder="summary_large_image"
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>twitter:site</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.twitter?.site ?? ""}
                    onChange={(event) =>
                      setMetadataField(["twitter", "site"], event.target.value)
                    }
                    placeholder="@thefirmexpo"
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>twitter:title</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.twitter?.title ?? ""}
                    onChange={(event) =>
                      setMetadataField(["twitter", "title"], event.target.value)
                    }
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>
                    twitter:description
                  </span>
                  <textarea
                    className={styles.summitTextarea}
                    value={metadata.twitter?.description ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["twitter", "description"],
                        event.target.value
                      )
                    }
                    rows={2}
                    disabled={saving}
                  />
                </label>
                <label className={styles.summitField}>
                  <span className={styles.summitFieldLabel}>twitter:creator</span>
                  <input
                    className={styles.summitInput}
                    value={metadata.twitter?.creator ?? ""}
                    onChange={(event) =>
                      setMetadataField(
                        ["twitter", "creator"],
                        event.target.value
                      )
                    }
                    placeholder="@thefirmexpo"
                    disabled={saving}
                  />
                </label>
                <label className={`${styles.summitField} ${styles.summitFieldWide}`}>
                  <span className={styles.summitFieldLabel}>
                    twitter:image URL
                  </span>
                  <input
                    className={styles.summitInput}
                    value={twitterImage}
                    onChange={(event) => setTwitterImage(event.target.value)}
                    disabled={saving}
                  />
                </label>
              </div>
            </details>
          </section>
        </div>

        <aside className={styles.summitPreviewPanel} aria-label="Selected page preview">
          <div className={styles.summitPreviewHeader}>
            <div>
              <p className={styles.summitPreviewKicker}>
                <EyeIcon />
                Sandboxed preview
              </p>
              <h2 className={styles.summitPreviewTitle}>
                {selectedPage?.name || event?.pageName || "Select a builder page"}
              </h2>
            </div>
            {pageId ? (
              <Link
                href={`/b-administrator/template-builder?load=${encodeURIComponent(pageId)}`}
                className={styles.summitPreviewLink}
                target="_blank"
                rel="noreferrer"
              >
                <BuilderIcon />
                Open builder
              </Link>
            ) : null}
          </div>
          <div className={styles.summitPreviewBody}>
            {!pageId ? (
              <div className={styles.summitPreviewPlaceholder}>
                <EyeIcon />
                <strong>Choose a page to preview it here.</strong>
                <p>
                  Pick an enabled HTML page from the page builder and the
                  sandboxed preview will appear after selection.
                </p>
              </div>
            ) : previewLoading ? (
              <p className={styles.summitPreviewMessage}>
                Loading selected page…
              </p>
            ) : previewError ? (
              <p className={styles.summitPreviewError} role="alert">
                {previewError}
              </p>
            ) : (
              <iframe
                title={`Preview of ${selectedPage?.name || "selected builder page"}`}
                srcDoc={renderedPreviewHtml}
                sandbox=""
                referrerPolicy="no-referrer"
                className={styles.summitPreviewFrame}
              />
            )}
          </div>
          <p className={styles.summitPreviewNote}>
            This preview includes the metadata, geographic SEO tags, and
            JSON-LD above in the rendered HTML, matching the public event
            route. Scripts and forms are blocked.
          </p>
        </aside>
      </div>
    </div>
  );
}

function nextPublicPath(slug: string): string {
  return businessEventPath(slug.trim() || "event-slug");
}
