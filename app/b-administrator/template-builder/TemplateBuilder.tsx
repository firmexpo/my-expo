"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import styles from "./builder.module.css";
import HtmlPagePreview, {
  type HtmlPagePreviewHandle,
  type LiveElementPatch,
  type LiveElementSelection,
} from "./HtmlPagePreview";
import {
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  MonitorIcon,
  PhoneIcon,
  PlusIcon,
  SaveIcon,
  SparkIcon,
  TabletIcon,
  TrashIcon,
} from "../components/AdminIcons";
import {
  createPageBuilderPage,
  deletePageBuilderPage,
  fetchPageBuilderPage,
  fetchPageBuilderPages,
  updatePageBuilderPage,
  type PageBuilderPagination,
} from "../lib/page-builder-api";
import {
  DEFAULT_TEMPLATE,
  SAMPLE_HTML_PAGE,
  cloneTemplate,
  createBlankTemplate,
  htmlFileName,
  htmlLineCount,
  type PageBuilderRecord,
  type TemplateDocument,
} from "../lib/templates";

const LIBRARY_PAGE_SIZE = 6;

const HTML_PLACEHOLDER = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>My page</title>
    <style>
      body { font-family: sans-serif; }
    </style>
  </head>
  <body>
    <h1>Paste your HTML here</h1>
  </body>
</html>`;

type Device = "desktop" | "tablet" | "mobile";

const deviceOptions = [
  { id: "desktop" as const, label: "Desktop", width: 1120, icon: MonitorIcon },
  { id: "tablet" as const, label: "Tablet", width: 768, icon: TabletIcon },
  { id: "mobile" as const, label: "Mobile", width: 390, icon: PhoneIcon },
];

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function liveSelectionLabel(selection: LiveElementSelection): string {
  if (selection.kind === "link") return `Link · <${selection.tag}>`;
  if (selection.kind === "image") return `Image · <${selection.tag}>`;
  return `Text · <${selection.tag}>`;
}

function downloadText(content: string, fileName: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function TemplateBuilder() {
  const [template, setTemplate] = useState<TemplateDocument>(() =>
    cloneTemplate(DEFAULT_TEMPLATE)
  );
  const [saved, setSaved] = useState<PageBuilderRecord[]>([]);
  const [savedPagination, setSavedPagination] =
    useState<PageBuilderPagination | null>(null);
  const [listPage, setListPage] = useState(1);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryReady, setLibraryReady] = useState(false);
  const [libraryError, setLibraryError] = useState("");
  const [activeRecord, setActiveRecord] = useState<PageBuilderRecord | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [liveEdit, setLiveEdit] = useState(false);
  const [liveSelection, setLiveSelection] =
    useState<LiveElementSelection | null>(null);
  const previewRef = useRef<HtmlPagePreviewHandle>(null);

  const refreshLibrary = useCallback(async (requestedPage: number) => {
    setLibraryLoading(true);
    setLibraryError("");

    try {
      let result = await fetchPageBuilderPages({
        page: requestedPage,
        pageSize: LIBRARY_PAGE_SIZE,
      });
      const lastPage = Math.max(1, result.pagination.totalPages);

      if (requestedPage > lastPage) {
        result = await fetchPageBuilderPages({
          page: lastPage,
          pageSize: LIBRARY_PAGE_SIZE,
        });
      }

      setSaved(result.items);
      setSavedPagination(result.pagination);
      setListPage(
        result.pagination.totalPages === 0 ? 1 : result.pagination.page
      );
    } catch (error) {
      setLibraryError(messageFromError(error));
    } finally {
      setLibraryLoading(false);
      setLibraryReady(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialise() {
      const params = new URLSearchParams(window.location.search);
      const loadId = params.get("load");
      const startNew = params.get("new") === "1";

      if (loadId || startNew) {
        window.history.replaceState({}, "", window.location.pathname);
      }

      if (loadId) {
        try {
          const loadedPage = await fetchPageBuilderPage(loadId);
          if (cancelled) return;
          setTemplate(cloneTemplate(loadedPage));
          setActiveRecord({ ...loadedPage });
          setDirty(false);
          setLiveEdit(false);
          setLiveSelection(null);
          setToast(`Loaded ${loadedPage.name}.`);
        } catch (error) {
          if (!cancelled) setToast(messageFromError(error));
        }
      } else if (startNew) {
        const blank = createBlankTemplate();
        setTemplate(blank);
        setActiveRecord(null);
        setDirty(true);
        setLiveEdit(false);
        setLiveSelection(null);
        setToast("New HTML page ready.");
      }

      if (!cancelled) {
        setHydrated(true);
        await refreshLibrary(1);
      }
    }

    void initialise();
    return () => {
      cancelled = true;
    };
  }, [refreshLibrary]);

  useEffect(() => {
    if (!dirty) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!previewOpen) return;

    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
    };
  }, [previewOpen]);

  const handleLiveHtmlChange = useCallback((html: string) => {
    setTemplate((previous) => ({
      ...previous,
      html,
      updatedAt: new Date().toISOString(),
    }));
    setDirty(true);
  }, []);

  function touch(next: TemplateDocument): TemplateDocument {
    return { ...next, updatedAt: new Date().toISOString() };
  }

  function updateMeta(patch: Partial<TemplateDocument>) {
    setTemplate((previous) => touch({ ...previous, ...patch }));
    setDirty(true);
  }

  function syncPreviewHtml(): string {
    const next = previewRef.current?.flushEdits() ?? template.html;
    if (next !== template.html) updateMeta({ html: next });
    return next;
  }

  function handleHtmlKeyDown(
    event: ReactKeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key !== "Tab") return;
    event.preventDefault();

    const textarea = event.currentTarget;
    const value = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    updateMeta({
      html: `${value.slice(0, start)}  ${value.slice(end)}`,
    });
    requestAnimationFrame(() => {
      textarea.selectionStart = start + 2;
      textarea.selectionEnd = start + 2;
    });
  }

  function handleLoadSample() {
    if (
      template.html.trim() &&
      template.html !== SAMPLE_HTML_PAGE &&
      !window.confirm("Replace the current HTML with the sample page?")
    ) {
      return;
    }

    previewRef.current?.clearSelection();
    setLiveSelection(null);
    setLiveEdit(false);
    updateMeta({ html: SAMPLE_HTML_PAGE });
    setToast("Sample HTML loaded.");
  }

  function handleNew() {
    if (dirty && !window.confirm("Start a new page and discard unsaved changes?")) {
      return;
    }

    previewRef.current?.clearSelection();
    setLiveSelection(null);
    setLiveEdit(false);
    setTemplate(createBlankTemplate());
    setActiveRecord(null);
    setDirty(true);
    setToast("New HTML page ready.");
  }

  async function handleSave() {
    if (saving) return;

    const html = previewRef.current?.flushEdits() ?? template.html;
    const next = touch({
      ...template,
      name: template.name.trim(),
      html,
    });

    if (!next.name) {
      setToast("Add a page name before saving.");
      return;
    }
    if (!next.html.trim()) {
      setToast("Paste HTML before saving.");
      return;
    }
    setTemplate(next);
    setSaving(true);

    try {
      const currentRecord = activeRecord;
      const isUpdate = currentRecord !== null;
      const savedPage = isUpdate
        ? await updatePageBuilderPage(currentRecord.id, next)
        : await createPageBuilderPage(next);
      const savedTemplate = cloneTemplate(savedPage);

      setTemplate(savedTemplate);
      setActiveRecord({ ...savedPage });
      setDirty(false);

      const targetPage = isUpdate ? listPage : 1;
      if (!isUpdate) setListPage(1);
      await refreshLibrary(targetPage);
      setToast(
        isUpdate ? "Page updated in database." : "Page saved to database."
      );
    } catch (error) {
      setToast(messageFromError(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleLoad(id: string) {
    if (dirty && !window.confirm("Load this page and discard unsaved changes?")) {
      return;
    }

    try {
      const loadedPage = await fetchPageBuilderPage(id);
      previewRef.current?.clearSelection();
      setLiveSelection(null);
      setLiveEdit(false);
      setTemplate(cloneTemplate(loadedPage));
      setActiveRecord({ ...loadedPage });
      setDirty(false);
      setToast(`Loaded ${loadedPage.name}.`);
    } catch (error) {
      setToast(messageFromError(error));
    }
  }

  async function handleDeleteSaved(id: string, name: string) {
    if (!window.confirm(`Delete the saved page “${name}”?`)) return;

    try {
      await deletePageBuilderPage(id);
      if (activeRecord?.id === id) {
        setActiveRecord(null);
        setDirty(true);
      }
      await refreshLibrary(listPage);
      setToast("Saved page deleted.");
    } catch (error) {
      setToast(messageFromError(error));
    }
  }

  function handleToggleLiveEdit() {
    if (!template.html.trim()) return;

    if (liveEdit) {
      syncPreviewHtml();
      previewRef.current?.clearSelection();
      setLiveEdit(false);
      setLiveSelection(null);
      return;
    }

    setLiveSelection(null);
    setLiveEdit(true);
  }

  function handleLivePatch(patch: LiveElementPatch) {
    previewRef.current?.updateSelected(patch);
  }

  function handleClearSelection() {
    previewRef.current?.clearSelection();
    setLiveSelection(null);
  }

  function handleLiveFieldKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    handleClearSelection();
  }

  async function handleCopyHtml() {
    const html = syncPreviewHtml();
    if (!html.trim()) return;

    try {
      await navigator.clipboard.writeText(html);
      setToast("HTML copied.");
    } catch {
      setToast("Copy failed. Select the HTML and copy it manually.");
    }
  }

  function handleDownloadHtml() {
    const html = syncPreviewHtml();
    if (!html.trim()) {
      setToast("Paste HTML before downloading.");
      return;
    }

    const fileName = htmlFileName(template.name);
    downloadText(html, fileName, "text/html;charset=utf-8");
    setToast(`${fileName} downloaded.`);
  }

  function openFullPreview() {
    syncPreviewHtml();
    setPreviewOpen(true);
  }

  const deviceWidth =
    deviceOptions.find((item) => item.id === device)?.width ?? 1120;
  const hasHtml = Boolean(template.html.trim());
  const htmlLines = htmlLineCount(template.html);
  const isSaved =
    activeRecord?.id === template.id &&
    activeRecord.updatedAt === template.updatedAt;
  const statusText = !hydrated
    ? "Loading workspace"
    : saving
      ? "Saving page"
      : dirty
        ? "Unsaved changes"
        : isSaved
          ? "Saved in database"
          : "Starter template";

  const deviceControls = (
    <div className={styles.deviceGroup} aria-label="Preview width">
      {deviceOptions.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            type="button"
            className={`${styles.deviceButton} ${device === item.id ? styles.deviceButtonActive : ""}`}
            onClick={() => setDevice(item.id)}
            aria-label={`${item.label} preview`}
            aria-pressed={device === item.id}
            title={item.label}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={styles.builderPage}>
      <header className={styles.topBar}>
        <div className={styles.topLeft}>
          <Link
            href="/b-administrator"
            className={styles.backLink}
            aria-label="Back to overview"
          >
            <ArrowRightIcon />
          </Link>
          <div className={styles.titleBlock}>
            <span className={styles.breadcrumb}>
              B-Administrator / Page builder
            </span>
            <h1 className={styles.templateTitle}>
              {template.name || "Untitled HTML page"}
            </h1>
          </div>
        </div>

        <div className={styles.topActions}>
          <span
            className={`${styles.status} ${dirty ? styles.statusDirty : ""}`}
          >
            <span aria-hidden="true" />
            {statusText}
          </span>
          <button
            type="button"
            className={styles.builderSecondary}
            onClick={openFullPreview}
          >
            <EyeIcon />
            Preview
          </button>
          <button
            type="button"
            className={styles.builderPrimary}
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <SaveIcon />
            {saving ? "Saving…" : "Save page"}
          </button>
        </div>
      </header>

      <div className={`${styles.workspace} ${styles.workspaceHtml}`}>
        <aside className={styles.library} aria-label="HTML page settings">
          <div className={styles.htmlSide}>
            <div className={styles.libraryHeader}>
              <h2 className={styles.libraryHeading}>HTML page</h2>
              <span className={styles.libraryCount}>
                {hasHtml ? "Live" : "Empty"}
              </span>
            </div>
            <div className={styles.htmlSideFields}>
              <TextField
                label="Template name"
                value={template.name}
                onChange={(value) => updateMeta({ name: value })}
                placeholder="Landing page"
              />
            </div>
            <button
              type="button"
              className={styles.wideButton}
              onClick={handleLoadSample}
            >
              <SparkIcon />
              Load sample HTML
            </button>
            <p className={styles.sectionHint}>
              Scripts stay off in the sandboxed preview. Toggle Edit in preview
              to change text, links, and images in place, or refine the HTML
              source directly.
            </p>
          </div>

          <hr className={styles.libraryDivider} />

          <div className={styles.libraryHeader}>
            <h2 className={styles.libraryHeading}>Saved pages</h2>
            <span className={styles.libraryCount}>
              {savedPagination?.total ?? saved.length}
            </span>
          </div>

          {libraryError ? (
            <>
              <p className={styles.savedEmpty} role="alert">
                {libraryError}
              </p>
              <button
                type="button"
                className={styles.libraryPagerButton}
                onClick={() => void refreshLibrary(listPage)}
              >
                Try again
              </button>
            </>
          ) : saved.length ? (
            <div className={styles.savedTemplates}>
              {saved.map((item) => {
                const lines = htmlLineCount(item.html);

                return (
                  <div key={item.id} className={styles.savedTemplateRow}>
                    <button
                      type="button"
                      className={styles.savedTemplateInfo}
                      onClick={() => void handleLoad(item.id)}
                      title={`Load ${item.name}`}
                    >
                      <strong>{item.name}</strong>
                      <small>
                        {lines > 0 ? `${lines} lines` : "Empty HTML"}
                      </small>
                    </button>
                    <div className={styles.savedActions}>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteSaved(item.id, item.name)
                        }
                        aria-label={`Delete ${item.name}`}
                        title="Delete saved page"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className={styles.savedEmpty}>
              {!libraryReady || libraryLoading
                ? "Reading saved pages…"
                : "No saved pages yet. Save this one to start the library."}
            </p>
          )}

          {savedPagination && savedPagination.totalPages > 1 ? (
            <div className={styles.libraryPagination}>
              <button
                type="button"
                className={styles.libraryPagerButton}
                onClick={() => void refreshLibrary(listPage - 1)}
                disabled={libraryLoading || !savedPagination.hasPreviousPage}
              >
                Previous
              </button>
              <span>
                Page {savedPagination.page} of {savedPagination.totalPages}
              </span>
              <button
                type="button"
                className={styles.libraryPagerButton}
                onClick={() => void refreshLibrary(listPage + 1)}
                disabled={libraryLoading || !savedPagination.hasNextPage}
              >
                Next
              </button>
            </div>
          ) : savedPagination && savedPagination.total > 0 ? (
            <p className={styles.libraryPagerInfo}>
              Page 1 of 1 · {savedPagination.total} saved
            </p>
          ) : null}

          <button
            type="button"
            className={styles.newTemplateButton}
            onClick={handleNew}
          >
            <PlusIcon />
            New HTML page
          </button>
        </aside>

        <section
          className={`${styles.stage} ${styles.htmlStage}`}
          aria-label="HTML page builder"
        >
          <div className={styles.stageBar}>
            <div className={styles.stageBarLeft}>
              <span className={styles.htmlLiveBadge}>
                <span aria-hidden="true" />
                Live split view
              </span>
              {deviceControls}
            </div>
            <div className={styles.stageBarRight}>
              <span className={styles.stageMeta}>
                {hasHtml
                  ? `${htmlLines} lines · HTML page`
                  : "HTML editor · empty page"}
              </span>
            </div>
          </div>

          <div className={styles.htmlWorkspace}>
            <div className={styles.htmlEditorPane}>
              <div className={styles.htmlPaneHeader}>
                <div>
                  <span className={styles.htmlPaneKicker}>HTML source</span>
                  <strong className={styles.htmlPaneTitle}>
                    {hasHtml ? "Pasted page" : "Paste your markup"}
                  </strong>
                </div>
                <div className={styles.htmlPaneActions}>
                  <button
                    type="button"
                    className={styles.htmlPaneButton}
                    onClick={handleLoadSample}
                  >
                    <SparkIcon />
                    Sample
                  </button>
                  <button
                    type="button"
                    className={styles.htmlPaneButton}
                    onClick={() => void handleCopyHtml()}
                    disabled={!hasHtml}
                  >
                    <CopyIcon />
                    Copy
                  </button>
                  <button
                    type="button"
                    className={styles.htmlPaneButton}
                    onClick={handleDownloadHtml}
                    disabled={!hasHtml}
                  >
                    <DownloadIcon />
                    Download
                  </button>
                </div>
              </div>

              <textarea
                className={styles.htmlEditor}
                value={template.html}
                onChange={(event) => updateMeta({ html: event.target.value })}
                onKeyDown={handleHtmlKeyDown}
                placeholder={HTML_PLACEHOLDER}
                aria-label="HTML source code"
                spellCheck={false}
                wrap="off"
              />

              <div className={styles.htmlEditorFoot}>
                <span>
                  {hasHtml
                    ? `${htmlLines} lines · ${template.html.length} characters`
                    : "Waiting for HTML"}
                </span>
                <span>Scripts stay off in preview</span>
              </div>
            </div>

            <div className={styles.htmlPreviewPane}>
              <div className={styles.htmlPaneHeader}>
                <div>
                  <span className={styles.htmlPaneKicker}>Live preview</span>
                  <strong className={styles.htmlPaneTitle}>
                    {template.name || "Untitled HTML page"}
                  </strong>
                </div>
                <div className={styles.htmlPaneActions}>
                  <span className={styles.htmlBadge}>Sandboxed</span>
                  <button
                    type="button"
                    className={`${styles.liveEditToggle} ${liveEdit ? styles.liveEditToggleActive : ""}`}
                    onClick={handleToggleLiveEdit}
                    disabled={!hasHtml}
                    aria-pressed={liveEdit}
                    title={
                      liveEdit
                        ? "Stop editing in preview"
                        : hasHtml
                          ? "Edit text, links, and images in the preview"
                          : "Paste HTML to enable live editing"
                    }
                  >
                    {liveEdit ? <CheckIcon /> : <SparkIcon />}
                    {liveEdit ? "Done editing" : "Edit in preview"}
                  </button>
                </div>
              </div>

              {liveEdit ? (
                <div className={styles.liveEditBar}>
                  {liveSelection ? (
                    <>
                      <span className={styles.liveEditTag}>
                        {liveSelectionLabel(liveSelection)}
                      </span>
                      {liveSelection.kind === "link" ? (
                        <label className={styles.liveEditField}>
                          <span>Link URL</span>
                          <input
                            value={liveSelection.href ?? ""}
                            onChange={(event) =>
                              handleLivePatch({ href: event.target.value })
                            }
                            onKeyDown={handleLiveFieldKeyDown}
                            placeholder="https://example.com"
                          />
                        </label>
                      ) : null}
                      {liveSelection.kind === "image" ? (
                        <>
                          <label className={styles.liveEditField}>
                            <span>Image URL</span>
                            <input
                              value={liveSelection.src ?? ""}
                              onChange={(event) =>
                                handleLivePatch({ src: event.target.value })
                              }
                              onKeyDown={handleLiveFieldKeyDown}
                              placeholder="/images/example.jpg"
                            />
                          </label>
                          <label className={styles.liveEditField}>
                            <span>Alt text</span>
                            <input
                              value={liveSelection.alt ?? ""}
                              onChange={(event) =>
                                handleLivePatch({ alt: event.target.value })
                              }
                              onKeyDown={handleLiveFieldKeyDown}
                              placeholder="Describe the image"
                            />
                          </label>
                        </>
                      ) : null}
                      {liveSelection.kind === "text" ? (
                        <span className={styles.liveEditHint}>
                          Type directly in the preview; changes sync to the
                          HTML source.
                        </span>
                      ) : null}
                      <button
                        type="button"
                        className={styles.liveEditClear}
                        onClick={handleClearSelection}
                        title="Deselect element"
                      >
                        Deselect
                      </button>
                    </>
                  ) : (
                    <span className={styles.liveEditHint}>
                      <strong>Editing in preview.</strong> Click text, a link,
                      or an image to edit it. Press Esc to deselect.
                    </span>
                  )}
                </div>
              ) : null}

              <div className={styles.htmlPreviewScroll}>
                <div
                  className={styles.canvasViewport}
                  style={{ maxWidth: deviceWidth }}
                >
                  <HtmlPagePreview
                    ref={previewRef}
                    html={template.html}
                    title={`${template.name || "Untitled HTML page"} preview`}
                    liveEdit={liveEdit}
                    onHtmlChange={handleLiveHtmlChange}
                    onSelectionChange={setLiveSelection}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {previewOpen ? (
        <div
          className={styles.previewOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={`${template.name || "Untitled HTML page"} preview`}
        >
          <div className={styles.previewBar}>
            <div className={styles.previewBarTitle}>
              {template.name || "Untitled HTML page"}
              <span>Preview</span>
            </div>
            <div className={styles.previewBarActions}>
              <button
                type="button"
                className={styles.previewClose}
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                title="Close preview"
              >
                <CloseIcon />
              </button>
            </div>
          </div>
          <div className={styles.previewBody}>
            <div
              className={`${styles.previewFrame} ${styles.htmlPreviewFrame}`}
              style={{ maxWidth: deviceWidth }}
            >
              <HtmlPagePreview
                html={template.html}
                title={`${template.name || "Untitled HTML page"} preview`}
              />
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className={styles.toast} role="status" aria-live="polite">
          <CheckIcon />
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {rows ? (
        <textarea
          className={styles.textarea}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <input
          className={styles.input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}
