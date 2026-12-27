"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../admin.module.css";
import DealershipEditor from "./DealershipEditor";
import dealerStyles from "./DealershipManager.module.css";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  DealerIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";
import { deleteDealer, fetchDealers } from "../lib/dealer-api";
import {
  DEALER_STATUS_LABELS,
  DEALER_SUPPLY_RANGE_LABELS,
  DEALER_SUPPLY_REGION_LABELS,
  DEALER_VISIBILITY_FIELDS,
  dealerProfilePath,
  type DealerRecord,
  type DealerStatus,
} from "@/lib/dealers";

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

function dealerStatusClass(status: DealerStatus): string {
  return status === "public"
    ? styles.summitStatusPublic
    : styles.summitStatusDraft;
}

function visibleFieldCount(dealer: DealerRecord): number {
  return DEALER_VISIBILITY_FIELDS.filter(
    (field) => dealer.visibility[field]
  ).length;
}

function supplyRangeSummary(dealer: DealerRecord): string {
  const label = DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange];
  if (dealer.supplyRange !== "selected_region" || !dealer.supplyRegions.length) {
    return label;
  }
  const regions = dealer.supplyRegions
    .map((region) => DEALER_SUPPLY_REGION_LABELS[region])
    .join(", ");
  return `${label}: ${regions}`;
}

export default function DealershipManager() {
  const [dealers, setDealers] = useState<DealerRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editor, setEditor] = useState<DealerRecord | "new" | null>(null);

  const loadDealers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDealers();
      setDealers(data.items);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDealers();
  }, [loadDealers]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleDelete(record: DealerRecord) {
    if (
      !window.confirm(
        `Delete “${record.name}”? It will be removed from the dealership directory.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deleteDealer(record.id);
      setDealers((current) =>
        current.filter((item) => item.id !== record.id)
      );
      setNotice(`${record.name} was deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  function handleSaved(saved: DealerRecord, created: boolean) {
    setDealers((current) =>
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
      <DealershipEditor
        key={editor === "new" ? "new" : editor.id}
        dealer={editor === "new" ? null : editor}
        onCancel={() => setEditor(null)}
        onSaved={handleSaved}
      />
    );
  }

  const totalFields = DEALER_VISIBILITY_FIELDS.length;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Supplier directory</p>
          <h1 className={styles.pageTitle}>Dealerships</h1>
          <p className={styles.pageLead}>
            Add manufacturing dealers and industrial suppliers, list the
            companies and brands they work with, and choose which details
            appear on the public directory. Dealer name is always public;
            every other field can be shown or hidden.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/dealerships"
            target="_blank"
            rel="noreferrer"
            className={styles.buttonSecondary}
          >
            <DealerIcon />
            View directory
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setEditor("new")}
          >
            <PlusIcon />
            New dealership
          </button>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="dealers-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="dealers-table-title" className={styles.pbPanelTitle}>
              Saved dealerships
            </h2>
            <p className={styles.pbPanelCopy}>
              Public dealers are listed at <code>/dealerships</code> with only
              the fields toggled to shown. Hidden fields are stripped before
              the public page is sent to visitors.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready
              ? `${dealers.length} ${dealers.length === 1 ? "dealer" : "dealers"}`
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
            Loading dealerships…
          </p>
        ) : error ? (
          <div className={`${styles.workspaceError} ${styles.pbError}`} role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadDealers()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : dealers.length ? (
          <div className={styles.pbTableWrap}>
            <table className={`${styles.pbTable} ${dealerStyles.managerTable}`}>
              <thead>
                <tr>
                  <th scope="col">Dealer &amp; company</th>
                  <th scope="col">Companies represented</th>
                  <th scope="col">Public fields</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dealers.map((record) => {
                  const busy = deletingId === record.id;
                  const shownCount = visibleFieldCount(record);
                  const allShown = shownCount === totalFields;

                  return (
                    <tr key={record.id} aria-busy={busy}>
                      <td>
                        <button
                          type="button"
                          className={dealerStyles.dealerNameButton}
                          onClick={() => setEditor(record)}
                        >
                          <strong>{record.name}</strong>
                          <span>
                            {record.companyName || "No company name"}
                          </span>
                        </button>
                      </td>
                      <td>
                        <div
                          className={dealerStyles.brandCell}
                          title={
                            record.brands.length
                              ? record.brands.join(", ")
                              : undefined
                          }
                        >
                          {record.brands.length ? (
                            <div className={dealerStyles.brandChips}>
                              {record.brands.slice(0, 6).map((brand) => (
                                <span
                                  key={brand}
                                  className={dealerStyles.brandChip}
                                >
                                  {brand}
                                </span>
                              ))}
                              {record.brands.length > 6 ? (
                                <span className={dealerStyles.brandMore}>
                                  +{record.brands.length - 6} more
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className={dealerStyles.mutedText}>
                              No companies added
                            </span>
                          )}
                          <span className={dealerStyles.brandMeta}>
                            {record.brands.length}{" "}
                            {record.brands.length === 1 ? "brand" : "brands"} ·{" "}
                            {record.categories.length}{" "}
                            {record.categories.length === 1
                              ? "specialty"
                              : "specialties"}{" "}
                            · Supply: {supplyRangeSummary(record)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`${dealerStyles.coveragePill} ${
                            allShown ? "" : dealerStyles.coveragePillPartial
                          }`}
                          title={
                            allShown
                              ? "All optional fields are shown publicly"
                              : "Some optional fields are hidden"
                          }
                        >
                          {allShown ? <EyeIcon /> : <EyeOffIcon />}
                          {shownCount} of {totalFields} optional fields
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.pbStatus} ${dealerStatusClass(
                            record.status
                          )}`}
                        >
                          {DEALER_STATUS_LABELS[record.status]}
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
                            className={`${styles.pbAction} ${styles.pbPreviewAction}`}
                            onClick={() => setEditor(record)}
                            aria-label={`Edit ${record.name}`}
                            title="Edit dealership"
                          >
                            <BuilderIcon />
                            Edit
                          </button>
                          {record.status === "public" ? (
                            <Link
                              href={dealerProfilePath(record)}
                              target="_blank"
                              rel="noreferrer"
                              className={styles.pbAction}
                              aria-label={`View public listing for ${record.name}`}
                              title="Open public listing"
                            >
                              <ArrowUpRightIcon />
                              View
                            </Link>
                          ) : (
                            <span
                              className={`${styles.pbAction} ${styles.summitOffline}`}
                              title="Only public dealerships appear in the directory"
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
                            title="Delete dealership"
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
              <DealerIcon />
            </span>
            <strong>No dealerships yet</strong>
            <p>
              Add a manufacturing dealer or industrial supplier, list the
              brands it represents, and decide which contact and company
              details are shown publicly.
            </p>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={() => setEditor("new")}
            >
              <PlusIcon />
              New dealership
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
