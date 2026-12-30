"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  CARRIER_COVERAGE_RANGE_LABELS,
  carrierCoverageAreaLabels,
  carrierInitials,
  carrierProfilePath,
  type PublicCarrier,
} from "@/lib/carriers";
import CarrierImageLightbox from "./CarrierImageLightbox";
import styles from "./CarrierCard.module.css";

const MAX_SERVICES = 4;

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

export default function CarrierCard({
  carrier,
  layout = "card",
}: {
  carrier: PublicCarrier;
  layout?: "card" | "row";
}) {
  const [imageOpen, setImageOpen] = useState(false);
  const closeImage = useCallback(() => setImageOpen(false), []);
  const profilePath = carrierProfilePath(carrier);
  const services = carrier.services ?? [];
  const shownServices = services.slice(0, MAX_SERVICES);
  const hiddenServices = services.length - shownServices.length;
  const coverageLabel = carrier.coverageRange
    ? CARRIER_COVERAGE_RANGE_LABELS[carrier.coverageRange]
    : "";
  const coverageAreaLabels = carrierCoverageAreaLabels(carrier);

  return (
    <>
      <article
        className={
          layout === "row" ? `${styles.card} ${styles.cardRow}` : styles.card
        }
        id={`carrier-${carrier.id}`}
      >
        {carrier.coverImageUrl ? (
          <div className={styles.coverMedia}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={carrier.coverImageUrl}
              alt={`Cover image for ${carrier.name}`}
              loading="lazy"
            />
            <button
              type="button"
              className={styles.eyeButton}
              onClick={() => setImageOpen(true)}
              aria-label={`View full cover image for ${carrier.name}`}
              aria-haspopup="dialog"
              title="View full image"
            >
              <EyeIcon />
            </button>
          </div>
        ) : (
          <div className={styles.coverFallback}>
            <span className={styles.coverMonogram} aria-hidden="true">
              {carrierInitials(carrier.name)}
            </span>
            <span className={styles.coverLabel}>Shipping carrier</span>
          </div>
        )}

        <div className={styles.body}>
          <header className={styles.identity}>
            {carrier.logoUrl ? (
              <div className={styles.logo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={carrier.logoUrl}
                  alt={`${carrier.name} logo`}
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className={styles.identityCopy}>
              <h3>
                <Link href={profilePath} className={styles.identityLink}>
                  {carrier.name}
                </Link>
              </h3>
            </div>
          </header>

          {carrier.description ? (
            <p className={styles.description}>{carrier.description}</p>
          ) : null}

          {coverageLabel || shownServices.length ? (
            <div className={styles.tags}>
              {coverageLabel ? (
                <div className={styles.tagRow}>
                  <span className={styles.tagLabel}>
                    {coverageAreaLabels.length
                      ? "Coverage areas"
                      : "Coverage"}
                  </span>
                  {coverageAreaLabels.length ? (
                    coverageAreaLabels.map((areaLabel) => (
                      <span key={areaLabel} className={styles.supplyChip}>
                        {areaLabel}
                      </span>
                    ))
                  ) : (
                    <span className={styles.supplyChip}>{coverageLabel}</span>
                  )}
                </div>
              ) : null}

              {shownServices.length ? (
                <div className={styles.tagRow}>
                  <span className={styles.tagLabel}>Services</span>
                  {shownServices.map((service) => (
                    <span key={service} className={styles.categoryChip}>
                      {service}
                    </span>
                  ))}
                  {hiddenServices > 0 ? (
                    <span className={styles.moreChip}>
                      +{hiddenServices} more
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
              aria-label={`View shipping carrier profile for ${carrier.name}`}
            >
              View profile <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </article>

      {imageOpen && carrier.coverImageUrl ? (
        <CarrierImageLightbox
          imageUrl={carrier.coverImageUrl}
          carrierName={carrier.name}
          onClose={closeImage}
        />
      ) : null}
    </>
  );
}
