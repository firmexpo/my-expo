"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "../admin.module.css";
import { CalendarIcon, ImageIcon, SaveIcon, SettingsIcon } from "./AdminIcons";
import { useFilePicker } from "./FilePickerProvider";
import {
  fetchSiteSettings,
  updateSiteSettings,
} from "../lib/site-settings-api";
import {
  MAX_THUMBNAIL_SOURCE_LENGTH,
  validateThumbnailSource,
  type SiteSettingsSnapshot,
} from "@/lib/site-settings";

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function formatUpdated(value: string | null): string {
  if (!value) return "Not saved yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function GlobalSettingsManager() {
  const filePicker = useFilePicker();
  const [snapshot, setSnapshot] = useState<SiteSettingsSnapshot | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const settings = await fetchSiteSettings();
      setSnapshot(settings);
      setThumbnailUrl(settings.thumbnailUrl);
    } catch (caught) {
      setLoadError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const validation = useMemo(
    () => validateThumbnailSource(thumbnailUrl),
    [thumbnailUrl]
  );
  const previewSrc = validation.ok ? validation.value : "";
  const hasChanges =
    validation.ok &&
    validation.value !== (snapshot?.thumbnailUrl ?? "");

  async function handleSave() {
    if (saving) return;
    setNotice("");

    if (!validation.ok) {
      setActionError(validation.error);
      return;
    }

    setSaving(true);
    setActionError("");

    try {
      const updated = await updateSiteSettings({
        thumbnailUrl: validation.value,
      });
      setSnapshot(updated);
      setThumbnailUrl(updated.thumbnailUrl);
      setNotice("Global thumbnail saved.");
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Workspace settings</p>
          <h1 className={styles.pageTitle}>Global settings</h1>
          <p className={styles.pageLead}>
            Set the shared thumbnail used across summit cards and summit pages
            when a summit does not have its own image.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/b-administrator/summits"
            className={styles.buttonSecondary}
          >
            <CalendarIcon />
            Summits
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => void handleSave()}
            disabled={
              saving || loading || !ready || Boolean(loadError) || !validation.ok
            }
          >
            <SaveIcon />
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </header>

      <section
        className={styles.panel}
        aria-labelledby="global-thumbnail-title"
      >
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="global-thumbnail-title" className={styles.pbPanelTitle}>
              Global thumbnail
            </h2>
            <p className={styles.pbPanelCopy}>
              Paste an image URL, a <code>data:image/...;base64,...</code> URL,
              or raw base64 image data. This thumbnail becomes the fallback for
              published summit cards, summit page images, social metadata, and
              the admin preview.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {loading
              ? "Loading"
              : hasChanges
                ? "Unsaved changes"
                : "Up to date"}
          </span>
        </div>

        {!ready ? (
          <p className={styles.pbLoading} role="status">
            Loading global settings…
          </p>
        ) : loadError ? (
          <div
            className={`${styles.workspaceError} ${styles.pbError}`}
            role="alert"
          >
            <p>{loadError}</p>
            <button
              type="button"
              onClick={() => void loadSettings()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {actionError ? (
              <p className={styles.pbNoticeError} role="alert">
                {actionError}
              </p>
            ) : null}
            {notice ? (
              <p className={styles.pbNotice} role="status">
                {notice}
              </p>
            ) : null}

            <div className={styles.settingsBody}>
              <div className={styles.settingsGrid}>
                <div className={styles.summitField}>
                  <label
                    className={styles.summitFieldLabel}
                    htmlFor="global-thumbnail-source"
                  >
                    Thumbnail source
                    <small>
                      URL · data URL · base64 · max{" "}
                      {MAX_THUMBNAIL_SOURCE_LENGTH.toLocaleString("en-US")}
                    </small>
                  </label>
                  <textarea
                    id="global-thumbnail-source"
                    className={`${styles.summitTextarea} ${styles.settingsTextarea}`}
                    value={thumbnailUrl}
                    onChange={(event) => {
                      setThumbnailUrl(event.target.value);
                      if (actionError) setActionError("");
                    }}
                    placeholder="https://example.com/thumbnail.jpg or data:image/png;base64,iVBORw0KGgo..."
                    spellCheck={false}
                    disabled={saving}
                  />
                  <div className={styles.settingsLibraryRow}>
                    <button
                      type="button"
                      className={styles.buttonSecondary}
                      onClick={() =>
                        filePicker?.openPicker({
                          imagesOnly: true,
                          uploadFolder: "summits",
                          title: "Choose global thumbnail",
                          onPick: (file) => {
                            setThumbnailUrl(file.url);
                            if (actionError) setActionError("");
                          },
                        })
                      }
                      disabled={saving || !filePicker}
                    >
                      <ImageIcon />
                      Choose from library
                    </button>
                    <span>
                      Pick an uploaded image or press Ctrl+O to open the
                      library. URLs and base64 sources stay supported.
                    </span>
                  </div>
                  {!validation.ok && thumbnailUrl.trim() ? (
                    <span className={styles.summitFieldError} role="alert">
                      {validation.error}
                    </span>
                  ) : (
                    <span className={styles.summitFieldHint}>
                      Leave empty to remove the global thumbnail and fall back
                      to any legacy summit-specific image or the default.
                    </span>
                  )}
                </div>

                <aside
                  className={styles.settingsPreview}
                  aria-label="Global thumbnail preview"
                >
                  <div className={styles.settingsPreviewHead}>
                    <span className={styles.summitFieldLabel}>
                      Thumbnail preview
                    </span>
                    <SettingsIcon aria-hidden="true" />
                  </div>
                  {previewSrc ? (
                    <div className={styles.settingsPreviewFrame}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewSrc}
                        alt="Global thumbnail preview"
                      />
                    </div>
                  ) : (
                    <div className={styles.settingsPreviewEmpty}>
                      {thumbnailUrl.trim() && !validation.ok
                        ? "Fix the thumbnail source to preview it."
                        : "No global thumbnail set. Published summits use their own image or the default fallback."}
                    </div>
                  )}
                  <p className={styles.settingsMeta}>
                    {snapshot?.updatedAt
                      ? `Last saved ${formatUpdated(snapshot.updatedAt)}${
                          snapshot.updatedByName
                            ? ` by ${snapshot.updatedByName}`
                            : ""
                        }`
                      : "No global thumbnail saved yet."}
                  </p>
                </aside>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
