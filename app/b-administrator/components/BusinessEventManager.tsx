"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import styles from "../admin.module.css";
import BusinessEventEditor from "./BusinessEventEditor";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";
import {
  deleteBusinessEvent,
  fetchBusinessEvents,
  updateBusinessEvent,
} from "../lib/event-api";
import {
  BUSINESS_EVENT_STATUS_LABELS,
  isBusinessEventPast,
  businessEventPath,
  type BusinessEventRecord,
  type BusinessEventStatus,
} from "@/lib/business-events";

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

function businessEventStatusClass(status: BusinessEventStatus): string {
  if (status === "public") return styles.summitStatusPublic;
  if (status === "pending") return styles.summitStatusPending;
  if (status === "review") return styles.summitStatusReview;
  return styles.summitStatusDraft;
}

export default function BusinessEventManager() {
  const [businessEvents, setBusinessEvents] = useState<BusinessEventRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [indexingId, setIndexingId] = useState<string | null>(null);
  const [editor, setEditor] = useState<BusinessEventRecord | "new" | null>(null);

  const loadBusinessEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchBusinessEvents();
      setBusinessEvents(data.items);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBusinessEvents();
  }, [loadBusinessEvents]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleDelete(record: BusinessEventRecord) {
    if (
      !window.confirm(
        `Delete “${record.name}”? Its public business event URL will stop working.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deleteBusinessEvent(record.id);
      setBusinessEvents((current) =>
        current.filter((item) => item.id !== record.id)
      );
      setNotice(`${record.name} was deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleIndexVisibility(record: BusinessEventRecord) {
    if (isBusinessEventPast(record.metadata)) return;

    setIndexingId(record.id);
    setActionError("");
    setNotice("");

    const hideFromIndex = record.metadata.hideFromIndex !== true;

    try {
      const saved = await updateBusinessEvent(record.id, {
        name: record.name,
        slug: record.slug,
        status: record.status,
        pageId: record.pageId,
        metadata: {
          ...record.metadata,
          hideFromIndex: hideFromIndex ? true : undefined,
        },
      });
      setBusinessEvents((current) =>
        current.map((item) => (item.id === saved.id ? saved : item))
      );
      setNotice(
        hideFromIndex
          ? `${saved.name} is hidden from the business event index. Its public URL still works.`
          : `${saved.name} is visible in the business event index again.`
      );
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setIndexingId(null);
    }
  }

  function handleSaved(saved: BusinessEventRecord, created: boolean) {
    setBusinessEvents((current) =>
      created
        ? [saved, ...current]
        : current.map((item) => (item.id === saved.id ? saved : item))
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
      <BusinessEventEditor
        key={editor === "new" ? "new" : editor.id}
        event={editor === "new" ? null : editor}
        onCancel={() => setEditor(null)}
        onSaved={handleSaved}
      />
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Business event publishing</p>
          <h1 className={styles.pageTitle}>Business events</h1>
          <p className={styles.pageLead}>
            Create a business event from any saved HTML page, give it a URL and
            metadata, preview the selected page, and move it through draft,
            pending, review, and public.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/events"
            target="_blank"
            className={styles.buttonSecondary}
          >
            <CalendarIcon />
            Business event index
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setEditor("new")}
          >
            <PlusIcon />
            New business event
          </button>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="events-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="events-table-title" className={styles.pbPanelTitle}>
              Saved business events
            </h2>
            <p className={styles.pbPanelCopy}>
              Each business event uses a saved HTML page as its public page. Public
              business events are served at <code>/events/[slug]</code> with their
              metadata attached.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready ? `${businessEvents.length} ${businessEvents.length === 1 ? "event" : "events"}` : "Loading"}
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
            Loading business events…
          </p>
        ) : error ? (
          <div className={`${styles.workspaceError} ${styles.pbError}`} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadBusinessEvents()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : businessEvents.length ? (
          <div className={styles.pbTableWrap}>
            <table className={`${styles.pbTable} ${styles.summitTable}`}>
              <thead>
                <tr>
                  <th scope="col">Event</th>
                  <th scope="col">URL</th>
                  <th scope="col">Builder page</th>
                  <th scope="col">Status</th>
                  <th scope="col">Events index</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {businessEvents.map((record) => {
                  const busy = deletingId === record.id;

                  return (
                    <tr key={record.id} aria-busy={busy}>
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
                        <code className={styles.pbRoute} title={businessEventPath(record.slug)}>
                          {businessEventPath(record.slug)}
                        </code>
                      </td>
                      <td>
                        <span className={styles.summitPageName}>
                          {record.pageName}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.pbStatus} ${businessEventStatusClass(record.status)}`}
                        >
                          {BUSINESS_EVENT_STATUS_LABELS[record.status]}
                        </span>
                      </td>
                      <td>
                        {record.status === "public" ? (
                          (() => {
                            const past = isBusinessEventPast(record.metadata);
                            const hidden =
                              record.metadata.hideFromIndex === true;
                            const indexBusy = indexingId === record.id;
                            const visibleInIndex = !past && !hidden;
                            const indexActionLabel = past
                              ? "Past business events stay hidden from the event index. The public URL remains live."
                              : hidden
                                ? "Show in /events index. The public URL stays live."
                                : "Hide from /events index. The public URL stays live.";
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
                                    ? "Past business events are hidden from the event index automatically"
                                    : hidden
                                      ? `Show ${record.name} in the event index`
                                      : `Hide ${record.name} from the business event index`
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
                            title="Only public business events can appear in /events"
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
                            title="Edit business event"
                          >
                            <BuilderIcon />
                            Edit
                          </button>
                          {record.status === "public" ? (
                            <Link
                              href={businessEventPath(record.slug)}
                              target="_blank"
                              rel="noreferrer"
                              className={styles.pbAction}
                              aria-label={`View public page for ${record.name}`}
                              title="Open public page"
                            >
                              <ArrowUpRightIcon />
                              View
                            </Link>
                          ) : (
                            <span
                              className={`${styles.pbAction} ${styles.summitOffline}`}
                              title="Only public business events have a live page"
                            >
                              Not public
                            </span>
                          )}
                          <button
                            type="button"
                            className={`${styles.pbAction} ${styles.summitDeleteAction}`}
                            onClick={() => void handleDelete(record)}
                            disabled={busy}
                            aria-label={`Delete ${record.name}`}
                            title="Delete business event"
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
        ) : (
          <div className={`${styles.emptyTemplates} ${styles.pbEmpty}`}>
            <span aria-hidden="true">
              <CalendarIcon />
            </span>
            <strong>No business events yet</strong>
            <p>
              Select a saved HTML page, name the business event, paste its metadata,
              and publish it when it is ready.
            </p>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={() => setEditor("new")}
            >
              <PlusIcon />
              New business event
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
        <span>Business event pages · Live public routes</span>
        <CodeBoosterCredit tone="light" compact />
      </footer>
    </div>
  );
}
