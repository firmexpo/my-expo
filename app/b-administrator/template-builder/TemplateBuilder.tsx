"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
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
  TableIcon,
  TabletIcon,
  TrashIcon,
} from "../components/AdminIcons";
import {
  createPageBuilderPage,
  deletePageBuilderPage,
  fetchPageBuilderPage,
  fetchPageBuilderPages,
  updatePageBuilderPage,
  updatePageBuilderPageStatus,
  type PageBuilderPagination,
} from "../lib/page-builder-api";
import {
  PAGE_BUILDER_CATEGORIES,
  normalizePageBuilderCategory,
} from "@/lib/page-builder-categories";
import {
  DEFAULT_TEMPLATE,
  SAMPLE_HTML_PAGE,
  cloneTemplate,
  createBlankTemplate,
  htmlFileName,
  htmlLineCount,
  type PageBuilderRecord,
  type PageStatus,
  type TemplateDocument,
} from "../lib/templates";

const LIBRARY_PAGE_SIZE = 6;

const PAGE_STATUS_LABELS: Record<PageStatus, string> = {
  draft: "Draft",
  disabled: "Disabled",
  enabled: "Enabled",
};

function statusPillClass(status: PageStatus | null): string {
  if (status === "enabled") return styles.pageStatusEnabled;
  if (status === "disabled") return styles.pageStatusDisabled;
  return styles.pageStatusDraft;
}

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
  { id: "desktop" as const, label: "Desktop", width: 1440, icon: MonitorIcon },
  { id: "tablet" as const, label: "Tablet", width: 768, icon: TabletIcon },
  { id: "mobile" as const, label: "Mobile", width: 390, icon: PhoneIcon },
];

type TextMatch = {
  start: number;
  end: number;
};

type ResizeTarget = "sidebar" | "editor";

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findTextMatches(
  source: string,
  query: string,
  matchCase: boolean
): TextMatch[] {
  if (!query) return [];

  const regex = new RegExp(escapeRegExp(query), matchCase ? "g" : "gi");
  const matches: TextMatch[] = [];
  let found = regex.exec(source);

  while (found) {
    matches.push({ start: found.index, end: found.index + found[0].length });
    found = regex.exec(source);
  }

  return matches;
}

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
  const [statusSaving, setStatusSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [liveEdit, setLiveEdit] = useState(false);
  const [liveSelection, setLiveSelection] =
    useState<LiveElementSelection | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(272);
  const [editorRatio, setEditorRatio] = useState(0.48);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [matchIndex, setMatchIndex] = useState(0);
  const previewRef = useRef<HtmlPagePreviewHandle>(null);
  const htmlEditorRef = useRef<HTMLTextAreaElement>(null);
  const findInputRef = useRef<HTMLInputElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      resizeCleanupRef.current?.();
      resizeCleanupRef.current = null;
    };
  }, []);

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

      if (cancelled) return;

      if (loadId || startNew) {
        window.history.replaceState({}, "", window.location.pathname);
      }

      setHydrated(true);
      await refreshLibrary(1);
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
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      openFindReplace();
      return;
    }

    if (event.key === "Escape" && findOpen) {
      event.preventDefault();
      closeFindReplace();
      return;
    }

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
    resetFindState();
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
    resetFindState();
    setTemplate(createBlankTemplate());
    setActiveRecord(null);
    setDirty(true);
    setToast("New HTML page ready.");
  }

  async function handleSave() {
    if (saving || statusSaving) return;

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

  async function handleStatusChange(nextStatus: PageStatus) {
    const currentRecord = activeRecord;
    if (
      !currentRecord ||
      currentRecord.status === nextStatus ||
      statusSaving ||
      saving
    ) {
      return;
    }

    setStatusSaving(true);

    try {
      const updated = await updatePageBuilderPageStatus(
        currentRecord.id,
        nextStatus
      );

      setActiveRecord((current) =>
        current && current.id === updated.id
          ? {
              ...current,
              status: updated.status,
              updatedAt: updated.updatedAt,
              linkedSummitCount:
                updated.linkedSummitCount ?? current.linkedSummitCount,
              linkedLaunchCount:
                updated.linkedLaunchCount ?? current.linkedLaunchCount,
              linkedBusinessEventCount:
                updated.linkedBusinessEventCount ??
                current.linkedBusinessEventCount,
            }
          : current
      );
      setTemplate((current) =>
        dirty || current.id !== updated.id
          ? current
          : { ...current, updatedAt: updated.updatedAt }
      );
      setSaved((current) =>
        current.map((item) =>
          item.id === updated.id
            ? {
                ...item,
                status: updated.status,
                updatedAt: updated.updatedAt,
                linkedSummitCount:
                  updated.linkedSummitCount ?? item.linkedSummitCount,
                linkedLaunchCount:
                  updated.linkedLaunchCount ?? item.linkedLaunchCount,
                linkedBusinessEventCount:
                  updated.linkedBusinessEventCount ??
                  item.linkedBusinessEventCount,
              }
            : item
        )
      );
      setToast(
        updated.status === "enabled"
          ? "Page enabled."
          : updated.status === "disabled"
            ? "Page disabled."
            : "Page set to draft."
      );
    } catch (error) {
      setToast(messageFromError(error));
    } finally {
      setStatusSaving(false);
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
      resetFindState();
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

  const htmlMatches = useMemo(
    () => findTextMatches(template.html, findQuery, matchCase),
    [template.html, findQuery, matchCase]
  );
  const activeMatchIndex = htmlMatches.length
    ? ((matchIndex % htmlMatches.length) + htmlMatches.length) % htmlMatches.length
    : 0;
  const findCountLabel = !findQuery
    ? ""
    : htmlMatches.length
      ? `${activeMatchIndex + 1} of ${htmlMatches.length}`
      : "No matches";

  function resetFindState() {
    setFindOpen(false);
    setFindQuery("");
    setReplaceQuery("");
    setMatchIndex(0);
  }

  function openFindReplace() {
    const textarea = htmlEditorRef.current;
    if (textarea) {
      const selected = template.html.slice(
        textarea.selectionStart,
        textarea.selectionEnd
      );
      if (selected && !selected.includes("\n") && selected.length <= 120) {
        setFindQuery(selected);
        setMatchIndex(0);
      }
    }

    setFindOpen(true);
    requestAnimationFrame(() => {
      findInputRef.current?.focus();
      findInputRef.current?.select();
    });
  }

  function closeFindReplace() {
    setFindOpen(false);
    requestAnimationFrame(() => htmlEditorRef.current?.focus());
  }

  function applyMatchSelection(match: TextMatch, source: string) {
    const textarea = htmlEditorRef.current;
    if (!textarea) return;

    textarea.focus();
    textarea.setSelectionRange(match.start, match.end);

    const before = source.slice(0, match.start);
    const lineIndex = before.split("\n").length - 1;
    const lineHeight =
      Number.parseFloat(window.getComputedStyle(textarea).lineHeight) || 19;
    const targetTop = lineIndex * lineHeight;
    if (
      targetTop < textarea.scrollTop ||
      targetTop > textarea.scrollTop + textarea.clientHeight - lineHeight
    ) {
      textarea.scrollTop = Math.max(0, targetTop - textarea.clientHeight / 3);
    }
  }

  function selectHtmlMatch(
    index: number,
    source: string,
    matches: TextMatch[]
  ) {
    if (!matches.length) return;
    const normalized =
      ((index % matches.length) + matches.length) % matches.length;
    const match = matches[normalized];
    if (!match) return;

    setMatchIndex(normalized);
    applyMatchSelection(match, source);
  }

  function findStep(direction: number) {
    if (!htmlMatches.length) return;
    selectHtmlMatch(activeMatchIndex + direction, template.html, htmlMatches);
  }

  function handleFindInputKeyDown(
    event: ReactKeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeFindReplace();
      return;
    }
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "f"
    ) {
      event.preventDefault();
      event.currentTarget.select();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      findStep(event.shiftKey ? -1 : 1);
    }
  }

  function handleReplaceInputKeyDown(
    event: ReactKeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeFindReplace();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      handleReplaceCurrent();
    }
  }

  function handleReplaceCurrent() {
    if (!htmlMatches.length || !findQuery) return;

    const current = htmlMatches[activeMatchIndex];
    const nextHtml = `${template.html.slice(0, current.start)}${replaceQuery}${template.html.slice(current.end)}`;
    if (nextHtml === template.html) {
      findStep(1);
      return;
    }

    const nextMatches = findTextMatches(nextHtml, findQuery, matchCase);
    let nextIndex = 0;
    if (nextMatches.length) {
      const searchFrom = current.start + replaceQuery.length;
      const foundIndex = nextMatches.findIndex(
        (match) => match.start >= searchFrom
      );
      nextIndex = foundIndex >= 0 ? foundIndex : 0;
    }

    updateMeta({ html: nextHtml });
    setMatchIndex(nextIndex);
    requestAnimationFrame(() => {
      const textarea = htmlEditorRef.current;
      if (!textarea || textarea.value !== nextHtml) return;
      if (nextMatches.length) {
        applyMatchSelection(nextMatches[nextIndex], nextHtml);
      } else {
        textarea.focus();
      }
    });
  }

  function handleReplaceAll() {
    if (!htmlMatches.length || !findQuery) return;

    const regex = new RegExp(
      escapeRegExp(findQuery),
      matchCase ? "g" : "gi"
    );
    const replacement = replaceQuery;
    const nextHtml = template.html.replace(regex, () => replacement);
    if (nextHtml === template.html) {
      setToast("No matches changed.");
      return;
    }

    const count = htmlMatches.length;
    updateMeta({ html: nextHtml });
    setMatchIndex(0);
    setToast(`${count} ${count === 1 ? "match" : "matches"} replaced.`);
    requestAnimationFrame(() => htmlEditorRef.current?.focus());
  }

  function clampEditorRatio(ratio: number, containerWidth: number): number {
    if (containerWidth <= 0) return clampNumber(ratio, 0.24, 0.76);
    const minRatio = Math.min(0.46, 240 / containerWidth);
    const maxRatio = Math.max(0.54, 1 - 260 / containerWidth);
    return clampNumber(ratio, minRatio, maxRatio);
  }

  function beginResize(
    target: ResizeTarget,
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    resizeCleanupRef.current?.();

    const handle = event.currentTarget;
    const startX = event.clientX;
    const startSidebarWidth = sidebarWidth;
    const parentRect =
      target === "editor"
        ? handle.parentElement?.getBoundingClientRect() ?? null
        : null;
    const previousCursor = document.body.style.cursor;
    const previousUserSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    handle.classList.add(styles.paneResizerActive);

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== event.pointerId) return;

      if (target === "sidebar") {
        const maxSidebar = Math.max(
          220,
          Math.min(520, window.innerWidth - 380)
        );
        setSidebarWidth(
          clampNumber(
            startSidebarWidth + moveEvent.clientX - startX,
            200,
            maxSidebar
          )
        );
        return;
      }

      if (!parentRect || parentRect.width <= 0) return;
      const nextRatio =
        (moveEvent.clientX - parentRect.left - 4) / parentRect.width;
      setEditorRatio(clampEditorRatio(nextRatio, parentRect.width));
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousUserSelect;
      handle.classList.remove(styles.paneResizerActive);
      if (resizeCleanupRef.current === cleanup) {
        resizeCleanupRef.current = null;
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
    resizeCleanupRef.current = cleanup;
  }

  function handleResizeKeyDown(
    target: ResizeTarget,
    event: ReactKeyboardEvent<HTMLDivElement>
  ) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;

    if (target === "sidebar") {
      const steps = event.shiftKey ? 40 : 16;
      const maxSidebar = Math.max(
        220,
        Math.min(520, window.innerWidth - 380)
      );
      setSidebarWidth((width) =>
        clampNumber(width + direction * steps, 200, maxSidebar)
      );
      return;
    }

    const containerWidth =
      event.currentTarget.parentElement?.getBoundingClientRect().width ?? 0;
    const amount = event.shiftKey ? 0.06 : 0.025;
    setEditorRatio((ratio) =>
      clampEditorRatio(ratio + direction * amount, containerWidth)
    );
  }

  function resetPaneSize(target: ResizeTarget) {
    if (target === "sidebar") setSidebarWidth(272);
    else setEditorRatio(0.48);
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
  const linkedSummits = activeRecord?.linkedSummitCount ?? 0;
  const linkedLaunches = activeRecord?.linkedLaunchCount ?? 0;
  const linkedBusinessEvents =
    activeRecord?.linkedBusinessEventCount ?? 0;
  const activePageMustStayEnabled =
    linkedSummits > 0 || linkedLaunches > 0 || linkedBusinessEvents > 0;
  const activeLinkedSummary = [
    linkedSummits > 0
      ? `${linkedSummits} summit${linkedSummits === 1 ? "" : "s"}`
      : "",
    linkedLaunches > 0
      ? `${linkedLaunches} launch${linkedLaunches === 1 ? "" : "es"}`
      : "",
    linkedBusinessEvents > 0
      ? `${linkedBusinessEvents} business event${linkedBusinessEvents === 1 ? "" : "s"}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");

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
            disabled={saving || statusSaving}
          >
            <SaveIcon />
            {saving ? "Saving…" : "Save page"}
          </button>
        </div>
      </header>

      <div
        className={`${styles.workspace} ${styles.workspaceHtml}`}
        style={{ "--html-sidebar-width": `${sidebarWidth}px` } as CSSProperties}
      >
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
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Page category</span>
                <select
                  className={styles.input}
                  value={template.category}
                  onChange={(event) =>
                    updateMeta({
                      category: normalizePageBuilderCategory(event.target.value),
                    })
                  }
                >
                  {PAGE_BUILDER_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={styles.pageStatusPanel} aria-label="Page status">
              <div className={styles.pageStatusHead}>
                <span className={styles.fieldLabel}>Page status</span>
                <span
                  className={`${styles.pageStatusPill} ${statusPillClass(activeRecord?.status ?? null)}`}
                >
                  {statusSaving
                    ? "Updating…"
                    : activeRecord
                      ? PAGE_STATUS_LABELS[activeRecord.status]
                      : "Not saved"}
                </span>
              </div>
              {activeRecord ? (
                <>
                  <div className={styles.pageStatusActions}>
                    <button
                      type="button"
                      className={`${styles.pageStatusAction} ${activeRecord.status === "disabled" ? styles.pageStatusActionCurrent : ""}`}
                      onClick={() => void handleStatusChange("disabled")}
                      disabled={
                        statusSaving ||
                        saving ||
                        activeRecord.status === "disabled" ||
                        activePageMustStayEnabled
                      }
                      aria-label="Disable current page"
                      title={
                        activePageMustStayEnabled
                          ? "Linked pages must stay enabled. Reassign or delete the linked item first."
                          : "Disable page"
                      }
                    >
                      Disable
                    </button>
                    <button
                      type="button"
                      className={`${styles.pageStatusAction} ${activeRecord.status === "enabled" ? styles.pageStatusActionCurrent : ""}`}
                      onClick={() => void handleStatusChange("enabled")}
                      disabled={
                        statusSaving ||
                        saving ||
                        activeRecord.status === "enabled"
                      }
                      aria-label="Enable current page"
                      title="Enable page"
                    >
                      Enable
                    </button>
                  </div>
                  <p className={styles.pageStatusHint}>
                    {activePageMustStayEnabled
                      ? `Linked to ${activeLinkedSummary}. Reassign or delete it before disabling.`
                      : activeRecord.status === "enabled"
                        ? "Available for new summits, launches, and business events."
                        : activeRecord.status === "disabled"
                          ? "Hidden from new summits, launches, and business events."
                          : "Draft pages are hidden from new summits, launches, and business events until enabled."}
                  </p>
                </>
              ) : (
                <p className={styles.pageStatusHint}>
                  Save this page to enable or disable it.
                </p>
              )}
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
                        {item.category} · {PAGE_STATUS_LABELS[item.status]} ·{" "}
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
          <Link
            href="/b-administrator/pages"
            className={styles.managePagesLink}
          >
            <TableIcon />
            Pages &amp; categories
          </Link>
        </aside>

        <div
          className={styles.paneResizer}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize HTML page sidebar"
          aria-valuemin={200}
          aria-valuemax={520}
          aria-valuenow={Math.round(sidebarWidth)}
          tabIndex={0}
          title="Drag to resize sidebar · double-click to reset"
          onPointerDown={(event) => beginResize("sidebar", event)}
          onKeyDown={(event) => handleResizeKeyDown("sidebar", event)}
          onDoubleClick={() => resetPaneSize("sidebar")}
        />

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

          <div
            className={styles.htmlWorkspace}
            style={
              { "--html-editor-width": `${editorRatio * 100}%` } as CSSProperties
            }
          >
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
                    className={`${styles.htmlPaneButton} ${findOpen ? styles.htmlPaneButtonActive : ""}`}
                    onClick={findOpen ? closeFindReplace : openFindReplace}
                    aria-expanded={findOpen}
                    aria-controls="html-find-replace"
                    title="Find and replace in HTML (Ctrl/Cmd+F)"
                  >
                    Find &amp; replace
                  </button>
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

              {findOpen ? (
                <div
                  id="html-find-replace"
                  className={styles.findReplaceBar}
                  role="search"
                  aria-label="Find and replace in HTML"
                >
                  <div className={styles.findReplaceRow}>
                    <input
                      ref={findInputRef}
                      className={styles.findReplaceInput}
                      value={findQuery}
                      onChange={(event) => {
                        setFindQuery(event.target.value);
                        setMatchIndex(0);
                      }}
                      onKeyDown={handleFindInputKeyDown}
                      placeholder="Find in HTML"
                      aria-label="Find in HTML"
                      spellCheck={false}
                    />
                    <span
                      className={styles.findReplaceCount}
                      aria-live="polite"
                    >
                      {findCountLabel}
                    </span>
                    <button
                      type="button"
                      className={styles.findReplaceAction}
                      onClick={() => findStep(-1)}
                      disabled={!htmlMatches.length}
                      title="Previous match (Shift+Enter)"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      className={styles.findReplaceAction}
                      onClick={() => findStep(1)}
                      disabled={!htmlMatches.length}
                      title="Next match (Enter)"
                    >
                      Next
                    </button>
                    <button
                      type="button"
                      className={`${styles.findReplaceAction} ${styles.findReplaceClose}`}
                      onClick={closeFindReplace}
                      aria-label="Close find and replace"
                      title="Close (Esc)"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                  <div className={styles.findReplaceRow}>
                    <input
                      className={styles.findReplaceInput}
                      value={replaceQuery}
                      onChange={(event) => setReplaceQuery(event.target.value)}
                      onKeyDown={handleReplaceInputKeyDown}
                      placeholder="Replace with"
                      aria-label="Replace with"
                      spellCheck={false}
                    />
                    <button
                      type="button"
                      className={`${styles.findReplaceAction} ${styles.findReplaceActionPrimary}`}
                      onClick={handleReplaceCurrent}
                      disabled={!htmlMatches.length}
                      title="Replace current match"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className={styles.findReplaceAction}
                      onClick={handleReplaceAll}
                      disabled={!htmlMatches.length}
                      title="Replace all matches"
                    >
                      Replace all
                    </button>
                    <label className={styles.findReplaceCase}>
                      <input
                        type="checkbox"
                        checked={matchCase}
                        onChange={(event) => {
                          setMatchCase(event.target.checked);
                          setMatchIndex(0);
                        }}
                      />
                      Match case
                    </label>
                  </div>
                </div>
              ) : null}

              <textarea
                ref={htmlEditorRef}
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

            <div
              className={styles.paneResizer}
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize HTML source and preview"
              aria-valuemin={24}
              aria-valuemax={76}
              aria-valuenow={Math.round(editorRatio * 100)}
              tabIndex={0}
              title="Drag to resize source and preview · double-click to reset"
              onPointerDown={(event) => beginResize("editor", event)}
              onKeyDown={(event) => handleResizeKeyDown("editor", event)}
              onDoubleClick={() => resetPaneSize("editor")}
            />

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
                    viewportWidth={deviceWidth}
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
                viewportWidth={deviceWidth}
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
