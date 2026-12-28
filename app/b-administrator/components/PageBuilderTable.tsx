"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../admin.module.css";
import {
  BuilderIcon,
  CloseIcon,
  EyeIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";
import {
  deletePageBuilderPage,
  fetchPageBuilderPages,
  updatePageBuilderPageCategory,
  updatePageBuilderPageStatus,
  type PageBuilderPagination,
} from "../lib/page-builder-api";
import HtmlPagePreview from "../template-builder/HtmlPagePreview";
import type {
  PageBuilderRecord,
  PageStatus,
} from "../lib/templates";
import {
  PAGE_BUILDER_CATEGORIES,
  normalizePageBuilderCategory,
  type PageBuilderCategory,
} from "@/lib/page-builder-categories";

const TABLE_PAGE_SIZE = 8;

const STATUS_LABELS: Record<PageStatus, string> = {
  draft: "Draft",
  disabled: "Disabled",
  enabled: "Enabled",
};

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function formatUpdated(value: string): string {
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

function statusClass(status: PageStatus): string {
  if (status === "enabled") return styles.pbStatusEnabled;
  if (status === "disabled") return styles.pbStatusDisabled;
  return styles.pbStatusDraft;
}

export default function PageBuilderTable() {
  const [pages, setPages] = useState<PageBuilderRecord[]>([]);
  const [pagination, setPagination] = useState<PageBuilderPagination | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(
    null
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [preview, setPreview] = useState<{
    page: PageBuilderRecord;
    html: string;
  } | null>(null);

  const loadPage = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");

    try {
      let result = await fetchPageBuilderPages({
        page: requestedPage,
        pageSize: TABLE_PAGE_SIZE,
      });
      const lastPage = Math.max(1, result.pagination.totalPages);

      if (requestedPage > lastPage) {
        result = await fetchPageBuilderPages({
          page: lastPage,
          pageSize: TABLE_PAGE_SIZE,
        });
      }

      setPages(result.items);
      setPagination(result.pagination);
      setPage(
        result.pagination.totalPages === 0 ? 1 : result.pagination.page
      );
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(1);
  }, [loadPage]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!preview) return;

    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreview(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", close);
    };
  }, [preview]);

  async function handleStatusChange(
    record: PageBuilderRecord,
    status: PageStatus
  ) {
    if (
      record.status === status ||
      updatingId ||
      updatingCategoryId ||
      deletingId
    ) {
      return;
    }

    setUpdatingId(record.id);
    setActionError("");
    setNotice("");

    try {
      const updated = await updatePageBuilderPageStatus(record.id, status);
      setPages((current) =>
        current.map((item) =>
          item.id === updated.id
            ? {
                ...updated,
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
      setNotice(`${updated.name} is now ${STATUS_LABELS[status].toLowerCase()}.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCategoryChange(
    record: PageBuilderRecord,
    category: PageBuilderCategory
  ) {
    if (
      record.category === category ||
      updatingId ||
      updatingCategoryId ||
      deletingId
    ) {
      return;
    }

    setUpdatingCategoryId(record.id);
    setActionError("");
    setNotice("");

    try {
      const updated = await updatePageBuilderPageCategory(record.id, category);
      setPages((current) =>
        current.map((item) =>
          item.id === updated.id
            ? {
                ...updated,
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
      if (preview?.page.id === updated.id) {
        setPreview((current) =>
          current
            ? { ...current, page: { ...current.page, ...updated } }
            : current
        );
      }
      setNotice(`${updated.name} moved to ${updated.category}.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setUpdatingCategoryId(null);
    }
  }

  async function handleDelete(record: PageBuilderRecord) {
    if (updatingId || updatingCategoryId || deletingId) return;
    if (
      !window.confirm(
        `Delete “${record.name}”? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deletePageBuilderPage(record.id);
      if (preview?.page.id === record.id) setPreview(null);
      await loadPage(page);
      setNotice(`${record.name} deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  function openIsolatedPreview(record: PageBuilderRecord) {
    setPreview({
      page: record,
      html: record.html,
    });
  }

  const total = pagination?.total ?? pages.length;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Page management</p>
          <h1 className={styles.pageTitle}>Pages &amp; categories</h1>
          <p className={styles.pageLead}>
            Review every saved HTML page, manage its status, edit linked pages
            live, and inspect the rendered result in an isolated preview.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/b-administrator/template-builder?new=1"
            className={styles.buttonSecondary}
          >
            <PlusIcon />
            New HTML page
          </Link>
          <Link
            href="/b-administrator/template-builder"
            className={styles.buttonPrimary}
          >
            <BuilderIcon />
            Open builder
          </Link>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="pages-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="pages-table-title" className={styles.pbPanelTitle}>
              Saved HTML pages
            </h2>
            <p className={styles.pbPanelCopy}>
              Status and category changes save immediately. Pages linked to a
              summit or launch stay enabled and can still be edited live.
              Isolated previews run with scripts, forms, and same-origin access
              blocked.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready ? `${total} ${total === 1 ? "page" : "pages"}` : "Loading"}
          </span>
        </div>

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

        {!ready ? (
          <p className={styles.pbLoading} role="status">
            Loading page builder table…
          </p>
        ) : error ? (
          <div className={`${styles.workspaceError} ${styles.pbError}`} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadPage(page)}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : pages.length ? (
          <>
            <div className={styles.pbTableWrap}>
              <table className={styles.pbTable}>
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col">Category</th>
                    <th scope="col">Status</th>
                    <th scope="col">Updated</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pages.map((record) => {
                    const rowBusy =
                      updatingId === record.id ||
                      updatingCategoryId === record.id ||
                      deletingId === record.id;
                    const actionsDisabled =
                      updatingId !== null ||
                      updatingCategoryId !== null ||
                      deletingId !== null;
                    const linkedSummits = record.linkedSummitCount ?? 0;
                    const linkedLaunches = record.linkedLaunchCount ?? 0;
                    const linkedBusinessEvents =
                      record.linkedBusinessEventCount ?? 0;
                    const linkedSummary = [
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
                    const keepEnabled =
                      linkedSummits > 0 ||
                      linkedLaunches > 0 ||
                      linkedBusinessEvents > 0;
                    const keepEnabledTitle =
                      "Linked pages must stay enabled. Reassign or delete the summit, launch, or business event first.";

                    return (
                      <tr key={record.id} aria-busy={rowBusy}>
                        <td>
                          <Link
                            href={`/b-administrator/template-builder?load=${encodeURIComponent(record.id)}`}
                            className={styles.pbPage}
                            title={`Edit ${record.name} live in the builder`}
                          >
                            <strong>{record.name}</strong>
                            <span>
                              {keepEnabled
                                ? `Used by ${linkedSummary} · must stay enabled`
                                : "HTML page"}
                            </span>
                          </Link>
                        </td>
                        <td>
                          <select
                            className={styles.pbCategorySelect}
                            value={record.category}
                            onChange={(event) =>
                              void handleCategoryChange(
                                record,
                                normalizePageBuilderCategory(event.target.value)
                              )
                            }
                            disabled={actionsDisabled}
                            aria-label={`Category for ${record.name}`}
                            title="Change page category"
                          >
                            {PAGE_BUILDER_CATEGORIES.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span
                            className={`${styles.pbStatus} ${statusClass(record.status)}`}
                          >
                            {STATUS_LABELS[record.status]}
                          </span>
                        </td>
                        <td>
                          <span className={styles.pbUpdated}>
                            {formatUpdated(record.updatedAt)}
                          </span>
                        </td>
                        <td>
                          <div className={styles.pbActions}>
                            <button
                              type="button"
                              className={`${styles.pbAction} ${record.status === "draft" ? styles.pbActionCurrent : ""}`}
                              onClick={() =>
                                void handleStatusChange(record, "draft")
                              }
                              disabled={
                                actionsDisabled ||
                                record.status === "draft" ||
                                keepEnabled
                              }
                              aria-label={`Set ${record.name} to draft`}
                              title={
                                keepEnabled
                                  ? keepEnabledTitle
                                  : "Set page to draft"
                              }
                            >
                              Draft
                            </button>
                            <button
                              type="button"
                              className={`${styles.pbAction} ${record.status === "disabled" ? styles.pbActionCurrent : ""}`}
                              onClick={() =>
                                void handleStatusChange(record, "disabled")
                              }
                              disabled={
                                actionsDisabled ||
                                record.status === "disabled" ||
                                keepEnabled
                              }
                              aria-label={`Disable ${record.name}`}
                              title={
                                keepEnabled ? keepEnabledTitle : "Disable page"
                              }
                            >
                              Disable
                            </button>
                            <button
                              type="button"
                              className={`${styles.pbAction} ${record.status === "enabled" ? styles.pbActionCurrent : ""}`}
                              onClick={() =>
                                void handleStatusChange(record, "enabled")
                              }
                              disabled={
                                actionsDisabled || record.status === "enabled"
                              }
                              aria-label={`Enable ${record.name}`}
                              title="Enable page"
                            >
                              Enable
                            </button>
                            <button
                              type="button"
                              className={`${styles.pbAction} ${styles.pbPreviewAction}`}
                              onClick={() => openIsolatedPreview(record)}
                              aria-label={`Preview isolated ${record.name}`}
                              title="Open isolated preview"
                            >
                              <EyeIcon />
                              Preview isolated
                            </button>
                            <button
                              type="button"
                              className={`${styles.pbAction} ${styles.summitDeleteAction}`}
                              onClick={() => void handleDelete(record)}
                              disabled={actionsDisabled}
                              aria-label={`Delete ${record.name}`}
                              title={
                                keepEnabled
                                  ? "Delete is blocked while a summit uses this page."
                                  : "Delete page"
                              }
                            >
                              <TrashIcon />
                              {deletingId === record.id
                                ? "Deleting…"
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination && pagination.total > 0 ? (
              <div className={`${styles.workspacePager} ${styles.pbTableFooter}`}>
                <span>
                  Page {pagination.page} of{" "}
                  {Math.max(1, pagination.totalPages)} · {pagination.total}{" "}
                  saved
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => void loadPage(page - 1)}
                    disabled={loading || !pagination.hasPreviousPage}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadPage(page + 1)}
                    disabled={loading || !pagination.hasNextPage}
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <div className={`${styles.emptyTemplates} ${styles.pbEmpty}`}>
            <span aria-hidden="true">
              <BuilderIcon />
            </span>
            <strong>No saved HTML pages yet</strong>
            <p>
              Create an HTML page in the builder, save it to the database, and
              it will appear here with draft, disable, enable, delete, and
              isolated preview controls.
            </p>
            <Link
              href="/b-administrator/template-builder"
              className={styles.buttonPrimary}
            >
              <BuilderIcon />
              Open builder
            </Link>
          </div>
        )}
      </section>

      {preview ? (
        <div
          className={styles.pbModalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreview(null);
          }}
        >
          <div
            className={styles.pbModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="isolated-preview-title"
            aria-describedby="isolated-preview-note"
          >
            <header className={styles.pbModalHeader}>
              <div>
                <p className={styles.pbModalKicker}>Isolated preview</p>
                <h2 id="isolated-preview-title">{preview.page.name}</h2>
                <p>
                  {preview.page.name} · {preview.page.category} ·{" "}
                  {STATUS_LABELS[preview.page.status]}
                </p>
              </div>
              <button
                type="button"
                className={styles.pbModalClose}
                onClick={() => setPreview(null)}
                aria-label="Close isolated preview"
                title="Close preview"
              >
                <CloseIcon />
              </button>
            </header>

            <div className={styles.pbPreviewStage}>
              <div className={styles.pbPreviewFrame}>
                <HtmlPagePreview
                  html={preview.html}
                  title={`Isolated preview of ${preview.page.name}`}
                  strictSandbox
                  viewportWidth={1440}
                />
              </div>
            </div>

            <footer className={styles.pbModalFooter}>
              <span
                className={`${styles.pbStatus} ${statusClass(preview.page.status)}`}
              >
                {STATUS_LABELS[preview.page.status]}
              </span>
              <p id="isolated-preview-note">
                Sandboxed iframe: scripts, forms, popups, and same-origin
                access are blocked.
              </p>
              <Link
                href={`/b-administrator/template-builder?load=${encodeURIComponent(preview.page.id)}`}
              >
                Open in builder
              </Link>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}
