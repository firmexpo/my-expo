"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../admin.module.css";
import {
  deletePageBuilderPage,
  fetchPageBuilderPages,
  type PageBuilderPagination,
} from "../lib/page-builder-api";
import { htmlLineCount, type TemplateDocument } from "../lib/templates";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  PageIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";

const WORKSPACE_PAGE_SIZE = 4;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Saved page";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function TemplateWorkspace() {
  const [templates, setTemplates] = useState<TemplateDocument[]>([]);
  const [pagination, setPagination] = useState<PageBuilderPagination | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPage = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");

    try {
      let result = await fetchPageBuilderPages({
        page: requestedPage,
        pageSize: WORKSPACE_PAGE_SIZE,
      });
      const lastPage = Math.max(1, result.pagination.totalPages);

      if (requestedPage > lastPage) {
        result = await fetchPageBuilderPages({
          page: lastPage,
          pageSize: WORKSPACE_PAGE_SIZE,
        });
      }

      setTemplates(result.items);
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

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete the saved page “${name}”?`)) return;

    setDeletingId(id);
    try {
      await deletePageBuilderPage(id);
      await loadPage(page);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="template-workspace-title">
      <div className={styles.workspacePanel}>
        <div className={styles.workspaceIntro}>
          <div>
            <h3 id="template-workspace-title">Page workspace</h3>
            <p>Pages saved in the database.</p>
          </div>
          <span className={styles.workspaceCount}>
            {ready ? (pagination?.total ?? templates.length) : "—"}
          </span>
        </div>

        {!ready ? (
          <p className={styles.workspaceNote}>Loading saved pages…</p>
        ) : error ? (
          <div className={styles.workspaceError} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadPage(page)}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : templates.length ? (
          <>
            <div className={styles.savedList}>
              {templates.map((template) => (
                <div key={template.id} className={styles.savedRow}>
                  <Link
                    href={`/b-administrator/template-builder?load=${encodeURIComponent(template.id)}`}
                    className={styles.savedRowMain}
                  >
                    <strong>{template.name}</strong>
                    <small>
                      {template.category} ·{" "}
                      {template.html.trim()
                        ? `${htmlLineCount(template.html)} HTML lines`
                        : "empty HTML"}{" "}
                      · {formatDate(template.updatedAt)}
                    </small>
                  </Link>
                  <div className={styles.savedRowActions}>
                    <Link
                      href={`/b-administrator/template-builder?load=${encodeURIComponent(template.id)}`}
                      className={styles.savedOpen}
                      aria-label={`Open ${template.name}`}
                    >
                      <ArrowUpRightIcon />
                    </Link>
                    <button
                      type="button"
                      className={styles.savedDelete}
                      onClick={() => void handleDelete(template.id, template.name)}
                      disabled={deletingId === template.id}
                      aria-label={`Delete ${template.name}`}
                      title="Delete saved page"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {pagination && pagination.total > 0 ? (
              <div className={styles.workspacePager}>
                <span>
                  Page {pagination.page} of {Math.max(1, pagination.totalPages)}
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
          <div className={styles.emptyTemplates}>
            <span aria-hidden="true">
              <PageIcon />
            </span>
            <strong>No saved HTML pages yet</strong>
            <p>
              Create an HTML page in the builder, edit text, links, and images
              live in the preview, then save it to the database.
            </p>
          </div>
        )}

        <div className={styles.workspaceActions}>
          <Link
            href="/b-administrator/template-builder"
            className={styles.buttonPrimary}
          >
            <BuilderIcon />
            Open builder
          </Link>
          <Link
            href="/b-administrator/template-builder?new=1"
            className={styles.buttonSecondary}
          >
            <PlusIcon />
            New HTML page
          </Link>
        </div>

        <p className={styles.workspaceNote}>
          Pages are stored in the database and download as a single HTML file.
        </p>
      </div>
    </section>
  );
}
