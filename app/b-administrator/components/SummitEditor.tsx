"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "../admin.module.css";
import {
  ArrowRightIcon,
  BuilderIcon,
  CheckIcon,
  EyeIcon,
  SaveIcon,
} from "./AdminIcons";
import {
  createSummit,
  fetchSummitPageOptions,
  updateSummit,
} from "../lib/summit-api";
import { fetchPageBuilderPage } from "../lib/page-builder-api";
import {
  SUMMIT_STATUSES,
  SUMMIT_STATUS_LABELS,
  isValidSummitSlug,
  buildSummitHtml,
  normalizeSummitMetadata,
  slugifySummitName,
  summitPath,
  type SummitMetadata,
  type SummitPageOption,
  type SummitRecord,
  type SummitStatus,
} from "@/lib/summits";

type MetadataPath = (string | number)[];

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function cloneMetadata(value: SummitMetadata): SummitMetadata {
  return JSON.parse(JSON.stringify(value)) as SummitMetadata;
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
  source: SummitMetadata,
  path: MetadataPath,
  value: unknown
): SummitMetadata {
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

function parseMetadataJson(value: string): SummitMetadata | null {
  if (!value.trim()) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return normalizeSummitMetadata(parsed);
  } catch {
    return null;
  }
}

function syncCanonical(
  current: SummitMetadata,
  previousSlug: string,
  nextSlug: string
): SummitMetadata {
  const canonical = readString(current, ["alternates", "canonical"]);
  const previousPath = previousSlug ? summitPath(previousSlug) : "";
  if (canonical && canonical !== previousPath) return current;
  return setPath(current, ["alternates", "canonical"], summitPath(nextSlug));
}

function firstImageUrl(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const url = (value as Record<string, unknown>).url;
    return typeof url === "string" ? url : "";
  }
  return "";
}

export default function SummitEditor({
  summit,
  onCancel,
  onSaved,
}: {
  summit: SummitRecord | null;
  onCancel: () => void;
  onSaved: (summit: SummitRecord, created: boolean) => void;
}) {
  const isNew = summit === null;
  const [name, setName] = useState(summit?.name ?? "");
  const [slug, setSlug] = useState(summit?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(summit));
  const [pageId, setPageId] = useState(summit?.pageId ?? "");
  const [status, setStatus] = useState<SummitStatus>(
    summit?.status ?? "draft"
  );
  const [metadata, setMetadata] = useState<SummitMetadata>(() =>
    cloneMetadata(summit?.metadata ?? {})
  );
  const [metadataJson, setMetadataJson] = useState(() =>
    JSON.stringify(summit?.metadata ?? {}, null, 2)
  );
  const [jsonError, setJsonError] = useState("");
  const [jsonFocused, setJsonFocused] = useState(false);
  const [pageOptions, setPageOptions] = useState<SummitPageOption[]>([]);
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

    fetchSummitPageOptions()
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

  function updateMetadata(next: SummitMetadata) {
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
      applySlug(slugifySummitName(value), slug);
    }
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    applySlug(value.toLowerCase(), slug);
  }

  function handleRegenerateSlug() {
    setSlugTouched(false);
    applySlug(slugifySummitName(name), slug);
  }

  function handleJsonChange(value: string) {
    setMetadataJson(value);
    const parsed = parseMetadataJson(value);
    if (parsed) {
      setMetadata(parsed);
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
    setMetadataJson(JSON.stringify(parsed, null, 2));
  }

  function setMetadataField(path: MetadataPath, value: unknown) {
    updateMetadata(setPath(metadata, path, value));
  }

  function setKeywords(value: string) {
    const keywords = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    setMetadataField(["keywords"], keywords.length ? keywords : undefined);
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
      setError("Add a summit name before saving.");
      return;
    }
    if (!isValidSummitSlug(nextSlug)) {
      setError(
        "Add a URL slug using lowercase letters, numbers, and single hyphens."
      );
      return;
    }
    if (!pageId) {
      setError("Choose a builder page for this summit.");
      return;
    }
    if (jsonError) {
      setError("Fix the metadata JSON or apply it before saving.");
      return;
    }

    const finalMetadata = normalizeSummitMetadata(metadata);
    setSaving(true);

    try {
      const input = {
        name: nextName,
        slug: nextSlug,
        pageId,
        status,
        metadata: finalMetadata,
      };
      const saved = summit
        ? await updateSummit(summit.id, input)
        : await createSummit(input);
      onSaved(saved, isNew);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setSaving(false);
    }
  }

  const selectedPage = pageOptions.find((page) => page.id === pageId);
  const renderedPreviewHtml = useMemo(
    () =>
      buildSummitHtml(previewHtml, metadata, {
        name: name.trim() || "Summit",
        slug: slug.trim() || "summit",
      }),
    [previewHtml, metadata, name, slug]
  );
  const openGraphImages = metadata.openGraph?.images;
  const openGraphImage =
    Array.isArray(openGraphImages) && openGraphImages.length
      ? openGraphImages[0]
      : undefined;
  const openGraphUrl = firstImageUrl(openGraphImage);
  const twitterImage = metadata.twitter?.images?.[0] ?? "";

  return (
    <div className={styles.summitEditor}>
      <div className={styles.summitEditorTop}>
        <div className={styles.summitEditorHeading}>
          <button
            type="button"
            className={styles.summitEditorBack}
            onClick={onCancel}
            aria-label="Back to summits"
            title="Back to summits"
          >
            <ArrowRightIcon />
          </button>
          <div>
            <p className={styles.eyebrow}>
              {isNew ? "New summit" : "Edit summit"}
            </p>
            <h1 className={styles.summitEditorTitle}>
              {name || "Untitled summit"}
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
            {saving ? "Saving…" : isNew ? "Create summit" : "Save changes"}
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
                Every summit renders the HTML page selected here.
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
                  {pageOptions.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.name}
                      {page.status !== "enabled"
                        ? ` · ${page.status}`
                        : ""}
                    </option>
                  ))}
                </select>
                {selectedPage ? (
                  <span className={styles.summitFieldHint}>
                    Selected: {selectedPage.name}
                  </span>
                ) : pagesError ? (
                  <span className={styles.summitFieldError}>{pagesError}</span>
                ) : !pagesLoading && pageOptions.length === 0 ? (
                  <span className={styles.summitFieldHint}>
                    No builder pages yet.{" "}
                    <Link href="/b-administrator/template-builder">
                      Create one in the builder.
                    </Link>
                  </span>
                ) : null}
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>Summit name</span>
                <input
                  className={styles.summitInput}
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Web Summit Qatar 2027"
                  maxLength={160}
                  disabled={saving}
                />
              </label>

              <label className={styles.summitField}>
                <span className={styles.summitFieldLabel}>URL slug</span>
                <div className={styles.summitSlugRow}>
                  <span className={styles.summitSlugPrefix}>/summits/</span>
                  <input
                    className={`${styles.summitInput} ${styles.summitSlugInput}`}
                    value={slug}
                    onChange={(event) => handleSlugChange(event.target.value)}
                    placeholder="web-summit-qatar-2027"
                    maxLength={191}
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className={styles.summitInlineButton}
                    onClick={handleRegenerateSlug}
                    disabled={!name.trim() || saving}
                    title="Generate a slug from the summit name"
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
                    setStatus(event.target.value as SummitStatus)
                  }
                  disabled={saving}
                >
                  {SUMMIT_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {SUMMIT_STATUS_LABELS[item]}
                    </option>
                  ))}
                </select>
                <span className={styles.summitFieldHint}>
                  Only public summits are served on the public site.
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
                  placeholder="Web Summit Qatar 2027 — Doha, 31 Jan–3 Feb"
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
                  value={(metadata.keywords ?? []).join(", ")}
                  onChange={(event) => setKeywords(event.target.value)}
                  placeholder="Web Summit Qatar 2027, Doha tech conference"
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
                  placeholder={summitPath(slug || "summit-slug")}
                  disabled={saving}
                />
              </label>
            </div>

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
                    placeholder={summitPath(slug || "summit-slug")}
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
                {selectedPage?.name || "Select a builder page"}
              </h2>
            </div>
            {selectedPage ? (
              <Link
                href={`/b-administrator/template-builder?load=${encodeURIComponent(selectedPage.id)}`}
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
                  Pick any HTML page from the page builder and the sandboxed
                  preview will appear after selection.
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
            This preview includes the metadata above in the rendered HTML,
            matching the public summit route. Scripts and forms are blocked.
          </p>
        </aside>
      </div>
    </div>
  );
}

function nextPublicPath(slug: string): string {
  return summitPath(slug.trim() || "summit-slug");
}
