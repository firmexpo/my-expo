"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  SHIPPING_QUOTE_CURRENCIES,
  SHIPPING_QUOTE_MODE_LABELS,
  SHIPPING_QUOTE_OFFER_STATUS_LABELS,
  SHIPPING_QUOTE_STATUS_LABELS,
  formatQuoteDate,
  formatQuoteDateTime,
  formatQuoteMoney,
  shippingQuoteCarrierPath,
  type AdminShippingQuoteOfferInput,
  type AdminShippingQuoteRequest,
  type AdminShippingQuoteUpdateInput,
  type PublicCarrierOption,
  type ShippingQuoteCurrency,
  type ShippingQuoteOfferRecord,
  type ShippingQuoteOfferStatus,
  type ShippingQuoteStatus,
} from "@/lib/shipping-quotes";
import {
  createShippingQuoteOffer,
  deleteShippingQuoteOffer,
  deleteShippingQuoteRequest,
  fetchShippingQuotes,
  updateShippingQuoteOffer,
  updateShippingQuoteRequest,
} from "../lib/shipping-quote-api";
import styles from "../admin.module.css";
import manager from "./ShippingQuoteManager.module.css";
import {
  ArrowUpRightIcon,
  CarrierIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  PlusIcon,
  QuoteIcon,
  SaveIcon,
  TrashIcon,
} from "./AdminIcons";

type RequestFilter = "ALL" | ShippingQuoteStatus;

function requestStatusClass(status: ShippingQuoteStatus): string {
  if (status === "OPEN") return styles.statusPill;
  if (status === "AWARDED") {
    return `${styles.statusPill} ${styles.statusPillPending}`;
  }
  return `${styles.statusPill} ${styles.statusPillDraft}`;
}

function offerStatusClass(status: ShippingQuoteOfferStatus): string {
  if (status === "APPROVED" || status === "ACCEPTED") return styles.statusPill;
  if (status === "PENDING") {
    return `${styles.statusPill} ${styles.statusPillPending}`;
  }
  return `${styles.statusPill} ${styles.statusPillDraft}`;
}



export default function ShippingQuoteManager() {
  const [requests, setRequests] = useState<AdminShippingQuoteRequest[]>([]);
  const [carriers, setCarriers] = useState<PublicCarrierOption[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RequestFilter>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const autoExpandedRef = useRef(false);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchShippingQuotes();
      setRequests(data.items);
      setCarriers(data.carriers);
      setReady(true);
      if (!autoExpandedRef.current && data.items.length > 0) {
        autoExpandedRef.current = true;
        setExpandedId((current) => current ?? data.items[0].id);
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load shipping quote requests.",
      );
      setReady(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuotes();
  }, [loadQuotes]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 6500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const summary = useMemo(() => {
    const offers = requests.flatMap((request) => request.offers);
    return {
      open: requests.filter((request) => request.status === "OPEN").length,
      pending: offers.filter((offer) => offer.status === "PENDING").length,
      approved: offers.filter((offer) => offer.status === "APPROVED").length,
      awarded: requests.filter((request) => request.status === "AWARDED").length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const tokens = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return requests.filter((request) => {
      if (filter !== "ALL" && request.status !== filter) return false;
      if (tokens.length === 0) return true;
      const haystack = [
        request.reference,
        request.contactName,
        request.companyName,
        request.email,
        request.originCity,
        request.originCountry,
        request.destinationCity,
        request.destinationCountry,
        request.cargoDescription,
        request.preferredCarrierName ?? "",
        SHIPPING_QUOTE_MODE_LABELS[request.mode],
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [filter, requests, search]);

  function handleUpdated(
    updated: AdminShippingQuoteRequest,
    message: string,
  ) {
    setRequests((current) =>
      current.map((request) =>
        request.id === updated.id ? updated : request,
      ),
    );
    setNotice(message);
  }

  function handleOfferDeleted(requestId: string, offerId: string) {
    setRequests((current) =>
      current.map((request) =>
        request.id === requestId
          ? {
              ...request,
              offers: request.offers.filter((offer) => offer.id !== offerId),
            }
          : request,
      ),
    );
    setNotice("Carrier quote deleted.");
  }

  function handleRequestDeleted(id: string, reference: string) {
    setRequests((current) => current.filter((request) => request.id !== id));
    setExpandedId((current) => (current === id ? null : current));
    setNotice(`Quote request ${reference} and its carrier quotes were deleted.`);
  }

  const hasActiveFilters = filter !== "ALL" || search.trim().length > 0;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Shipping marketplace</p>
          <h1 className={styles.pageTitle}>Shipping Quotes</h1>
          <p className={styles.pageLead}>
            Review incoming quote requests, approve carrier quotes so shippers
            can compare them, record offline rates, and track accepted
            bookings. Carrier quotes stay hidden from the customer until you
            approve them.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/shipping-quotes"
            target="_blank"
            rel="noreferrer"
            className={styles.buttonSecondary}
          >
            <QuoteIcon />
            View public page
          </Link>
          <Link
            href="/shipping-quotes/carriers"
            target="_blank"
            rel="noreferrer"
            className={styles.buttonSecondary}
          >
            <CarrierIcon />
            Carrier quote desk
          </Link>
          <Link
            href="/shipping-quotes#request"
            target="_blank"
            rel="noreferrer"
            className={styles.buttonPrimary}
          >
            <PlusIcon />
            Open quote form
          </Link>
        </div>
      </header>

      <section className={manager.statsGrid} aria-label="Shipping quote overview">
        <div className={manager.statCard}>
          <span className={manager.statLabel}>Open requests</span>
          <strong className={manager.statValue}>{summary.open}</strong>
          <span className={manager.statNote}>Accepting carrier quotes</span>
        </div>
        <div className={manager.statCard}>
          <span className={manager.statLabel}>Quotes to review</span>
          <strong className={manager.statValue}>{summary.pending}</strong>
          <span className={manager.statNote}>Pending approval before display</span>
        </div>
        <div className={manager.statCard}>
          <span className={manager.statLabel}>Approved quotes</span>
          <strong className={manager.statValue}>{summary.approved}</strong>
          <span className={manager.statNote}>Visible on customer pages</span>
        </div>
        <div className={manager.statCard}>
          <span className={manager.statLabel}>Awarded requests</span>
          <strong className={manager.statValue}>{summary.awarded}</strong>
          <span className={manager.statNote}>Accepted by a shipper</span>
        </div>
      </section>

      {notice ? (
        <p className={styles.pbNotice} role="status">
          {notice}
        </p>
      ) : null}

      <section className={styles.panel} aria-labelledby="shipping-quotes-list-title">
        <div className={styles.pbPanelHead}>
          <div>
            <h2 id="shipping-quotes-list-title" className={styles.pbPanelTitle}>
              Quote requests
            </h2>
            <p className={styles.pbPanelCopy}>
              Each request has a public carrier page at{" "}
              <code>/shipping-quotes/carriers/[reference]</code> while it is
              open, plus a private customer link that is generated from the
              request&apos;s tracking token.
            </p>
          </div>
          <span className={styles.panelMeta}>
            {ready
              ? `${requests.length} ${requests.length === 1 ? "request" : "requests"}`
              : "Loading"}
          </span>
        </div>

        <div className={manager.toolbar}>
          <div className={manager.toolbarGrid}>
            <label className={manager.searchField}>
              <span className={manager.label}>Search requests</span>
              <input
                type="search"
                className={manager.input}
                placeholder="Reference, shipper, route, cargo…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className={manager.filterField}>
              <span className={manager.label}>Status</span>
              <select
                className={manager.select}
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as RequestFilter)
                }
              >
                <option value="ALL">All statuses</option>
                <option value="OPEN">Open for quotes</option>
                <option value="AWARDED">Awarded</option>
                <option value="CLOSED">Closed</option>
              </select>
            </label>
            <div className={manager.toolbarActions}>
              {hasActiveFilters ? (
                <button
                  type="button"
                  className={manager.toolbarButton}
                  onClick={() => {
                    setSearch("");
                    setFilter("ALL");
                  }}
                >
                  Clear filters
                </button>
              ) : null}
              <button
                type="button"
                className={manager.toolbarButton}
                onClick={() => void loadQuotes()}
                disabled={loading}
              >
                <ArrowUpRightIcon />
                {loading && ready ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>
          <div className={manager.resultLine}>
            <span>
              Showing {filteredRequests.length} of {requests.length}{" "}
              {requests.length === 1 ? "request" : "requests"}
            </span>
            {summary.open > 0 ? (
              <span>{summary.open} open on the public carrier desk</span>
            ) : null}
          </div>
        </div>

        {!ready ? (
          <p className={styles.pbLoading} role="status">
            Loading shipping quote requests…
          </p>
        ) : error ? (
          <div
            className={`${styles.workspaceError} ${styles.pbError}`}
            role="alert"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadQuotes()}
              disabled={loading}
            >
              Try again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className={manager.emptyState}>
            <h2>No quote requests yet</h2>
            <p>
              Requests submitted through the public shipping quote form will
              appear here with their carrier quotes, customer link, and admin
              controls.
            </p>
            <Link
              href="/shipping-quotes#request"
              target="_blank"
              rel="noreferrer"
              className={styles.buttonPrimary}
            >
              <PlusIcon />
              Open the public quote form
            </Link>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className={manager.emptyState}>
            <h2>No requests match these filters</h2>
            <p>Clear the search or choose another status to see more requests.</p>
            <button
              type="button"
              className={styles.buttonSecondary}
              onClick={() => {
                setSearch("");
                setFilter("ALL");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className={manager.requestList}>
            {filteredRequests.map((request) => (
              <QuoteRequestCard
                key={request.id}
                request={request}
                carriers={carriers}
                expanded={expandedId === request.id}
                onToggle={() =>
                  setExpandedId((current) =>
                    current === request.id ? null : request.id,
                  )
                }
                onUpdated={handleUpdated}
                onOfferDeleted={handleOfferDeleted}
                onDeleted={handleRequestDeleted}
                onNotice={setNotice}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type QuoteRequestCardProps = {
  request: AdminShippingQuoteRequest;
  carriers: PublicCarrierOption[];
  expanded: boolean;
  onToggle: () => void;
  onUpdated: (updated: AdminShippingQuoteRequest, message: string) => void;
  onOfferDeleted: (requestId: string, offerId: string) => void;
  onDeleted: (id: string, reference: string) => void;
  onNotice: (message: string) => void;
};

function QuoteRequestCard({
  request,
  carriers,
  expanded,
  onToggle,
  onUpdated,
  onOfferDeleted,
  onDeleted,
  onNotice,
}: QuoteRequestCardProps) {
  const [draftStatus, setDraftStatus] = useState<ShippingQuoteStatus>(
    request.status,
  );
  const [draftNotes, setDraftNotes] = useState(request.adminNotes);
  const [draftCarrierId, setDraftCarrierId] = useState(
    request.preferredCarrierId ?? "",
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [cardError, setCardError] = useState("");
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [busyOffer, setBusyOffer] = useState<{
    id: string;
    action: string;
  } | null>(null);

  useEffect(() => {
    setDraftStatus(request.status);
    setDraftNotes(request.adminNotes);
    setDraftCarrierId(request.preferredCarrierId ?? "");
  }, [
    request.id,
    request.status,
    request.adminNotes,
    request.preferredCarrierId,
  ]);

  const pendingCount = request.offers.filter(
    (offer) => offer.status === "PENDING",
  ).length;
  const approvedCount = request.offers.filter(
    (offer) => offer.status === "APPROVED",
  ).length;
  const isAwarded = request.status === "AWARDED";

  async function handleSaveRequest() {
    setSaving(true);
    setCardError("");
    try {
      const payload: AdminShippingQuoteUpdateInput = {
        adminNotes: draftNotes.trim(),
        preferredCarrierId: draftCarrierId || null,
      };
      if (!isAwarded && draftStatus !== "AWARDED") {
        payload.status = draftStatus;
      }
      const updated = await updateShippingQuoteRequest(request.id, payload);
      onUpdated(updated, `Request ${request.reference} was updated.`);
    } catch (saveError) {
      setCardError(
        saveError instanceof Error
          ? saveError.message
          : "Could not update this request.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRequest() {
    if (
      !window.confirm(
        `Delete request ${request.reference} and all ${request.offers.length} carrier ${
          request.offers.length === 1 ? "quote" : "quotes"
        }? This cannot be undone.`,
      )
    ) {
      return;
    }
    setDeleting(true);
    setCardError("");
    try {
      await deleteShippingQuoteRequest(request.id);
      onDeleted(request.id, request.reference);
    } catch (deleteError) {
      setCardError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this request.",
      );
    } finally {
      setDeleting(false);
    }
  }

  async function handleOfferStatus(
    offer: ShippingQuoteOfferRecord,
    status: ShippingQuoteOfferStatus,
  ) {
    if (
      status === "ACCEPTED" &&
      !window.confirm(
        `Mark ${offer.companyName}'s quote of ${formatQuoteMoney(
          offer.amount,
          offer.currency,
        )} as accepted? This awards request ${request.reference}, declines the other quotes, and locks the request.`,
      )
    ) {
      return;
    }
    setBusyOffer({ id: offer.id, action: status });
    setCardError("");
    try {
      const updated = await updateShippingQuoteOffer(request.id, offer.id, {
        status,
      });
      const message =
        status === "ACCEPTED"
          ? `Quote accepted. Request ${request.reference} is now awarded.`
          : `Quote for ${offer.companyName} marked ${SHIPPING_QUOTE_OFFER_STATUS_LABELS[
              status
            ].toLowerCase()}.`;
      onUpdated(updated, message);
    } catch (offerError) {
      setCardError(
        offerError instanceof Error
          ? offerError.message
          : "Could not update this carrier quote.",
      );
    } finally {
      setBusyOffer(null);
    }
  }

  async function handleDeleteOffer(offer: ShippingQuoteOfferRecord) {
    if (
      !window.confirm(
        `Delete the ${formatQuoteMoney(offer.amount, offer.currency)} quote from ${offer.companyName}?`,
      )
    ) {
      return;
    }
    setBusyOffer({ id: offer.id, action: "delete" });
    setCardError("");
    try {
      await deleteShippingQuoteOffer(request.id, offer.id);
      onOfferDeleted(request.id, offer.id);
    } catch (offerError) {
      setCardError(
        offerError instanceof Error
          ? offerError.message
          : "Could not delete this carrier quote.",
      );
    } finally {
      setBusyOffer(null);
    }
  }

  async function copyPath(path: string, label: string) {
    setCardError("");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      onNotice(`${label} copied to clipboard.`);
    } catch {
      setCardError(
        `Could not copy the ${label.toLowerCase()}. Use the link button to open it instead.`,
      );
    }
  }

  const origin = `${request.originCity}, ${request.originCountry}`;
  const destination = `${request.destinationCity}, ${request.destinationCountry}`;

  return (
    <article className={`${manager.card} ${expanded ? manager.cardOpen : ""}`}>
      <div className={manager.cardHeader}>
        <div className={manager.cardMain}>
          <div className={manager.cardTop}>
            <span className={manager.reference}>{request.reference}</span>
            <span className={requestStatusClass(request.status)}>
              {SHIPPING_QUOTE_STATUS_LABELS[request.status]}
            </span>
            <span className={manager.created}>
              Created {formatQuoteDateTime(request.createdAt)}
            </span>
          </div>
          <div className={manager.routeLine}>
            {origin} → {destination}
          </div>
          <div className={manager.cardMeta}>
            <span>{SHIPPING_QUOTE_MODE_LABELS[request.mode]}</span>
            <span>
              {request.contactName}
              {request.companyName ? ` · ${request.companyName}` : ""}
            </span>
            <span>
              {request.offers.length}{" "}
              {request.offers.length === 1 ? "quote" : "quotes"} ·{" "}
              {pendingCount} pending · {approvedCount} approved
            </span>
            {request.preferredCarrierName ? (
              <span>Preferred: {request.preferredCarrierName}</span>
            ) : null}
          </div>
        </div>
        <div className={manager.cardHeaderActions}>
          <button
            type="button"
            className={styles.pbAction}
            onClick={onToggle}
            aria-expanded={expanded}
          >
            {expanded ? "Hide details" : "Manage request"}
          </button>
        </div>
      </div>

      {expanded ? (
        <div className={manager.cardBody}>
          {cardError ? (
            <p className={manager.cardError} role="alert">
              {cardError}
            </p>
          ) : null}

          <div className={manager.detailGrid}>
            <div className={manager.panelBlock}>
              <div className={manager.blockHead}>
                <div>
                  <h3 className={manager.blockTitle}>Shipment &amp; shipper</h3>
                  <p className={manager.blockCopy}>
                    Contact details are only shown on the private customer page,
                    never on the public carrier desk.
                  </p>
                </div>
                <div className={manager.linkRow}>
                  <button
                    type="button"
                    className={manager.linkButton}
                    onClick={() =>
                      void copyPath(request.trackingPath, "Customer quote link")
                    }
                  >
                    <CopyIcon />
                    Copy customer link
                  </button>
                  <a
                    href={request.trackingPath}
                    target="_blank"
                    rel="noreferrer"
                    className={manager.linkAnchor}
                  >
                    <ArrowUpRightIcon />
                    Open customer page
                  </a>
                  <button
                    type="button"
                    className={manager.linkButton}
                    onClick={() =>
                      void copyPath(
                        shippingQuoteCarrierPath(request.reference),
                        "Carrier quote link",
                      )
                    }
                  >
                    <CopyIcon />
                    Copy carrier link
                  </button>
                </div>
              </div>

              <dl className={manager.infoGrid}>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Contact</dt>
                  <dd className={manager.infoValue}>{request.contactName}</dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Company</dt>
                  <dd className={manager.infoValue}>
                    {request.companyName || "Not provided"}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Email</dt>
                  <dd className={manager.infoValue}>
                    <a href={`mailto:${request.email}`}>{request.email}</a>
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Phone</dt>
                  <dd className={manager.infoValue}>
                    {request.phone ? (
                      <a href={`tel:${request.phone}`}>{request.phone}</a>
                    ) : (
                      "Not provided"
                    )}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Mode</dt>
                  <dd className={manager.infoValue}>
                    {SHIPPING_QUOTE_MODE_LABELS[request.mode]}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Preferred carrier</dt>
                  <dd className={manager.infoValue}>
                    {request.preferredCarrierName ?? "No preference"}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Origin</dt>
                  <dd className={manager.infoValue}>
                    {request.originCity}, {request.originCountry}
                    {request.originPostalCode
                      ? ` ${request.originPostalCode}`
                      : ""}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Destination</dt>
                  <dd className={manager.infoValue}>
                    {request.destinationCity}, {request.destinationCountry}
                    {request.destinationPostalCode
                      ? ` ${request.destinationPostalCode}`
                      : ""}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Ready date</dt>
                  <dd className={manager.infoValue}>
                    {formatQuoteDate(request.readyDate)}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Target delivery</dt>
                  <dd className={manager.infoValue}>
                    {formatQuoteDate(request.targetDeliveryDate)}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Weight</dt>
                  <dd className={manager.infoValue}>
                    {request.weightKg !== null
                      ? `${request.weightKg.toLocaleString("en-US")} kg`
                      : "Not provided"}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Volume</dt>
                  <dd className={manager.infoValue}>
                    {request.volumeCbm !== null
                      ? `${request.volumeCbm.toLocaleString("en-US")} cbm`
                      : "Not provided"}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Pallets</dt>
                  <dd className={manager.infoValue}>
                    {request.palletCount !== null
                      ? request.palletCount.toLocaleString("en-US")
                      : "Not provided"}
                  </dd>
                </div>
                <div className={manager.infoItem}>
                  <dt className={manager.infoLabel}>Incoterms</dt>
                  <dd className={manager.infoValue}>
                    {request.incoterms || "Not provided"}
                  </dd>
                </div>
                <div className={`${manager.infoItem} ${manager.infoWide}`}>
                  <dt className={manager.infoLabel}>Cargo</dt>
                  <dd className={manager.infoValue}>
                    {request.cargoDescription}
                  </dd>
                </div>
                {request.notes ? (
                  <div className={`${manager.infoItem} ${manager.infoWide}`}>
                    <dt className={manager.infoLabel}>Shipping notes</dt>
                    <dd className={manager.infoValue}>{request.notes}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className={manager.adminPanel}>
              <div>
                <h3 className={manager.adminTitle}>Request controls</h3>
                <p className={manager.adminHint}>
                  {isAwarded
                    ? "This request is awarded and locked. Reopen is disabled; you can still update notes or the preferred carrier."
                    : "Close a request to stop new carrier quotes, or reopen it to accept quotes again."}
                </p>
              </div>
              <div className={manager.controlGrid}>
                <label className={manager.field}>
                  <span className={manager.label}>Request status</span>
                  <select
                    className={manager.select}
                    value={draftStatus}
                    disabled={isAwarded || saving}
                    onChange={(event) =>
                      setDraftStatus(event.target.value as ShippingQuoteStatus)
                    }
                  >
                    {isAwarded ? (
                      <option value="AWARDED">Awarded (locked)</option>
                    ) : (
                      <>
                        <option value="OPEN">Open for quotes</option>
                        <option value="CLOSED">Closed</option>
                      </>
                    )}
                  </select>
                </label>
                <label className={manager.field}>
                  <span className={manager.label}>Preferred carrier</span>
                  <select
                    className={manager.select}
                    value={draftCarrierId}
                    disabled={saving}
                    onChange={(event) => setDraftCarrierId(event.target.value)}
                  >
                    <option value="">No preference / all carriers</option>
                    {carriers.map((carrier) => (
                      <option key={carrier.id} value={carrier.id}>
                        {carrier.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={`${manager.field} ${manager.fieldWide}`}>
                  <span className={manager.label}>Internal admin notes</span>
                  <textarea
                    className={manager.textarea}
                    rows={4}
                    maxLength={3000}
                    value={draftNotes}
                    disabled={saving}
                    placeholder="Notes for the admin team. These are never shown publicly."
                    onChange={(event) => setDraftNotes(event.target.value)}
                  />
                </label>
              </div>
              <div className={manager.actionsRow}>
                <button
                  type="button"
                  className={styles.buttonPrimary}
                  onClick={() => void handleSaveRequest()}
                  disabled={saving || deleting}
                >
                  <SaveIcon />
                  {saving ? "Saving…" : "Save request"}
                </button>
                <button
                  type="button"
                  className={manager.dangerButton}
                  onClick={() => void handleDeleteRequest()}
                  disabled={saving || deleting}
                >
                  <TrashIcon />
                  {deleting ? "Deleting…" : "Delete request"}
                </button>
              </div>
            </div>
          </div>

          <div className={manager.offersPanel}>
            <div className={manager.offersHead}>
              <div>
                <h3 className={manager.offersTitle}>
                  Carrier quotes ({request.offers.length})
                </h3>
                <p className={manager.offersCopy}>
                  {pendingCount > 0
                    ? `${pendingCount} ${pendingCount === 1 ? "quote is" : "quotes are"} waiting for review. Approved quotes appear on the customer page.`
                    : "Approved quotes appear on the customer page with carrier contact details."}
                </p>
              </div>
              {request.status === "OPEN" ? (
                <button
                  type="button"
                  className={styles.buttonSecondary}
                  onClick={() => setShowAddOffer((current) => !current)}
                >
                  {showAddOffer ? <CloseIcon /> : <PlusIcon />}
                  {showAddOffer ? "Close form" : "Add carrier quote"}
                </button>
              ) : null}
            </div>

            {request.status !== "OPEN" ? (
              <p className={manager.lockedNote}>
                {request.status === "AWARDED"
                  ? "This request has been awarded to a carrier. Quote status actions are locked."
                  : "This request is closed. Reopen it to add or approve carrier quotes."}
              </p>
            ) : null}

            {showAddOffer && request.status === "OPEN" ? (
              <AddCarrierQuoteForm
                requestId={request.id}
                carriers={carriers}
                onCreated={(updated, message) => {
                  setShowAddOffer(false);
                  onUpdated(updated, message);
                }}
                onCancel={() => setShowAddOffer(false)}
              />
            ) : null}

            {request.offers.length === 0 ? (
              <p className={manager.muted}>
                No carrier quotes yet. Carriers can submit through the public
                quote desk, or you can add an offline quote above.
              </p>
            ) : (
              <div className={manager.offerList}>
                {request.offers.map((offer) => {
                  const busy = busyOffer?.id === offer.id;
                  const canManageStatus = request.status === "OPEN";
                  return (
                    <div key={offer.id} className={manager.offerItem}>
                      <div className={manager.offerTop}>
                        <div className={manager.offerWho}>
                          <div className={manager.offerCompanyRow}>
                            <span className={manager.offerCompany}>
                              {offer.companyName}
                            </span>
                            {offer.carrierId ? (
                              <span className={manager.listedBadge}>Directory</span>
                            ) : (
                              <span className={manager.listedBadge}>
                                Offline entry
                              </span>
                            )}
                          </div>
                          <span className={manager.offerContact}>
                            {offer.contactName} ·{" "}
                            <a href={`mailto:${offer.contactEmail}`}>
                              {offer.contactEmail}
                            </a>
                            {offer.contactPhone ? ` · ${offer.contactPhone}` : ""}
                          </span>
                        </div>
                        <div className={manager.offerValue}>
                          <span className={manager.offerAmount}>
                            {formatQuoteMoney(offer.amount, offer.currency)}
                          </span>
                          <span className={offerStatusClass(offer.status)}>
                            {SHIPPING_QUOTE_OFFER_STATUS_LABELS[offer.status]}
                          </span>
                        </div>
                      </div>

                      <div className={manager.offerFacts}>
                        <span>
                          Transit:{" "}
                          {offer.transitDays !== null
                            ? `${offer.transitDays} ${
                                offer.transitDays === 1 ? "day" : "days"
                              }`
                            : "Not stated"}
                        </span>
                        <span>Valid until: {formatQuoteDate(offer.validUntil)}</span>
                        <span>Submitted: {formatQuoteDateTime(offer.createdAt)}</span>
                        {offer.carrierName ? (
                          <span>Directory carrier: {offer.carrierName}</span>
                        ) : null}
                      </div>

                      {offer.details ? (
                        <p className={manager.offerDetails}>{offer.details}</p>
                      ) : null}
                      {offer.adminNotes ? (
                        <p className={manager.offerAdminNote}>
                          Internal note: {offer.adminNotes}
                        </p>
                      ) : null}

                      <div className={manager.offerBottom}>
                        <span className={offerStatusClass(offer.status)}>
                          {SHIPPING_QUOTE_OFFER_STATUS_LABELS[offer.status]}
                        </span>
                        <div className={manager.offerActions}>
                          {canManageStatus && offer.status === "PENDING" ? (
                            <>
                              <button
                                type="button"
                                className={`${manager.offerAction} ${manager.actionApprove}`}
                                disabled={busy}
                                onClick={() =>
                                  void handleOfferStatus(offer, "APPROVED")
                                }
                              >
                                <CheckIcon />
                                {busy && busyOffer?.action === "APPROVED"
                                  ? "Approving…"
                                  : "Approve"}
                              </button>
                              <button
                                type="button"
                                className={`${manager.offerAction} ${manager.actionDecline}`}
                                disabled={busy}
                                onClick={() =>
                                  void handleOfferStatus(offer, "DECLINED")
                                }
                              >
                                <CloseIcon />
                                {busy && busyOffer?.action === "DECLINED"
                                  ? "Declining…"
                                  : "Decline"}
                              </button>
                            </>
                          ) : null}
                          {canManageStatus && offer.status === "APPROVED" ? (
                            <>
                              <button
                                type="button"
                                className={`${manager.offerAction} ${manager.actionAccept}`}
                                disabled={busy}
                                onClick={() =>
                                  void handleOfferStatus(offer, "ACCEPTED")
                                }
                              >
                                <CheckIcon />
                                {busy && busyOffer?.action === "ACCEPTED"
                                  ? "Awarding…"
                                  : "Mark accepted"}
                              </button>
                              <button
                                type="button"
                                className={`${manager.offerAction} ${manager.actionDecline}`}
                                disabled={busy}
                                onClick={() =>
                                  void handleOfferStatus(offer, "DECLINED")
                                }
                              >
                                <CloseIcon />
                                {busy && busyOffer?.action === "DECLINED"
                                  ? "Declining…"
                                  : "Decline"}
                              </button>
                            </>
                          ) : null}
                          {canManageStatus && offer.status === "DECLINED" ? (
                            <button
                              type="button"
                              className={`${manager.offerAction} ${manager.actionApprove}`}
                              disabled={busy}
                              onClick={() =>
                                void handleOfferStatus(offer, "APPROVED")
                              }
                            >
                              <CheckIcon />
                              {busy && busyOffer?.action === "APPROVED"
                                ? "Approving…"
                                : "Approve"}
                            </button>
                          ) : null}
                          {offer.status !== "ACCEPTED" ? (
                            <button
                              type="button"
                              className={`${manager.offerAction} ${manager.actionDelete}`}
                              disabled={busy}
                              onClick={() => void handleDeleteOffer(offer)}
                            >
                              <TrashIcon />
                              {busy && busyOffer?.action === "delete"
                                ? "Deleting…"
                                : "Delete"}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </article>
  );
}

type AddCarrierQuoteFormProps = {
  requestId: string;
  carriers: PublicCarrierOption[];
  onCreated: (updated: AdminShippingQuoteRequest, message: string) => void;
  onCancel: () => void;
};

function AddCarrierQuoteForm({
  requestId,
  carriers,
  onCreated,
  onCancel,
}: AddCarrierQuoteFormProps) {
  const [carrierId, setCarrierId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<ShippingQuoteCurrency>("USD");
  const [transitDays, setTransitDays] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"PENDING" | "APPROVED">("APPROVED");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!carrierId && !companyName.trim()) {
      setFormError(
        "Select a listed carrier or enter the carrier company name.",
      );
      return;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Enter a valid quote amount greater than zero.");
      return;
    }
    let transitDaysValue: number | null = null;
    if (transitDays.trim()) {
      const parsedTransit = Number(transitDays);
      if (
        !Number.isFinite(parsedTransit) ||
        !Number.isInteger(parsedTransit) ||
        parsedTransit < 0
      ) {
        setFormError("Transit days must be a whole number of days.");
        return;
      }
      transitDaysValue = parsedTransit;
    }

    const payload: AdminShippingQuoteOfferInput = {
      carrierId: carrierId || null,
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      amount: numericAmount,
      currency,
      transitDays: transitDaysValue,
      validUntil: validUntil ? new Date(`${validUntil}T00:00:00.000Z`) : null,
      details: details.trim(),
      status,
      adminNotes: adminNotes.trim(),
    };

    setSaving(true);
    try {
      const updated = await createShippingQuoteOffer(requestId, payload);
      onCreated(
        updated,
        status === "PENDING"
          ? "Carrier quote added as pending review."
          : "Carrier quote added and approved for the customer.",
      );
    } catch (createError) {
      setFormError(
        createError instanceof Error
          ? createError.message
          : "Could not add this carrier quote.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className={manager.formCard}
      onSubmit={(event) => void handleSubmit(event)}
    >
      <div>
        <h4 className={manager.offersTitle}>Add offline carrier quote</h4>
        <p className={manager.formHint}>
          Record a rate received by phone or email. Select a directory carrier
          to link the quote, or leave it unlisted and enter the company name.
        </p>
      </div>

      {formError ? (
        <p className={manager.formError} role="alert">
          {formError}
        </p>
      ) : null}

      <div className={manager.formGrid}>
        <label className={manager.field}>
          <span className={manager.label}>Directory carrier (optional)</span>
          <select
            className={manager.select}
            value={carrierId}
            disabled={saving}
            onChange={(event) => setCarrierId(event.target.value)}
          >
            <option value="">Not listed / enter company name</option>
            {carriers.map((carrier) => (
              <option key={carrier.id} value={carrier.id}>
                {carrier.name}
              </option>
            ))}
          </select>
        </label>
        <label className={manager.field}>
          <span className={manager.label}>
            Company name {carrierId ? "(optional)" : ""}
          </span>
          <input
            type="text"
            className={manager.input}
            value={companyName}
            maxLength={200}
            disabled={saving || Boolean(carrierId)}
            placeholder={
              carrierId ? "Uses the selected directory carrier" : "Carrier company"
            }
            onChange={(event) => setCompanyName(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Contact name</span>
          <input
            type="text"
            className={manager.input}
            value={contactName}
            maxLength={160}
            required
            disabled={saving}
            onChange={(event) => setContactName(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Contact email</span>
          <input
            type="email"
            className={manager.input}
            value={contactEmail}
            maxLength={191}
            required
            disabled={saving}
            onChange={(event) => setContactEmail(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Contact phone</span>
          <input
            type="text"
            className={manager.input}
            value={contactPhone}
            maxLength={80}
            disabled={saving}
            onChange={(event) => setContactPhone(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Quote amount</span>
          <input
            type="number"
            className={manager.input}
            value={amount}
            min="0.01"
            step="0.01"
            required
            disabled={saving}
            placeholder="0.00"
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Currency</span>
          <select
            className={manager.select}
            value={currency}
            disabled={saving}
            onChange={(event) =>
              setCurrency(event.target.value as ShippingQuoteCurrency)
            }
          >
            {SHIPPING_QUOTE_CURRENCIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Transit days (optional)</span>
          <input
            type="number"
            className={manager.input}
            value={transitDays}
            min="0"
            step="1"
            disabled={saving}
            placeholder="e.g. 18"
            onChange={(event) => setTransitDays(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Valid until (optional)</span>
          <input
            type="date"
            className={manager.input}
            value={validUntil}
            disabled={saving}
            onChange={(event) => setValidUntil(event.target.value)}
          />
        </label>
        <label className={manager.field}>
          <span className={manager.label}>Visibility</span>
          <select
            className={manager.select}
            value={status}
            disabled={saving}
            onChange={(event) =>
              setStatus(event.target.value as "PENDING" | "APPROVED")
            }
          >
            <option value="APPROVED">Approved — show to shipper</option>
            <option value="PENDING">Pending review — internal only</option>
          </select>
        </label>
        <label className={`${manager.field} ${manager.fieldWide}`}>
          <span className={manager.label}>Quote details</span>
          <textarea
            className={manager.textarea}
            rows={3}
            maxLength={3000}
            value={details}
            disabled={saving}
            placeholder="Rate basis, inclusions, exclusions, schedule…"
            onChange={(event) => setDetails(event.target.value)}
          />
        </label>
        <label className={`${manager.field} ${manager.fieldWide}`}>
          <span className={manager.label}>Internal note (optional)</span>
          <textarea
            className={manager.textarea}
            rows={2}
            maxLength={3000}
            value={adminNotes}
            disabled={saving}
            placeholder="Only visible to admins."
            onChange={(event) => setAdminNotes(event.target.value)}
          />
        </label>
      </div>

      <div className={manager.formActions}>
        <button
          type="button"
          className={styles.buttonSecondary}
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={styles.buttonPrimary}
          disabled={saving}
        >
          <PlusIcon />
          {saving ? "Adding quote…" : "Add carrier quote"}
        </button>
      </div>
    </form>
  );
}
