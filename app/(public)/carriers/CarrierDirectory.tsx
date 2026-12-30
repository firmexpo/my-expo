"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CarrierCard from "@/components/CarrierCard";
import {
  CARRIER_COVERAGE_RANGE_LABELS,
  CARRIER_COVERAGE_REGION_LABELS,
  CARRIER_COVERAGE_REGIONS,
  carrierCoverageAreaLabels,
  carrierInitials,
  normalizeCarrierCountries,
  type CarrierCoverageRegion,
  type PublicCarrier,
} from "@/lib/carriers";
import { resolveCountryDisplayName } from "@/lib/countries";
import { site } from "@/lib/site";
import styles from "./carriers.module.css";

const ALL = "all";
const PAGE_SIZE = 6;

function SearchIcon() {
  return (
    <svg
      className={styles.searchIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function collectOptions(values: string[]): string[] {
  const options = new Map<string, string>();
  for (const value of values) {
    const label = value.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (!options.has(key)) options.set(key, label);
  }
  return Array.from(options.values()).sort((a, b) => a.localeCompare(b));
}

function matchesOption(
  values: string[] | undefined,
  selected: string,
): boolean {
  if (selected === ALL) return true;
  const wanted = selected.toLowerCase();
  return (values ?? []).some((value) => value.toLowerCase() === wanted);
}

function carrierCountry(address?: string): string {
  if (!address) return "";
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts[parts.length - 1] : "";
}

export default function CarrierDirectory({
  carriers,
}: {
  carriers: PublicCarrier[];
}) {
  const [search, setSearch] = useState("");
  const [coverage, setCoverage] = useState(ALL);
  const [service, setService] = useState(ALL);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isMobile, setIsMobile] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<string | null>(null);

  const coverageOptions = useMemo(() => {
    const worldwide = carriers.some(
      (carrier) => carrier.coverageRange === "worldwide",
    );
    const regions = CARRIER_COVERAGE_REGIONS.filter((region) =>
      carriers.some((carrier) => carrier.coverageRegions?.includes(region)),
    ).map((region) => ({
      value: region,
      label: CARRIER_COVERAGE_REGION_LABELS[region],
    }));
    const countryCodes = normalizeCarrierCountries(
      carriers.flatMap((carrier) => carrier.coverageCountries ?? []),
    );
    const countries = countryCodes.map((code) => ({
      value: `country:${code}`,
      label: resolveCountryDisplayName(code),
    }));
    return { worldwide, regions, countries };
  }, [carriers]);

  const serviceOptions = useMemo(
    () => collectOptions(carriers.flatMap((carrier) => carrier.services ?? [])),
    [carriers],
  );

  const searchTokens = useMemo(
    () => search.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [search],
  );

  const filteredCarriers = useMemo(() => {
    return carriers.filter((carrier) => {
      if (coverage !== ALL) {
        if (coverage === "worldwide") {
          if (carrier.coverageRange !== "worldwide") return false;
        } else if (coverage.startsWith("country:")) {
          const code = coverage.slice("country:".length);
          if (!(carrier.coverageCountries ?? []).includes(code)) return false;
        } else if (
          !(carrier.coverageRegions ?? []).includes(
            coverage as CarrierCoverageRegion,
          )
        ) {
          return false;
        }
      }
      if (!matchesOption(carrier.services, service)) return false;
      if (searchTokens.length === 0) return true;

      const searchable = [
        carrier.name,
        carrier.coverageRange
          ? CARRIER_COVERAGE_RANGE_LABELS[carrier.coverageRange]
          : "",
        carrierCoverageAreaLabels(carrier).join(" "),
        carrier.description ?? "",
        carrier.address ?? "",
        (carrier.services ?? []).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return searchTokens.every((token) => searchable.includes(token));
    });
  }, [carriers, coverage, service, searchTokens]);

  const visibleCarriers = filteredCarriers.slice(0, visibleCount);
  const hasMore = visibleCarriers.length < filteredCarriers.length;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 980px)");
    const sync = () => setIsMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    pendingScrollRef.current = null;
  }, [search, coverage, service]);

  const scrollToCarrierCard = useCallback((id: string) => {
    window.requestAnimationFrame(() => {
      const element = document.getElementById(`carrier-${id}`);
      if (!element) return;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      element.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  useEffect(() => {
    const pendingId = pendingScrollRef.current;
    if (!pendingId) return;
    pendingScrollRef.current = null;
    scrollToCarrierCard(pendingId);
  }, [visibleCount, scrollToCarrierCard]);

  const loadMore = useCallback(() => {
    setVisibleCount((current) =>
      Math.min(current + PAGE_SIZE, filteredCarriers.length),
    );
  }, [filteredCarriers.length]);

  useEffect(() => {
    if (!isMobile || !hasMore || visibleCarriers.length === 0) return;
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isMobile, hasMore, loadMore, visibleCarriers.length]);

  const hasFilters =
    search.trim().length > 0 || coverage !== ALL || service !== ALL;

  function clearFilters() {
    setSearch("");
    setCoverage(ALL);
    setService(ALL);
  }

  function jumpToCarrier(id: string) {
    const index = filteredCarriers.findIndex((carrier) => carrier.id === id);
    if (index < 0) return;
    if (index >= visibleCount) {
      pendingScrollRef.current = id;
      setVisibleCount(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
      return;
    }
    scrollToCarrierCard(id);
  }

  const listingWord = filteredCarriers.length === 1 ? "carrier" : "carriers";
  const filterNote =
    filteredCarriers.length !== carriers.length
      ? ` · ${carriers.length} total`
      : "";

  return (
    <section
      id="directory"
      className={styles.directory}
      aria-labelledby="carrier-directory-title"
    >
      <div className={styles.directoryInner}>
        <div className={styles.indexHeader}>
          <div>
            <p className={styles.sectionKicker}>Shipping &amp; carrier index</p>
            <h2 id="carrier-directory-title" className={styles.h2}>
              Find the right <span>carrier.</span>
            </h2>
          </div>
          <p className={styles.indexIntro}>
            Search by company, service, or coverage region to find the shipping
            and logistics partner that fits your next shipment.
          </p>
        </div>

        {carriers.length === 0 ? (
          <div className={styles.emptyState} role="status">
            <p className={styles.sectionKicker}>Directory opening soon</p>
            <h3>No public shipping carriers are listed yet.</h3>
            <p>
              Shipping and logistics companies are added here as their listings
              are published. If your company moves freight or supports
              industrial supply chains, tell us about your services.
            </p>
            <a
              className={styles.primaryButton}
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                "Carrier listing on FirmExpo",
              )}`}
            >
              Suggest a carrier <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <>
            <div className={styles.toolbar}>
              <div className={styles.fields}>
                <label className={styles.searchControl}>
                  <span className={styles.controlLabel}>Search carriers</span>
                  <span className={styles.searchInputWrap}>
                    <SearchIcon />
                    <input
                      className={styles.searchInput}
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Carrier, service, country, city..."
                    />
                  </span>
                </label>

                <label className={styles.filterControl}>
                  <span className={styles.controlLabel}>Coverage area</span>
                  <select
                    className={styles.filterSelect}
                    value={coverage}
                    onChange={(event) => setCoverage(event.target.value)}
                  >
                    <option value={ALL}>All coverage areas</option>
                    {coverageOptions.worldwide ? (
                      <option value="worldwide">
                        {CARRIER_COVERAGE_RANGE_LABELS.worldwide}
                      </option>
                    ) : null}
                    {coverageOptions.regions.length ? (
                      <optgroup label="Regions">
                        {coverageOptions.regions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                    {coverageOptions.countries.length ? (
                      <optgroup label="Countries">
                        {coverageOptions.countries.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                  </select>
                </label>

                <label className={styles.filterControl}>
                  <span className={styles.controlLabel}>Service</span>
                  <select
                    className={styles.filterSelect}
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                  >
                    <option value={ALL}>All services</option>
                    {serviceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={clearFilters}
                  disabled={!hasFilters}
                >
                  Clear filters
                </button>
              </div>

              <div className={styles.explorerMeta}>
                <p
                  className={styles.resultsCount}
                  role="status"
                  aria-live="polite"
                >
                  Showing {visibleCarriers.length} of {filteredCarriers.length}{" "}
                  {listingWord}
                  {filterNote}
                </p>
                <p className={styles.resultHint}>
                  Only the details each carrier has chosen to make public are
                  shown here. Open a carrier’s profile for the complete company
                  overview.
                </p>
              </div>
            </div>

            {filteredCarriers.length > 0 ? (
              <div className={styles.directoryLayout}>
                <div className={styles.directoryMain}>
                  <div className={styles.dealerGrid} id="carrier-grid">
                    {visibleCarriers.map((carrier) => (
                      <CarrierCard
                        key={carrier.id}
                        carrier={carrier}
                        layout="row"
                      />
                    ))}
                  </div>

                  {hasMore ? (
                    <div className={styles.loadMoreWrap}>
                      {isMobile ? (
                        <p
                          className={styles.loadMoreStatus}
                          role="status"
                          aria-live="polite"
                        >
                          Scroll to load more carriers
                        </p>
                      ) : (
                        <button
                          type="button"
                          className={styles.loadMoreButton}
                          onClick={loadMore}
                        >
                          Load more carriers{" "}
                          <span className={styles.loadMoreCount}>
                            {filteredCarriers.length - visibleCarriers.length}{" "}
                            remaining
                          </span>
                        </button>
                      )}
                      <div
                        ref={sentinelRef}
                        className={styles.loadSentinel}
                        aria-hidden="true"
                      />
                    </div>
                  ) : null}
                </div>

                <aside
                  className={styles.quickScroll}
                  aria-label="Quick scroll carriers"
                >
                  <div className={styles.quickHead}>
                    <p className={styles.quickTitle}>Quick scroll</p>
                    <span className={styles.quickCount}>
                      {filteredCarriers.length}{" "}
                      {filteredCarriers.length === 1 ? "carrier" : "carriers"}
                    </span>
                  </div>
                  <ol className={styles.quickList}>
                    {filteredCarriers.map((carrier) => {
                      const country = carrierCountry(carrier.address);
                      const serviceLabel =
                        carrier.services?.[0] ?? "Carrier listing";
                      return (
                        <li key={carrier.id}>
                          <button
                            type="button"
                            className={styles.quickItem}
                            onClick={() => jumpToCarrier(carrier.id)}
                            aria-label={`Scroll to ${carrier.name}`}
                          >
                            <span
                              className={styles.quickLogo}
                              aria-hidden="true"
                            >
                              {carrier.logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={carrier.logoUrl}
                                  alt=""
                                  loading="lazy"
                                />
                              ) : (
                                carrierInitials(carrier.name)
                              )}
                            </span>
                            <span className={styles.quickCopy}>
                              <span className={styles.quickName}>
                                {carrier.name}
                              </span>
                              <span className={styles.quickMeta}>
                                {[serviceLabel, country]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  <p className={styles.quickHint}>
                    Jump straight to any carrier in the list.
                  </p>
                </aside>
              </div>
            ) : (
              <div className={styles.emptyState} role="status">
                <p className={styles.sectionKicker}>No matches</p>
                <h3>No carriers match those filters.</h3>
                <p>
                  Try a different coverage region, service, or company, or clear
                  the filters to see every public carrier in the directory.
                </p>
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
