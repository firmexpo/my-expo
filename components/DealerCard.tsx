"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  DEALER_SUPPLY_RANGE_LABELS,
  DEALER_SUPPLY_REGION_LABELS,
  dealerInitials,
  dealerProfilePath,
  type PublicDealer,
} from "@/lib/dealers";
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
  const [imageOpen, setImageOpen] = useState(false);
  const closeImage = useCallback(() => setImageOpen(false), []);
  const profilePath = dealerProfilePath(dealer);
  const brands = dealer.brands ?? [];
  const categories = dealer.categories ?? [];
  const shownCategories = categories.slice(0, MAX_CATEGORIES);
  const shownBrands = brands.slice(0, MAX_BRANDS);
  const hiddenCategories = categories.length - shownCategories.length;
  const hiddenBrands = brands.length - shownBrands.length;
  const supplyRangeLabel = dealer.supplyRange
    ? DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange]
    : "";
  const supplyRegionLabels =
    dealer.supplyRange === "selected_region"
      ? (dealer.supplyRegions ?? []).map(
          (region) => DEALER_SUPPLY_REGION_LABELS[region],
        )
      : [];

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
              <h3>
                <Link href={profilePath} className={styles.identityLink}>
                  {dealer.name}
                </Link>
              </h3>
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
                  <span className={styles.tagLabel}>
                    {supplyRegionLabels.length
                      ? "Regions served"
                      : "Supply range"}
                  </span>
                  {supplyRegionLabels.length ? (
                    supplyRegionLabels.map((regionLabel) => (
                      <span key={regionLabel} className={styles.supplyChip}>
                        {regionLabel}
                      </span>
                    ))
                  ) : (
                    <span className={styles.supplyChip}>{supplyRangeLabel}</span>
                  )}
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
            <Link
              href={profilePath}
              className={styles.detailsButton}
              aria-label={`View supplier profile for ${dealer.name}`}
            >
              View profile <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </article>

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
