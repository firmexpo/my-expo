"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CountryInfo } from "@/lib/countries";
import styles from "./summits-index.module.css";

export type SummitIndexEvent = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  summary: string;
  dateLabel: string;
  dateKicker: string;
  startDate?: string;
  location: string;
  venue?: string;
  country?: string;
  countryCode?: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  tags: string[];
  publishedAt?: string;
};

type SummitsExplorerProps = {
  events: SummitIndexEvent[];
  detectedCountry: CountryInfo | null;
};

const PAGE_SIZE = 3;

function parseEventDate(value?: string): number {
  if (!value) return Number.POSITIVE_INFINITY;
  const time = Date.parse(value);
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

function isEventInCountry(
  event: SummitIndexEvent,
  country: CountryInfo | null
): boolean {
  if (!country) return false;
  if (
    event.countryCode &&
    event.countryCode.toUpperCase() === country.code.toUpperCase()
  ) {
    return true;
  }
  return (
    Boolean(event.country) &&
    event.country?.trim().toLowerCase() === country.name.trim().toLowerCase()
  );
}

function compareSummitEvents(
  a: SummitIndexEvent,
  b: SummitIndexEvent,
  detectedCountry: CountryInfo | null
): number {
  const aLocal = isEventInCountry(a, detectedCountry);
  const bLocal = isEventInCountry(b, detectedCountry);
  if (aLocal !== bLocal) return aLocal ? -1 : 1;

  const aStart = parseEventDate(a.startDate);
  const bStart = parseEventDate(b.startDate);
  if (aStart !== bStart) return aStart < bStart ? -1 : 1;

  const aPublished = parseEventDate(a.publishedAt);
  const bPublished = parseEventDate(b.publishedAt);
  if (aPublished !== bPublished) return aPublished > bPublished ? -1 : 1;

  return a.title.localeCompare(b.title);
}

function getCountryKey(event: SummitIndexEvent): string {
  return (
    event.countryCode?.trim().toUpperCase() ||
    event.country?.trim().toLowerCase() ||
    ""
  );
}

function getPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages,
  ];
}

export default function SummitsExplorer({
  events,
  detectedCountry,
}: SummitsExplorerProps) {
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [page, setPage] = useState(1);

  const orderedEvents = useMemo(
    () =>
      [...events].sort((a, b) =>
        compareSummitEvents(a, b, detectedCountry)
      ),
    [events, detectedCountry]
  );

  const countryOptions = useMemo(() => {
    const options = new Map<string, string>();
    for (const event of orderedEvents) {
      const key = getCountryKey(event);
      if (!key || !event.country || options.has(key)) continue;
      options.set(key, event.country);
    }
    return Array.from(options, ([value, label]) => ({ value, label })).sort(
      (a, b) => a.label.localeCompare(b.label)
    );
  }, [orderedEvents]);

  const searchTokens = useMemo(
    () =>
      search
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [search]
  );

  const filteredEvents = useMemo(() => {
    return orderedEvents.filter((event) => {
      if (countryFilter !== "all" && getCountryKey(event) !== countryFilter) {
        return false;
      }
      if (searchTokens.length === 0) return true;

      const searchable = [
        event.title,
        event.subtitle ?? "",
        event.summary,
        event.dateLabel,
        event.dateKicker,
        event.location,
        event.venue ?? "",
        event.country ?? "",
        event.countryCode ?? "",
        event.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return searchTokens.every((token) => searchable.includes(token));
    });
  }, [orderedEvents, countryFilter, searchTokens]);

  const detectedMatchCount = useMemo(
    () =>
      orderedEvents.filter((event) =>
        isEventInCountry(event, detectedCountry)
      ).length,
    [orderedEvents, detectedCountry]
  );

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const pageItems = getPaginationItems(currentPage, totalPages);

  const selectedCountryLabel =
    countryFilter === "all"
      ? null
      : countryOptions.find((option) => option.value === countryFilter)?.label ??
        countryFilter;

  const hasActiveFilters =
    search.trim().length > 0 || countryFilter !== "all";

  let detectedHint: string | null = null;
  if (detectedCountry) {
    const detectedKey = detectedCountry.code.toUpperCase();
    if (countryFilter === "all") {
      detectedHint =
        detectedMatchCount > 0
          ? `Detected location: ${detectedCountry.name}. Events there are shown first.`
          : `Detected location: ${detectedCountry.name}. No events there yet, so summits are sorted by date.`;
    } else if (countryFilter === detectedKey) {
      detectedHint = `Filtered to ${detectedCountry.name}, detected from your location.`;
    }
  }

  const hasSubset = filteredEvents.length !== events.length;
  const resultNoun =
    hasSubset || filteredEvents.length !== 1 ? "summits" : "summit";
  const resultSummaryParts = [
    `${filteredEvents.length}${
      hasSubset ? ` of ${events.length}` : ""
    } ${resultNoun}`,
  ];
  if (selectedCountryLabel) {
    resultSummaryParts.push(`in ${selectedCountryLabel}`);
  }
  if (search.trim()) {
    resultSummaryParts.push(`matching "${search.trim()}"`);
  }

  function clearFilters() {
    setSearch("");
    setCountryFilter("all");
    setPage(1);
  }

  return (
    <section
      id="upcoming"
      className={styles.indexSection}
      aria-labelledby="summit-index-title"
    >
      <div className={styles.indexInner}>
        <div className={styles.indexHeader}>
          <div>
            <p className={styles.sectionKicker}>Upcoming &amp; published</p>
            <h2 id="summit-index-title" className={styles.h2}>
              Find your next <span>summit.</span>
            </h2>
          </div>
          <p className={styles.indexIntro}>
            Search by summit name, city, venue, or theme, filter by country,
            and page through every upcoming and newly published summit.
          </p>
        </div>

        <div className={styles.explorerToolbar}>
          <div className={styles.explorerFields}>
            <label className={styles.searchControl}>
              <span className={styles.controlLabel}>Search summits</span>
              <span className={styles.searchInputWrap}>
                <svg
                  className={styles.searchIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  className={styles.searchInput}
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Summit, city, venue, or topic"
                  autoComplete="off"
                />
              </span>
            </label>

            <label className={styles.filterControl}>
              <span className={styles.controlLabel}>Filter by country</span>
              <select
                className={styles.countrySelect}
                value={countryFilter}
                onChange={(event) => {
                  setCountryFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All countries</option>
                {countryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {hasActiveFilters ? (
              <button
                type="button"
                className={styles.clearButton}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            ) : null}
          </div>

          <div className={styles.explorerMeta}>
            <p className={styles.resultsCount} aria-live="polite">
              {resultSummaryParts.join(" ")}
            </p>
            {detectedHint ? (
              <p className={styles.locationHint}>{detectedHint}</p>
            ) : null}
          </div>
        </div>

        {visibleEvents.length > 0 ? (
          <div className={styles.summitIndexGrid}>
            {visibleEvents.map((summit) => (
              <article key={summit.id} className={styles.summitIndexCard}>
                <Link
                  href={summit.href}
                  className={styles.summitIndexMedia}
                  aria-label={`View details for ${summit.title}`}
                >
                  <img
                    src={summit.image}
                    alt={summit.imageAlt}
                    width={summit.imageWidth}
                    height={summit.imageHeight}
                    loading="lazy"
                  />
                  <span className={styles.summitIndexDate}>
                    {summit.dateLabel}
                  </span>
                  {isEventInCountry(summit, detectedCountry) ? (
                    <span className={styles.summitIndexPriority}>
                      Your country
                    </span>
                  ) : null}
                </Link>

                <div className={styles.summitIndexBody}>
                  <p className={styles.summitIndexKicker}>
                    {summit.dateKicker}
                  </p>
                  <h3>
                    <Link href={summit.href}>{summit.title}</Link>
                  </h3>
                  {summit.subtitle ? (
                    <p className={styles.summitIndexSubtitle}>
                      {summit.subtitle}
                    </p>
                  ) : null}
                  <p className={styles.summitIndexBodyText}>
                    {summit.summary}
                  </p>

                  <div className={styles.summitIndexMeta}>
                    <span>{summit.location}</span>
                    {summit.venue ? <span>{summit.venue}</span> : null}
                  </div>

                  {summit.tags.length > 0 ? (
                    <ul className={styles.summitIndexTags}>
                      {summit.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  ) : null}

                  <div className={styles.summitIndexFooter}>
                    <Link href={summit.href} className={styles.summitIndexLink}>
                      View summit details <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.sectionKicker}>No results</p>
            <h3>No summits match those filters.</h3>
            <p>
              Try a different search term or choose another country to see every
              listed summit.
            </p>
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearFilters}
            >
              Clear search &amp; filters
            </button>
          </div>
        )}

        {totalPages > 1 ? (
          <nav className={styles.pagination} aria-label="Summit pagination">
            <button
              type="button"
              className={styles.pageButton}
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            <div className={styles.pageNumbers}>
              {pageItems.map((item, index) =>
                item === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    className={styles.pageEllipsis}
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={`${styles.pageButton} ${
                      item === currentPage ? styles.pageButtonActive : ""
                    }`}
                    onClick={() => setPage(item)}
                    aria-current={item === currentPage ? "page" : undefined}
                    aria-label={`Page ${item}`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className={styles.pageButton}
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
