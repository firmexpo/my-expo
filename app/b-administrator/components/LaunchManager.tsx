"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import styles from "../admin.module.css";
import LaunchEditor from "./LaunchEditor";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  SparkIcon,
  TrashIcon,
} from "./AdminIcons";
import { deleteLaunch, fetchLaunches, updateLaunch } from "../lib/launch-api";
import {
  LAUNCH_STATUS_LABELS,
  launchPath,
  type LaunchRecord,
  type LaunchStatus,
} from "@/lib/launches";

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

function launchStatusClass(status: LaunchStatus): string {
  if (status === "public") return styles.summitStatusPublic;
  if (status === "pending") return styles.summitStatusPending;
  if (status === "review") return styles.summitStatusReview;
  return styles.summitStatusDraft;
}

export default function LaunchManager() {
  const [launches, setLaunches] = useState<LaunchRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [indexingId, setIndexingId] = useState<string | null>(null);
  const [editor, setEditor] = useState<LaunchRecord | "new" | null>(null);

  const loadLaunches = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchLaunches();
      setLaunches(data.items);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLaunches();
  }, [loadLaunches]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleDelete(record: LaunchRecord) {
    if (
      !window.confirm(
        `Delete “${record.name}”? Its public launch URL will stop working.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deleteLaunch(record.id);
      setLaunches((current) =>
        current.filter((item) => item.id !== record.id)
      );
      setNotice(`${record.name} was deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleIndexVisibility(record: LaunchRecord) {
    setIndexingId(record.id);
    setActionError("");
    setNotice("");

    const hideFromIndex = record.metadata.hideFromIndex !== true;

    try {
      const saved = await updateLaunch(record.id, {
        name: record.name,
        slug: record.slug,
        status: record.status,
        pageId: record.pageId,
        metadata: {
          ...record.metadata,
          hideFromIndex: hideFromIndex ? true : undefined,
        },
      });
      setLaunches((current) =>
        current.map((item) => (item.id === saved.id ? saved : item))
      );
      setNotice(
        hideFromIndex
          ? `${saved.name} is hidden from the launch index. Its public URL still works.`
          : `${saved.name} is visible in the launch index again.`
      );
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setIndexingId(null);
    }
  }

  function handleSaved(saved: LaunchRecord, created: boolean) {
    setLaunches((current) =>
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
      <LaunchEditor
        key={editor === "new" ? "new" : editor.id}
        launch={editor === "new" ? null : editor}
        onCancel={() => setEditor(null)}
        onSaved={handleSaved}
      />
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Launch publishing</p>
          <h1 className={styles.pageTitle}>Launches</h1>
          <p className={styles.pageLead}>
            Create a product launch from any saved HTML page, give it a URL
            and metadata, preview the selected page, and move it through
            draft, pending, review, and public.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/launches"
            target="_blank"
            className={styles.buttonSecondary}
          >
            <SparkIcon />
            Launch index
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setEditor("new")}
          >
            <PlusIcon />
            New launch
          </button>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="launches-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="launches-table-title" className={styles.pbPanelTitle}>
              Saved launches
            </h2>
            <p className={styles.pbPanelCopy}>
              Each launch uses a saved HTML page as its public page. Public
              launches are served at <code>/launches/[slug]</code> with the
              metadata attached.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready
              ? `${launches.length} ${launches.length === 1 ? "launch" : "launches"}`
              : "Loading"}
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
            Loading launches…
          </p>
        ) : error ? (
          <div className={`${styles.workspaceError} ${styles.pbError}`} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadLaunches()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : launches.length ? (
          <div className={styles.pbTableWrap}>
            <table className={`${styles.pbTable} ${styles.summitTable}`}>
              <thead>
                <tr>
                  <th scope="col">Launch</th>
                  <th scope="col">URL</th>
                  <th scope="col">Builder page</th>
                  <th scope="col">Status</th>
                  <th scope="col">Launches index</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {launches.map((record) => {
                  const busy = deletingId === record.id;
                  const hidden = record.metadata.hideFromIndex === true;
                  const indexBusy = indexingId === record.id;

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
                            {record.metadata.company ||
                              record.metadata.title ||
                              "No company added"}
                          </span>
                        </button>
                      </td>
                      <td>
                        <code className={styles.pbRoute} title={launchPath(record.slug)}>
                          {launchPath(record.slug)}
                        </code>
                      </td>
                      <td>
                        <span className={styles.summitPageName}>
                          {record.pageName}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.pbStatus} ${launchStatusClass(record.status)}`}
                        >
                          {LAUNCH_STATUS_LABELS[record.status]}
                        </span>
                      </td>
                      <td>
                        {record.status === "public" ? (
                          <button
                            type="button"
                            className={`${styles.pbAction} ${
                              hidden ? styles.summitIndexToggleActive : ""
                            }`}
                            onClick={() =>
                              void handleToggleIndexVisibility(record)
                            }
                            disabled={busy || indexBusy}
                            aria-pressed={hidden}
                            aria-label={
                              hidden
                                ? `Show ${record.name} in the launch index`
                                : `Hide ${record.name} from the launch index`
                            }
                            title={
                              hidden
                                ? "Show in the /launches index. The public URL stays live."
                                : "Hide from the /launches index. The public URL stays live."
                            }
                          >
                            {hidden ? <EyeIcon /> : <EyeOffIcon />}
                            {indexBusy
                              ? "Updating…"
                              : hidden
                                ? "Show in index"
                                : "Hide from index"}
                          </button>
                        ) : (
                          <span
                            className={`${styles.pbAction} ${styles.summitOffline}`}
                            title="Only public launches can appear in /launches"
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
                            title="Edit launch"
                          >
                            <BuilderIcon />
                            Edit
                          </button>
                          {record.status === "public" ? (
                            <Link
                              href={launchPath(record.slug)}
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
                              title="Only public launches have a live page"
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
                            title="Delete launch"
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
              <SparkIcon />
            </span>
            <strong>No launches yet</strong>
            <p>
              Select a saved HTML page, name the launch, add its company and
              metadata, and publish it when it is ready.
            </p>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={() => setEditor("new")}
            >
              <PlusIcon />
              New launch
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
        <span>Launch pages · Live public routes</span>
        <CodeBoosterCredit tone="light" compact />
      </footer>
    </div>
  );
}
