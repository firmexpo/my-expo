"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  DEALER_SUPPLY_RANGE_LABELS,
  dealerInitials,
  isValidDealerUrl,
  normalizeDealerWebsite,
  type PublicDealer,
} from "@/lib/dealers";
import styles from "./DealerDetailOverlay.module.css";

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3h3l1.6 4.2-2 1.6a15 15 0 0 0 5.6 5.6l1.6-2L21 14v3a2 2 0 0 1-2.2 2A17 17 0 0 1 5 5.2 2 2 0 0 1 7 3Z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.4 4 5.4 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.4-4-9s1.4-6.6 4-9Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5.5-8 11-8 11s-8-5.5-8-11a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function displayWebsite(url: string): string {
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.hostname}${path}`;
  } catch {
    return url;
  }
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function DealerDetailOverlay({
  dealer,
  onClose,
}: {
  dealer: PublicDealer;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      const firstFocusable =
        dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? closeButtonRef.current ?? dialog)?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          !element.hasAttribute("disabled") &&
          element.getAttribute("aria-hidden") !== "true",
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !dialog.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  const website =
    dealer.website && isValidDealerUrl(dealer.website)
      ? normalizeDealerWebsite(dealer.website)
      : "";
  const phoneHref = dealer.phone
    ? `tel:${dealer.phone.replace(/[^\d+]/g, "")}`
    : "";
  const contactPerson = [dealer.contactName, dealer.contactRole]
    .filter(Boolean)
    .join(" · ");
  const brands = dealer.brands ?? [];
  const categories = dealer.categories ?? [];
  const highlights = dealer.highlights ?? [];
  const hasContactDetails = Boolean(
    dealer.email || dealer.phone || website || dealer.address,
  );
  const hasDetails = Boolean(
    dealer.companyName ||
    dealer.supplyRange ||
    contactPerson ||
    dealer.description ||
    brands.length ||
    categories.length ||
    highlights.length ||
    hasContactDetails,
  );
  const titleId = `dealer-detail-title-${dealer.id}`;

  return createPortal(
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close dealer details"
        >
          <CloseIcon />
        </button>

        <div className={styles.scroller}>
          <div className={styles.hero}>
            {dealer.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.heroImage}
                src={dealer.coverImageUrl}
                alt={`Cover image for ${dealer.name}`}
              />
            ) : (
              <div className={styles.heroFallback} aria-hidden="true">
                <span>{dealerInitials(dealer.name)}</span>
              </div>
            )}
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.heroIdentity}>
              {dealer.logoUrl ? (
                <div className={styles.logo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dealer.logoUrl} alt={`${dealer.name} logo`} />
                </div>
              ) : null}
              <div className={styles.identityCopy}>
                <p className={styles.kicker}>Dealership details</p>
                <h2 id={titleId}>{dealer.name}</h2>
                {dealer.companyName ? (
                  <p className={styles.company}>{dealer.companyName}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className={styles.body}>
            {contactPerson || website || dealer.email ? (
              <div className={styles.topRow}>
                {contactPerson ? (
                  <div className={styles.contactPerson}>
                    <p className={styles.sectionLabel}>Contact person</p>
                    <p className={styles.contactNameLine}>
                      {dealer.contactName}
                      {dealer.contactName && dealer.contactRole ? " · " : ""}
                      {dealer.contactRole}
                    </p>
                  </div>
                ) : null}
                {website || dealer.email ? (
                  <div className={styles.actions}>
                    {website ? (
                      <a
                        className={styles.primaryAction}
                        href={website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit website <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                    {dealer.email ? (
                      <a
                        className={styles.secondaryAction}
                        href={`mailto:${dealer.email}?subject=${encodeURIComponent(
                          `Dealership enquiry via FirmExpo — ${dealer.name}`,
                        )}`}
                      >
                        Email dealer
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {dealer.supplyRange ? (
              <section className={styles.section}>
                <h3>Supply range</h3>
                <p className={styles.supplyValue}>
                  {DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange]}
                </p>
              </section>
            ) : null}

            {dealer.description ? (
              <section className={styles.section}>
                <h3>About this dealer</h3>
                <p className={styles.aboutText}>{dealer.description}</p>
              </section>
            ) : null}

            {brands.length || categories.length ? (
              <div className={styles.detailGrid}>
                {brands.length ? (
                  <section className={styles.section}>
                    <h3>Companies represented</h3>
                    <ul className={`${styles.chipList} ${styles.brandList}`}>
                      {brands.map((brand) => (
                        <li key={brand}>{brand}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {categories.length ? (
                  <section className={styles.section}>
                    <h3>Specialties</h3>
                    <ul className={`${styles.chipList} ${styles.categoryList}`}>
                      {categories.map((category) => (
                        <li key={category}>{category}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            ) : null}

            {highlights.length ? (
              <section className={styles.section}>
                <h3>Highlights</h3>
                <ul className={styles.highlightList}>
                  {highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {hasContactDetails ? (
              <section className={styles.section}>
                <h3>Contact details</h3>
                <ul className={styles.contactGrid}>
                  {dealer.email ? (
                    <li>
                      <MailIcon />
                      <a href={`mailto:${dealer.email}`}>{dealer.email}</a>
                    </li>
                  ) : null}
                  {dealer.phone ? (
                    <li>
                      <PhoneIcon />
                      <a href={phoneHref}>{dealer.phone}</a>
                    </li>
                  ) : null}
                  {website ? (
                    <li>
                      <GlobeIcon />
                      <a href={website} target="_blank" rel="noreferrer">
                        {displayWebsite(website)}
                      </a>
                    </li>
                  ) : null}
                  {dealer.address ? (
                    <li>
                      <PinIcon />
                      <span>{dealer.address}</span>
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}

            {!hasDetails ? (
              <p className={styles.emptyNote}>
                This dealer has not published additional details yet. Contact
                FirmExpo for more information.
              </p>
            ) : null}

            <p className={styles.footerNote}>
              Only information this dealer has chosen to publish is shown here.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
