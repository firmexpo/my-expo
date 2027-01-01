"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import styles from "../admin.module.css";
import SummitEditor from "./SummitEditor";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "./AdminIcons";
import {
  createSummitReviewLink,
  deleteSummit,
  fetchSummits,
  updateSummit,
  type SummitListPagination,
} from "../lib/summit-api";
import {
  SUMMIT_STATUS_LABELS,
  isSummitEventPast,
  summitPath,
  type SummitRecord,
  type SummitStatus,
} from "@/lib/summits";

const LIST_PAGE_SIZE = 8;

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

function summitStatusClass(status: SummitStatus): string {
  if (status === "public") return styles.summitStatusPublic;
  if (status === "pending") return styles.summitStatusPending;
  if (status === "review") return styles.summitStatusReview;
  return styles.summitStatusDraft;
}

async function copyTextToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the legacy copy path.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

export default function SummitManager() {
  const [summits, setSummits] = useState<SummitRecord[]>([]);
  const [pagination, setPagination] = useState<SummitListPagination | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [indexingId, setIndexingId] = useState<string | null>(null);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [reviewLink, setReviewLink] = useState<{
    recordId: string;
    name: string;
    path: string;
    url: string;
  } | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [editor, setEditor] = useState<SummitRecord | "new" | null>(null);
  const requestIdRef = useRef(0);

  const loadSummits = useCallback(
    async (requestedPage: number, searchQuery: string) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError("");

      try {
        let result = await fetchSummits({
          page: requestedPage,
          pageSize: LIST_PAGE_SIZE,
          q: searchQuery,
        });
        const lastPage = Math.max(1, result.pagination.totalPages);

        if (requestedPage > lastPage) {
          result = await fetchSummits({
            page: lastPage,
            pageSize: LIST_PAGE_SIZE,
            q: searchQuery,
          });
        }

        if (requestId !== requestIdRef.current) return;

        setSummits(result.items);
        setPagination(result.pagination);
        setPage(
          result.pagination.totalPages === 0 ? 1 : result.pagination.page
        );
      } catch (caught) {
        if (requestId !== requestIdRef.current) return;
        setError(messageFromError(caught));
      } finally {
        if (requestId === requestIdRef.current) {
          setReady(true);
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadSummits(page, query);
  }, [loadSummits, page, query, reloadToken]);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === query) return;

    const timer = window.setTimeout(() => {
      setPage(1);
      setQuery(trimmed);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [search, query]);

  function handleClearSearch() {
    setSearch("");
    if (query) setQuery("");
    if (page !== 1) setPage(1);
  }

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleDelete(record: SummitRecord) {
    if (
      !window.confirm(
        `Delete “${record.name}”? Its public summit URL will stop working.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deleteSummit(record.id);
      setSummits((current) =>
        current.filter((item) => item.id !== record.id)
      );
      if (summits.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      setReloadToken((current) => current + 1);
      setReviewLink((current) =>
        current?.recordId === record.id ? null : current
      );
      setNotice(`${record.name} was deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleIndexVisibility(record: SummitRecord) {
    if (isSummitEventPast(record.metadata)) return;

    setIndexingId(record.id);
    setActionError("");
    setNotice("");

    const hideFromIndex = record.metadata.hideFromIndex !== true;

    try {
      const saved = await updateSummit(record.id, {
        name: record.name,
        slug: record.slug,
        status: record.status,
        pageId: record.pageId,
        metadata: {
          ...record.metadata,
          hideFromIndex: hideFromIndex ? true : undefined,
        },
      });
      setSummits((current) =>
        current.map((item) => (item.id === saved.id ? saved : item))
      );
      setNotice(
        hideFromIndex
          ? `${saved.name} is hidden from the summit index. Its public URL still works.`
          : `${saved.name} is visible in the summit index again.`
      );
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setIndexingId(null);
    }
  }

  async function handleShareReviewLink(record: SummitRecord) {
    if (sharingId || publishingId) return;

    setSharingId(record.id);
    setActionError("");
    setNotice("");

    try {
      const data = await createSummitReviewLink(record.id);
      const url = new URL(data.path, window.location.origin).toString();
      setReviewLink({
        recordId: record.id,
        name: record.name,
        path: data.path,
        url,
      });
      setLinkCopied(false);
      const copied = await copyTextToClipboard(url);
      setLinkCopied(copied);
      setNotice(
        copied
          ? `Review link copied for ${record.name}. It works without a login while the summit is in review.`
          : `Review link ready for ${record.name}. Copy it from the panel above.`
      );
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setSharingId(null);
    }
  }

  async function handleCopyReviewLink() {
    if (!reviewLink) return;
    const copied = await copyTextToClipboard(reviewLink.url);
    setLinkCopied(copied);
    setNotice(
      copied
        ? `Review link copied for ${reviewLink.name}.`
        : "Copy failed. Select the link and copy it manually."
    );
  }

  async function handlePublish(record: SummitRecord) {
    if (publishingId || sharingId) return;
    if (
      !window.confirm(
        `Make “${record.name}” public? It will be live at ${summitPath(record.slug)} and listed in /summits unless hidden or past.`
      )
    ) {
      return;
    }

    setPublishingId(record.id);
    setActionError("");
    setNotice("");

    try {
      const saved = await updateSummit(record.id, {
        name: record.name,
        slug: record.slug,
        status: "public",
        pageId: record.pageId,
        metadata: record.metadata,
      });
      setSummits((current) =>
        current.map((item) => (item.id === saved.id ? saved : item))
      );
      setReviewLink((current) =>
        current?.recordId === saved.id ? null : current
      );
      setNotice(`${saved.name} is now public at ${summitPath(saved.slug)}.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setPublishingId(null);
    }
  }

  function handleSaved(saved: SummitRecord, created: boolean) {
    if (created) {
      setSearch("");
      setQuery("");
      setPage(1);
    }
    setReloadToken((current) => current + 1);
    setReviewLink((current) =>
      current?.recordId === saved.id && saved.status !== "review"
        ? null
        : current
    );
    setEditor(null);
    setActionError("");
    setNotice(
      created
        ? `${saved.name} was created.`
        : `${saved.name} was updated.`
    );
  }

  if (editor) {
    return (
      <SummitEditor
        key={editor === "new" ? "new" : editor.id}
        summit={editor === "new" ? null : editor}
        onCancel={() => setEditor(null)}
        onSaved={handleSaved}
      />
    );
  }

  const total = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? page;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Summit publishing</p>
          <h1 className={styles.pageTitle}>Summits</h1>
          <p className={styles.pageLead}>
            Create a summit from any saved HTML page, give it a URL and
            metadata, preview the selected page, and move it through draft,
            pending, review, and public.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/summits"
            target="_blank"
            className={styles.buttonSecondary}
          >
            <CalendarIcon />
            Summit index
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setEditor("new")}
          >
            <PlusIcon />
            New summit
          </button>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="summits-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="summits-table-title" className={styles.pbPanelTitle}>
              Saved summits
            </h2>
            <p className={styles.pbPanelCopy}>
              Each summit uses a saved HTML page as its public page. Public
              summits are served at <code>/summits/[slug]</code> with the
              metadata attached.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready
              ? `${total} ${total === 1 ? "summit" : "summits"}`
              : "Loading"}
          </span>
        </div>

        <div className={styles.listToolbar}>
          <label className={styles.listSearchField}>
            <span className={styles.listToolbarLabel}>Search summits</span>
            <span className={styles.listSearchControl}>
              <SearchIcon />
              <input
                type="search"
                className={styles.listSearchInput}
                placeholder="Name, URL, builder page, or metadata…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </span>
          </label>
          <div className={styles.listToolbarSide}>
            <span className={styles.listResultText} role="status">
              {!ready || loading
                ? "Loading…"
                : query
                  ? `${total} ${total === 1 ? "match" : "matches"} for “${query}”`
                  : `Showing ${summits.length} of ${total}`}
            </span>
            {search.trim() || query ? (
              <button
                type="button"
                className={styles.listClearButton}
                onClick={handleClearSearch}
              >
                Clear search
              </button>
            ) : null}
          </div>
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
        {reviewLink ? (
          <div className={styles.summitSharePanel} aria-label="Review link">
            <div className={styles.summitShareCopy}>
              <strong>Share review link · {reviewLink.name}</strong>
              <p>
                Anyone with this private link can preview the summit without
                signing in while it is in Review. Making it public activates
                its public URL and redirects this link there.
              </p>
            </div>
            <div className={styles.summitShareControls}>
              <input
                className={styles.summitShareInput}
                value={reviewLink.url}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
                aria-label="Review link URL"
              />
              <button
                type="button"
                className={styles.pbAction}
                onClick={() => void handleCopyReviewLink()}
              >
                {linkCopied ? <CheckIcon /> : <CopyIcon />}
                {linkCopied ? "Copied" : "Copy link"}
              </button>
              <Link
                href={reviewLink.path}
                target="_blank"
                rel="noreferrer"
                className={styles.pbAction}
              >
                <ArrowUpRightIcon />
                Open preview
              </Link>
              <button
                type="button"
                className={styles.pbAction}
                onClick={() => {
                  setReviewLink(null);
                  setLinkCopied(false);
                }}
              >
                Close
              </button>
            </div>
          </div>
        ) : null}

        {!ready ? (
          <p className={styles.pbLoading} role="status">
            Loading summits…
          </p>
        ) : error ? (
          <div className={`${styles.workspaceError} ${styles.pbError}`} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadSummits(page, query)}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : summits.length ? (
          <>
          <div className={styles.pbTableWrap}>
            <table className={`${styles.pbTable} ${styles.summitTable}`}>
              <thead>
                <tr>
                  <th scope="col">Summit</th>
                  <th scope="col">URL</th>
                  <th scope="col">Builder page</th>
                  <th scope="col">Status</th>
                  <th scope="col">Summits index</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {summits.map((record) => {
                  const busy = deletingId === record.id;
                  const sharing = sharingId === record.id;
                  const publishing = publishingId === record.id;

                  return (
                    <tr key={record.id} aria-busy={busy || sharing || publishing}>
                      <td>
                        <button
                          type="button"
                          className={styles.summitNameButton}
                          onClick={() => setEditor(record)}
                        >
                          <strong>{record.name}</strong>
                          <span>
                            {record.metadata.title || "No meta title"}
                          </span>
                        </button>
                      </td>
                      <td>
                        <code className={styles.pbRoute} title={summitPath(record.slug)}>
                          {summitPath(record.slug)}
                        </code>
                      </td>
                      <td>
                        <span className={styles.summitPageName}>
                          {record.pageName}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.pbStatus} ${summitStatusClass(record.status)}`}
                        >
                          {SUMMIT_STATUS_LABELS[record.status]}
                        </span>
                      </td>
                      <td>
                        {record.status === "public" ? (
                          (() => {
                            const past = isSummitEventPast(record.metadata);
                            const hidden =
                              record.metadata.hideFromIndex === true;
                            const indexBusy = indexingId === record.id;
                            const visibleInIndex = !past && !hidden;
                            const indexActionLabel = past
                              ? "Past events stay hidden from the summit index. The public URL remains live."
                              : hidden
                                ? "Show in /summits index. The public URL stays live."
                                : "Hide from /summits index. The public URL stays live.";
                            return (
                              <button
                                type="button"
                                className={`${styles.pbAction} ${
                                  visibleInIndex
                                    ? ""
                                    : styles.summitIndexToggleActive
                                }`}
                                onClick={() =>
                                  void handleToggleIndexVisibility(record)
                                }
                                disabled={busy || indexBusy || past}
                                aria-pressed={!visibleInIndex}
                                aria-label={
                                  past
                                    ? "Past summits are hidden from the summit index automatically"
                                    : hidden
                                      ? `Show ${record.name} in the summit index`
                                      : `Hide ${record.name} from the summit index`
                                }
                                title={indexActionLabel}
                              >
                                {visibleInIndex ? (
                                  <EyeOffIcon />
                                ) : (
                                  <EyeIcon />
                                )}
                                {past
                                  ? "Past · hidden"
                                  : indexBusy
                                    ? "Updating…"
                                    : hidden
                                      ? "Show in index"
                                      : "Hide from index"}
                              </button>
                            );
                          })()
                        ) : (
                          <span
                            className={`${styles.pbAction} ${styles.summitOffline}`}
                            title="Only public summits can appear in /summits"
                          >
                            Not public
                          </span>
                        )}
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
                            className={`${styles.pbAction} ${styles.pbPreviewAction}`}
                            onClick={() => setEditor(record)}
                            aria-label={`Edit ${record.name}`}
                            title="Edit summit"
                          >
                            <BuilderIcon />
                            Edit
                          </button>
                          {record.status === "public" ? (
                            <Link
                              href={summitPath(record.slug)}
                              target="_blank"
                              rel="noreferrer"
                              className={styles.pbAction}
                              aria-label={`View public page for ${record.name}`}
                              title="Open public page"
                            >
                              <ArrowUpRightIcon />
                              View
                            </Link>
                          ) : record.status === "review" ? (
                            <>
                              <button
                                type="button"
                                className={`${styles.pbAction} ${styles.summitShareAction}`}
                                onClick={() => void handleShareReviewLink(record)}
                                disabled={busy || sharing || publishing}
                                aria-label={`Share review link for ${record.name}`}
                                title="Create and copy a private review link for the event organiser"
                              >
                                <CopyIcon />
                                {sharing ? "Creating…" : "Share link"}
                              </button>
                              <button
                                type="button"
                                className={`${styles.pbAction} ${styles.summitPublishAction}`}
                                onClick={() => void handlePublish(record)}
                                disabled={busy || sharing || publishing}
                                aria-label={`Make ${record.name} public`}
                                title="Publish this reviewed summit on its public URL"
                              >
                                <CheckIcon />
                                {publishing ? "Publishing…" : "Make public"}
                              </button>
                            </>
                          ) : (
                            <span
                              className={`${styles.pbAction} ${styles.summitOffline}`}
                              title="Only public summits have a live page"
                            >
                              Not public
                            </span>
                          )}
                          <button
                            type="button"
                            className={`${styles.pbAction} ${styles.summitDeleteAction}`}
                            onClick={() => void handleDelete(record)}
                            disabled={busy || sharing || publishing}
                            aria-label={`Delete ${record.name}`}
                            title="Delete summit"
                          >
                            <TrashIcon />
                            {busy ? "Deleting…" : "Delete"}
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
                Page {currentPage} of {totalPages} · {total}{" "}
                {total === 1 ? "summit" : "summits"}
                {query ? ` matching “${query}”` : ""}
              </span>
              <div>
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={loading || !pagination.hasPreviousPage}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  disabled={loading || !pagination.hasNextPage}
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
          </>
        ) : query ? (
          <div className={`${styles.emptyTemplates} ${styles.pbEmpty}`}>
            <span aria-hidden="true">
              <SearchIcon />
            </span>
            <strong>No summits match “{query}”</strong>
            <p>
              Try another name, URL, builder page, or metadata search.
            </p>
            <button
              type="button"
              className={styles.buttonSecondary}
              onClick={handleClearSearch}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className={`${styles.emptyTemplates} ${styles.pbEmpty}`}>
            <span aria-hidden="true">
              <CalendarIcon />
            </span>
            <strong>No summits yet</strong>
            <p>
              Select a saved HTML page, name the summit, paste its metadata,
              and publish it when it is ready.
            </p>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={() => setEditor("new")}
            >
              <PlusIcon />
              New summit
            </button>
            <Link
              href="/b-administrator/template-builder"
              className={styles.buttonSecondary}
            >
              <BuilderIcon />
              Open builder
            </Link>
          </div>
        )}
      </section>

      <footer className={styles.adminFooter}>
        <span>
          <strong>B-Administrator</strong> · FirmExpo internal workspace
        </span>
        <span>Summit pages · Live public routes</span>
        <CodeBoosterCredit tone="light" compact />
      </footer>
    </div>
  );
}
