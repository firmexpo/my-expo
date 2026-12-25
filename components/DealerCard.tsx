"use client";

import { useCallback, useState } from "react";
import {
  DEALER_SUPPLY_RANGE_LABELS,
  dealerInitials,
  type PublicDealer,
} from "@/lib/dealers";
import DealerDetailOverlay from "./DealerDetailOverlay";
import DealerImageLightbox from "./DealerImageLightbox";
import styles from "./DealerCard.module.css";

const MAX_CATEGORIES = 3;
const MAX_BRANDS = 4;

function EyeIcon() {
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
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function DealerCard({
  dealer,
  layout = "card",
}: {
  dealer: PublicDealer;
  layout?: "card" | "row";
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const closeDetails = useCallback(() => setDetailsOpen(false), []);
  const closeImage = useCallback(() => setImageOpen(false), []);
  const brands = dealer.brands ?? [];
  const categories = dealer.categories ?? [];
  const shownCategories = categories.slice(0, MAX_CATEGORIES);
  const shownBrands = brands.slice(0, MAX_BRANDS);
  const hiddenCategories = categories.length - shownCategories.length;
  const hiddenBrands = brands.length - shownBrands.length;
  const supplyRangeLabel = dealer.supplyRange
    ? DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange]
    : "";

  return (
    <>
      <article
        className={
          layout === "row" ? `${styles.card} ${styles.cardRow}` : styles.card
        }
        id={`dealer-${dealer.id}`}
      >
        {dealer.coverImageUrl ? (
          <div className={styles.coverMedia}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dealer.coverImageUrl}
              alt={`Cover image for ${dealer.name}`}
              loading="lazy"
            />
            <button
              type="button"
              className={styles.eyeButton}
              onClick={() => setImageOpen(true)}
              aria-label={`View full cover image for ${dealer.name}`}
              aria-haspopup="dialog"
              title="View full image"
            >
              <EyeIcon />
            </button>
          </div>
        ) : (
          <div className={styles.coverFallback}>
            <span className={styles.coverMonogram} aria-hidden="true">
              {dealerInitials(dealer.name)}
            </span>
            <span className={styles.coverLabel}>Dealership listing</span>
          </div>
        )}

        <div className={styles.body}>
          <header className={styles.identity}>
            {dealer.logoUrl ? (
              <div className={styles.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dealer.logoUrl}
                  alt={`${dealer.name} logo`}
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className={styles.identityCopy}>
              <h3>{dealer.name}</h3>
              {dealer.companyName ? (
                <p className={styles.company}>{dealer.companyName}</p>
              ) : null}
            </div>
          </header>

          {dealer.description ? (
            <p className={styles.description}>{dealer.description}</p>
          ) : null}

          {supplyRangeLabel || shownCategories.length || shownBrands.length ? (
            <div className={styles.tags}>
              {supplyRangeLabel ? (
                <div className={styles.tagRow}>
                  <span className={styles.tagLabel}>Supply range</span>
                  <span className={styles.supplyChip}>{supplyRangeLabel}</span>
                </div>
              ) : null}

              {shownCategories.length ? (
                <div className={styles.tagRow}>
                  <span className={styles.tagLabel}>Specialties</span>
                  {shownCategories.map((category) => (
                    <span key={category} className={styles.categoryChip}>
                      {category}
                    </span>
                  ))}
                  {hiddenCategories > 0 ? (
                    <span className={styles.moreChip}>
                      +{hiddenCategories} more
                    </span>
                  ) : null}
                </div>
              ) : null}

              {shownBrands.length ? (
                <div className={styles.tagRow}>
                  <span className={styles.tagLabel}>Brands</span>
                  {shownBrands.map((brand) => (
                    <span key={brand} className={styles.brandChip}>
                      {brand}
                    </span>
                  ))}
                  {hiddenBrands > 0 ? (
                    <span className={styles.moreChip}>
                      +{hiddenBrands} more
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className={styles.cardFooter}>
            <button
              type="button"
              className={styles.detailsButton}
              onClick={() => setDetailsOpen(true)}
              aria-haspopup="dialog"
              aria-label={`View details for ${dealer.name}`}
            >
              View details <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </article>

      {detailsOpen ? (
        <DealerDetailOverlay dealer={dealer} onClose={closeDetails} />
      ) : null}

      {imageOpen && dealer.coverImageUrl ? (
        <DealerImageLightbox
          imageUrl={dealer.coverImageUrl}
          dealerName={dealer.name}
          onClose={closeImage}
        />
      ) : null}
    </>
  );
}
