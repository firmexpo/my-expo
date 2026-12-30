"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import styles from "../admin.module.css";
import CarrierEditor from "./CarrierEditor";
import carrierStyles from "./DealershipManager.module.css";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  CarrierIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  TrashIcon,
} from "./AdminIcons";
import { deleteCarrier, fetchCarriers } from "../lib/carrier-api";
import {
  CARRIER_COVERAGE_RANGE_LABELS,
  CARRIER_COVERAGE_REGION_LABELS,
  CARRIER_STATUS_LABELS,
  CARRIER_VISIBILITY_FIELDS,
  carrierCoverageCountryLabels,
  carrierProfilePath,
  type CarrierRecord,
  type CarrierStatus,
} from "@/lib/carriers";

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

function carrierStatusClass(status: CarrierStatus): string {
  return status === "public"
    ? styles.summitStatusPublic
    : styles.summitStatusDraft;
}

function visibleFieldCount(carrier: CarrierRecord): number {
  return CARRIER_VISIBILITY_FIELDS.filter(
    (field) => carrier.visibility[field]
  ).length;
}

function coverageSummary(carrier: CarrierRecord): string {
  const label = CARRIER_COVERAGE_RANGE_LABELS[carrier.coverageRange];
  if (carrier.coverageRange !== "selected_region") {
    return label;
  }
  const areas = [
    ...carrier.coverageRegions.map(
      (region) => CARRIER_COVERAGE_REGION_LABELS[region],
    ),
    ...carrierCoverageCountryLabels(carrier.coverageCountries),
  ];
  return areas.length ? `${label}: ${areas.join(", ")}` : label;
}

export default function CarrierManager() {
  const [carriers, setCarriers] = useState<CarrierRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editor, setEditor] = useState<CarrierRecord | "new" | null>(null);

  const loadCarriers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchCarriers();
      setCarriers(data.items);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCarriers();
  }, [loadCarriers]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleDelete(record: CarrierRecord) {
    if (
      !window.confirm(
        `Delete “${record.name}”? It will be removed from the shipping carrier directory.`
      )
    ) {
      return;
    }

    setDeletingId(record.id);
    setActionError("");
    setNotice("");

    try {
      await deleteCarrier(record.id);
      setCarriers((current) =>
        current.filter((item) => item.id !== record.id)
      );
      setNotice(`${record.name} was deleted.`);
    } catch (caught) {
      setActionError(messageFromError(caught));
    } finally {
      setDeletingId(null);
    }
  }

  function handleSaved(saved: CarrierRecord, created: boolean) {
    setCarriers((current) =>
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
      <CarrierEditor
        key={editor === "new" ? "new" : editor.id}
        carrier={editor === "new" ? null : editor}
        onCancel={() => setEditor(null)}
        onSaved={handleSaved}
      />
    );
  }

  const totalFields = CARRIER_VISIBILITY_FIELDS.length;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Shipping directory</p>
          <h1 className={styles.pageTitle}>Shipping &amp; Carriers</h1>
          <p className={styles.pageLead}>
            Add shipping carriers, freight forwarders, freight brokers, and
            logistics companies, list the services and the regions or
            countries they cover, and choose which details appear on the
            public directory. The company name is always
            public; every other field can be shown or hidden.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/carriers"
            target="_blank"
            rel="noreferrer"
            className={styles.buttonSecondary}
          >
            <CarrierIcon />
            View directory
          </Link>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setEditor("new")}
          >
            <PlusIcon />
            New carrier
          </button>
        </div>
      </header>

      <section className={styles.panel} aria-labelledby="carriers-table-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="carriers-table-title" className={styles.pbPanelTitle}>
              Saved carriers
            </h2>
            <p className={styles.pbPanelCopy}>
              Public carriers are listed at <code>/carriers</code> with only
              the fields toggled to shown. Hidden fields are stripped before
              the public page is sent to visitors.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready
              ? `${carriers.length} ${carriers.length === 1 ? "carrier" : "carriers"}`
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
            Loading shipping carriers…
          </p>
        ) : error ? (
          <div
            className={`${styles.workspaceError} ${styles.pbError}`}
            role="alert"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadCarriers()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : carriers.length ? (
          <div className={styles.pbTableWrap}>
            <table className={`${styles.pbTable} ${carrierStyles.managerTable}`}>
              <thead>
                <tr>
                  <th scope="col">Carrier &amp; coverage</th>
                  <th scope="col">Services</th>
                  <th scope="col">Public fields</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {carriers.map((record) => {
                  const busy = deletingId === record.id;
                  const shownCount = visibleFieldCount(record);
                  const allShown = shownCount === totalFields;

                  return (
                    <tr key={record.id} aria-busy={busy}>
                      <td>
                        <button
                          type="button"
                          className={carrierStyles.dealerNameButton}
                          onClick={() => setEditor(record)}
                        >
                          <strong>{record.name}</strong>
                          <span>{coverageSummary(record)}</span>
                        </button>
                      </td>
                      <td>
                        <div
                          className={carrierStyles.brandCell}
                          title={
                            record.services.length
                              ? record.services.join(", ")
                              : undefined
                          }
                        >
                          {record.services.length ? (
                            <div className={carrierStyles.brandChips}>
                              {record.services.slice(0, 6).map((service) => (
                                <span
                                  key={service}
                                  className={carrierStyles.brandChip}
                                >
                                  {service}
                                </span>
                              ))}
                              {record.services.length > 6 ? (
                                <span className={carrierStyles.brandMore}>
                                  +{record.services.length - 6} more
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className={carrierStyles.mutedText}>
                              No services added
                            </span>
                          )}
                          <span className={carrierStyles.brandMeta}>
                            {record.services.length}{" "}
                            {record.services.length === 1
                              ? "service"
                              : "services"}{" "}
                            · Coverage: {coverageSummary(record)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`${carrierStyles.coveragePill} ${
                            allShown ? "" : carrierStyles.coveragePillPartial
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
                          className={`${styles.pbStatus} ${carrierStatusClass(
                            record.status
                          )}`}
                        >
                          {CARRIER_STATUS_LABELS[record.status]}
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
                            title="Edit carrier"
                          >
                            <BuilderIcon />
                            Edit
                          </button>
                          {record.status === "public" ? (
                            <Link
                              href={carrierProfilePath(record)}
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
                              title="Only public carriers appear in the directory"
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
                            title="Delete carrier"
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
              <CarrierIcon />
            </span>
            <strong>No shipping carriers yet</strong>
            <p>
              Add a shipping carrier, freight forwarder, freight broker, or
              logistics company, list its services and regional or country
              coverage, and decide which contact and company details are shown
              publicly.
            </p>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={() => setEditor("new")}
            >
              <PlusIcon />
              New carrier
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
