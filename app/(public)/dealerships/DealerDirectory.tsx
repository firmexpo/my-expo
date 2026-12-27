"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DealerCard from "@/components/DealerCard";
import {
  DEALER_SUPPLY_RANGE_LABELS,
  DEALER_SUPPLY_REGION_LABELS,
  dealerInitials,
  type PublicDealer,
} from "@/lib/dealers";
import { site } from "@/lib/site";
import styles from "./dealerships.module.css";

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

function dealerCountry(address?: string): string {
  if (!address) return "";
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts[parts.length - 1] : "";
}

export default function DealerDirectory({
  dealers,
}: {
  dealers: PublicDealer[];
}) {
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState(ALL);
  const [specialty, setSpecialty] = useState(ALL);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isMobile, setIsMobile] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<string | null>(null);

  const brandOptions = useMemo(
    () => collectOptions(dealers.flatMap((dealer) => dealer.brands ?? [])),
    [dealers],
  );
  const specialtyOptions = useMemo(
    () => collectOptions(dealers.flatMap((dealer) => dealer.categories ?? [])),
    [dealers],
  );

  const searchTokens = useMemo(
    () => search.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [search],
  );

  const filteredDealers = useMemo(() => {
    return dealers.filter((dealer) => {
      if (!matchesOption(dealer.brands, brand)) return false;
      if (!matchesOption(dealer.categories, specialty)) return false;
      if (searchTokens.length === 0) return true;

      const searchable = [
        dealer.name,
        dealer.companyName ?? "",
        dealer.supplyRange
          ? DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange]
          : "",
        ...(dealer.supplyRange === "selected_region"
          ? (dealer.supplyRegions ?? []).map(
              (region) => DEALER_SUPPLY_REGION_LABELS[region],
            )
          : []),
        dealer.description ?? "",
        dealer.address ?? "",
        (dealer.brands ?? []).join(" "),
        (dealer.categories ?? []).join(" "),
        (dealer.highlights ?? []).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return searchTokens.every((token) => searchable.includes(token));
    });
  }, [dealers, brand, specialty, searchTokens]);

  const visibleDealers = filteredDealers.slice(0, visibleCount);
  const hasMore = visibleDealers.length < filteredDealers.length;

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
  }, [search, brand, specialty]);

  const scrollToDealerCard = useCallback((id: string) => {
    window.requestAnimationFrame(() => {
      const element = document.getElementById(`dealer-${id}`);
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
    scrollToDealerCard(pendingId);
  }, [visibleCount, scrollToDealerCard]);

  const loadMore = useCallback(() => {
    setVisibleCount((current) =>
      Math.min(current + PAGE_SIZE, filteredDealers.length),
    );
  }, [filteredDealers.length]);

  useEffect(() => {
    if (!isMobile || !hasMore || visibleDealers.length === 0) return;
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
  }, [isMobile, hasMore, loadMore, visibleDealers.length]);

  const hasFilters =
    search.trim().length > 0 || brand !== ALL || specialty !== ALL;

  function clearFilters() {
    setSearch("");
    setBrand(ALL);
    setSpecialty(ALL);
  }

  function jumpToDealer(id: string) {
    const index = filteredDealers.findIndex((dealer) => dealer.id === id);
    if (index < 0) return;
    if (index >= visibleCount) {
      pendingScrollRef.current = id;
      setVisibleCount(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
      return;
    }
    scrollToDealerCard(id);
  }

  const listingWord = filteredDealers.length === 1 ? "dealer" : "dealers";
  const filterNote =
    filteredDealers.length !== dealers.length
      ? ` · ${dealers.length} total`
      : "";

  return (
    <section
      id="directory"
      className={styles.directory}
      aria-labelledby="dealer-directory-title"
    >
      <div className={styles.directoryInner}>
        <div className={styles.indexHeader}>
          <div>
            <p className={styles.sectionKicker}>Supplier &amp; dealer index</p>
            <h2 id="dealer-directory-title" className={styles.h2}>
              Find the right <span>dealer.</span>
            </h2>
          </div>
          <p className={styles.indexIntro}>
            Search by dealer, company, brand, or specialty to find the
            manufacturing and industrial supplier that fits your next project.
          </p>
        </div>

        {dealers.length === 0 ? (
          <div className={styles.emptyState} role="status">
            <p className={styles.sectionKicker}>Directory opening soon</p>
            <h3>No public dealerships are listed yet.</h3>
            <p>
              Manufacturing dealers and industrial suppliers are added here as
              their listings are published. If you supply equipment, parts, or
              services to industry, tell us about your dealership.
            </p>
            <a
              className={styles.primaryButton}
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                "Dealership listing on FirmExpo",
              )}`}
            >
              Suggest a dealership <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <>
            <div className={styles.toolbar}>
              <div className={styles.fields}>
                <label className={styles.searchControl}>
                  <span className={styles.controlLabel}>Search dealers</span>
                  <span className={styles.searchInputWrap}>
                    <SearchIcon />
                    <input
                      className={styles.searchInput}
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Dealer, company, brand, specialty, city..."
                    />
                  </span>
                </label>

                <label className={styles.filterControl}>
                  <span className={styles.controlLabel}>Company / brand</span>
                  <select
                    className={styles.filterSelect}
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                  >
                    <option value={ALL}>All companies &amp; brands</option>
                    {brandOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.filterControl}>
                  <span className={styles.controlLabel}>Specialty</span>
                  <select
                    className={styles.filterSelect}
                    value={specialty}
                    onChange={(event) => setSpecialty(event.target.value)}
                  >
                    <option value={ALL}>All specialties</option>
                    {specialtyOptions.map((option) => (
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
                  Showing {visibleDealers.length} of {filteredDealers.length}{" "}
                  {listingWord}
                  {filterNote}
                </p>
                <p className={styles.resultHint}>
                  Only the details each dealer has chosen to make public are
                  shown here. Open a dealer’s profile for the complete
                  supplier overview.
                </p>
              </div>
            </div>

            {filteredDealers.length > 0 ? (
              <div className={styles.directoryLayout}>
                <div className={styles.directoryMain}>
                  <div className={styles.dealerGrid} id="dealer-grid">
                    {visibleDealers.map((dealer) => (
                      <DealerCard
                        key={dealer.id}
                        dealer={dealer}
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
                          Scroll to load more dealerships
                        </p>
                      ) : (
                        <button
                          type="button"
                          className={styles.loadMoreButton}
                          onClick={loadMore}
                        >
                          Load more dealers{" "}
                          <span className={styles.loadMoreCount}>
                            {filteredDealers.length - visibleDealers.length}{" "}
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
                  aria-label="Quick scroll dealerships"
                >
                  <div className={styles.quickHead}>
                    <p className={styles.quickTitle}>Quick scroll</p>
                    <span className={styles.quickCount}>
                      {filteredDealers.length}{" "}
                      {filteredDealers.length === 1 ? "dealer" : "dealers"}
                    </span>
                  </div>
                  <ol className={styles.quickList}>
                    {filteredDealers.map((dealer) => {
                      const country = dealerCountry(dealer.address);
                      const specialtyLabel =
                        dealer.categories?.[0] ?? "Dealer listing";
                      return (
                        <li key={dealer.id}>
                          <button
                            type="button"
                            className={styles.quickItem}
                            onClick={() => jumpToDealer(dealer.id)}
                            aria-label={`Scroll to ${dealer.name}`}
                          >
                            <span
                              className={styles.quickLogo}
                              aria-hidden="true"
                            >
                              {dealer.logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={dealer.logoUrl}
                                  alt=""
                                  loading="lazy"
                                />
                              ) : (
                                dealerInitials(dealer.name)
                              )}
                            </span>
                            <span className={styles.quickCopy}>
                              <span className={styles.quickName}>
                                {dealer.name}
                              </span>
                              <span className={styles.quickMeta}>
                                {[specialtyLabel, country]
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
                    Jump straight to any dealer in the list.
                  </p>
                </aside>
              </div>
            ) : (
              <div className={styles.emptyState} role="status">
                <p className={styles.sectionKicker}>No matches</p>
                <h3>No dealers match those filters.</h3>
                <p>
                  Try a different company, brand, or specialty, or clear the
                  filters to see every public dealership in the directory.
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
