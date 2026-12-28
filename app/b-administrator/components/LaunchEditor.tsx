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
  createLaunch,
  fetchLaunchPageOptions,
  updateLaunch,
} from "../lib/launch-api";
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
  LAUNCH_STATUSES,
  LAUNCH_STATUS_LABELS,
  isValidLaunchSlug,
  buildLaunchHtml,
  normalizeLaunchMetadata,
  slugifyLaunchName,
  launchPath,
  type LaunchMetadata,
  type LaunchPageOption,
  type LaunchRecord,
  type LaunchStatus,
} from "@/lib/launches";

type MetadataPath = (string | number)[];

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function cloneMetadata(value: LaunchMetadata): LaunchMetadata {
  return JSON.parse(JSON.stringify(value)) as LaunchMetadata;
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
  source: LaunchMetadata,
  path: MetadataPath,
  value: unknown
): LaunchMetadata {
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

function parseMetadataJson(value: string): LaunchMetadata | null {
  if (!value.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return normalizeLaunchMetadata(parsed);
  } catch {
    return null;
  }
}

function stringifyJsonLd(value: LaunchMetadata["jsonLd"]): string {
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
  | { valid: true; value: LaunchMetadata["jsonLd"] | undefined }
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
    return { valid: true, value: parsed as LaunchMetadata["jsonLd"] };
  } catch {
    return { valid: false };
  }
}

function syncCanonical(
  current: LaunchMetadata,
  previousSlug: string,
  nextSlug: string
): LaunchMetadata {
  const canonical = readString(current, ["alternates", "canonical"]);
  const previousPath = previousSlug ? launchPath(previousSlug) : "";
  if (canonical && canonical !== previousPath) return current;
  return setPath(current, ["alternates", "canonical"], launchPath(nextSlug));
}

function firstImageUrl(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const url = (value as Record<string, unknown>).url;
    return typeof url === "string" ? url : "";
  }
  return "";
}

export default function LaunchEditor({
  launch,
  onCancel,
  onSaved,
}: {
  launch: LaunchRecord | null;
  onCancel: () => void;
  onSaved: (launch: LaunchRecord, created: boolean) => void;
}) {
  const isNew = launch === null;
  const [name, setName] = useState(launch?.name ?? "");
  const [slug, setSlug] = useState(launch?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(launch));
  const [pageId, setPageId] = useState(launch?.pageId ?? "");
  const [status, setStatus] = useState<LaunchStatus>(
    launch?.status ?? "draft"
  );
  const [metadata, setMetadata] = useState<LaunchMetadata>(() =>
    cloneMetadata(launch?.metadata ?? {})
  );
  const [metadataJson, setMetadataJson] = useState(() =>
    JSON.stringify(launch?.metadata ?? {}, null, 2)
  );
  const [jsonError, setJsonError] = useState("");
  const [jsonFocused, setJsonFocused] = useState(false);
  const [jsonLdText, setJsonLdText] = useState(() =>
    stringifyJsonLd(launch?.metadata.jsonLd)
  );
  const [jsonLdError, setJsonLdError] = useState("");
  const [keywordsText, setKeywordsText] = useState(() =>
    (launch?.metadata.keywords ?? []).join(", ")
  );
  const [pageOptions, setPageOptions] = useState<LaunchPageOption[]>([]);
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

    fetchLaunchPageOptions()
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

  function updateMetadata(next: LaunchMetadata) {
    setMetadata(next);
    if (!jsonFocused) {
      setMetadataJson(JSON.stringify(next, null, 2));
    }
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
      applySlug(slugifyLaunchName(value), slug);
    }
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    applySlug(value.toLowerCase(), slug);
  }

  function handleRegenerateSlug() {
    setSlugTouched(false);
    applySlug(slugifyLaunchName(name), slug);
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
      setError("Add a launch name before saving.");
      return;
    }
    if (!isValidLaunchSlug(nextSlug)) {
      setError(
        "Add a URL slug using lowercase letters, numbers, and single hyphens."
      );
      return;
    }
    if (!pageId) {
      setError("Choose an enabled builder page for this launch.");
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
      setError("Choose an enabled builder page for this launch.");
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

    const finalMetadata = normalizeLaunchMetadata(metadata);
    setSaving(true);

    try {
      const input = {
        name: nextName,
        slug: nextSlug,
        pageId,
        status,
        metadata: finalMetadata,
      };
      const saved = launch
        ? await updateLaunch(launch.id, input)
        : await createLaunch(input);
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
    () => groupPageBuilderOptions(pageOptions, "Launches"),
    [pageOptions]
  );
  const previewTailwindCss = usePreviewTailwindCss(previewHtml);
  const renderedPreviewHtml = useMemo(
    () =>
      injectPreviewCompatibilityStyles(
        buildLaunchHtml(previewHtml, metadata, {
          name: name.trim() || "Launch",
          slug: slug.trim() || "launch",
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

  return (
    <div className={styles.summitEditor}>
      <div className={styles.summitEditorTop}>
        <div className={styles.summitEditorHeading}>
          <button
            type="button"
            className={styles.summitEditorBack}
            onClick={onCancel}
            aria-label="Back to launches"
            title="Back to launches"
          >
            <ArrowRightIcon />
          </button>
          <div>
            <p className={styles.eyebrow}>
              {isNew ? "New launch" : "Edit launch"}
            </p>
            <h1 className={styles.summitEditorTitle}>
              {name || "Untitled launch"}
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
            {saving ? "Saving…" : isNew ? "Create launch" : "Save changes"}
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
                Every launch renders the HTML page selected here.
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
                      {launch?.pageName || "Current page"} · not enabled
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
                <span className={styles.summitFieldLabel}>Launch name</span>
                <input
                  className={styles.summitInput}
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="New product launch"
                  maxLength={160}
                  disabled={saving}
                />
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>URL slug</span>
                <div className={styles.summitSlugRow}>
                  <span className={styles.summitSlugPrefix}>/launches/</span>
                  <input
                    className={`${styles.summitInput} ${styles.summitSlugInput}`}
                    value={slug}
                    onChange={(event) => handleSlugChange(event.target.value)}
                    placeholder="new-product-launch"
                    maxLength={191}
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className={styles.summitInlineButton}
                    onClick={handleRegenerateSlug}
                    disabled={!name.trim() || saving}
                    title="Generate a slug from the launch name"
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
                    setStatus(event.target.value as LaunchStatus)
                  }
                  disabled={saving}
                >
                  {LAUNCH_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {LAUNCH_STATUS_LABELS[item]}
                    </option>
                  ))}
                </select>
                <span className={styles.summitFieldHint}>
                  Only public launches are served on the public site.
                </span>
              </label>

              <div
                className={`${styles.summitField} ${styles.summitFieldWide}`}
              >
                <span className={styles.summitFieldLabel}>
                  Launch index visibility
                </span>
                <div className={styles.summitIndexControl}>
                  <button
                    type="button"
                    className={`${styles.summitInlineButton} ${
                      hideFromIndex ? styles.summitIndexToggleActive : ""
                    }`}
                    onClick={() =>
                      setMetadataField(
                        ["hideFromIndex"],
                        hideFromIndex ? undefined : true
                      )
                    }
                    disabled={saving}
                    aria-pressed={hideFromIndex}
                    title={
                      hideFromIndex
                        ? "Show this launch in /launches again"
                        : "Hide this launch from /launches while keeping its public URL live"
                    }
                  >
                    {hideFromIndex ? <EyeIcon /> : <EyeOffIcon />}
                    {hideFromIndex
                      ? "Show in /launches index"
                      : "Hide from /launches index"}
                  </button>
                  <p className={styles.summitIndexNote}>
                    {hideFromIndex
                      ? "Hidden from /launches. Its public URL stays live for Google and direct links."
                      : "Published launches are listed in /launches. Hiding only affects the index; the public URL always stays live."}
                  </p>
                </div>
              </div>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Company</span>
                <input
                  className={styles.summitInput}
                  value={metadata.company ?? ""}
                  onChange={(event) =>
                    setMetadataField(["company"], event.target.value)
                  }
                  placeholder="FirmExpo"
                  maxLength={160}
                  disabled={saving}
                />
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Launch date</span>
                <input
                  type="date"
                  className={styles.summitInput}
                  value={metadata.launchDate ?? ""}
                  onChange={(event) =>
                    setMetadataField(["launchDate"], event.target.value)
                  }
                  aria-label="Launch date"
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Optional date shown on the launch card and article schema.
                </span>
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Category</span>
                <input
                  className={styles.summitInput}
                  value={metadata.category ?? ""}
                  onChange={(event) =>
                    setMetadataField(["category"], event.target.value)
                  }
                  placeholder="Industrial technology"
                  maxLength={100}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Used for the launch index filter and card kicker.
                </span>
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Product URL</span>
                <input
                  className={styles.summitInput}
                  value={metadata.productUrl ?? ""}
                  onChange={(event) =>
                    setMetadataField(["productUrl"], event.target.value)
                  }
                  placeholder="https://example.com/product"
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Optional link to the launched product or announcement.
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
                  placeholder="New product launch — Company name"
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
                  placeholder="product launch, company name, industry"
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
                  placeholder={launchPath(slug || "launch-slug")}
                  disabled={saving}
                />
              </label>

              <div className={`${styles.summitField} ${styles.summitFieldWide}`}>
                <ImageUploader
                  name="thumbnailUrl"
                  id="launch-thumbnail"
                  label="Launch thumbnail"
                  value={metadata.thumbnailUrl ?? ""}
                  onChange={(next) =>
                    setMetadataField(["thumbnailUrl"], next)
                  }
                  folder="launches"
                  maxLength={MAX_THUMBNAIL_SOURCE_LENGTH}
                  disabled={saving}
                  hint="Shown on this launch's card in the launch index. Also used as the social image when og:image and twitter:image are not set. Leave empty to use the global thumbnail."
                />
              </div>
            </div>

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
                  placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "NewsArticle"\n}`}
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
                      "Leave blank to auto-generate NewsArticle schema. Paste a JSON object or array to override it."}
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
                    placeholder={launchPath(slug || "launch-slug")}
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
                {selectedPage?.name || launch?.pageName || "Select a builder page"}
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
            This preview includes the metadata and JSON-LD above in the rendered HTML, matching the public launch route. Scripts and forms are blocked.
          </p>
        </aside>
      </div>
    </div>
  );
}

function nextPublicPath(slug: string): string {
  return launchPath(slug.trim() || "launch-slug");
}
