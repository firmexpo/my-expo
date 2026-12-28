"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  endDate?: string;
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

const ALL = "all";
const PAGE_SIZE = 3;
const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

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

function getSummitBadge(event: SummitIndexEvent): {
  month: string;
  day: string;
} {
  if (!event.startDate) return { month: "NEW", day: "—" };
  const parsed = new Date(`${event.startDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return { month: "NEW", day: "—" };
  return {
    month: MONTHS[parsed.getUTCMonth()],
    day: String(parsed.getUTCDate()).padStart(2, "0"),
  };
}

export default function SummitsExplorer({
  events,
  detectedCountry,
}: SummitsExplorerProps) {
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState(ALL);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isMobile, setIsMobile] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<string | null>(null);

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
      if (countryFilter !== ALL && getCountryKey(event) !== countryFilter) {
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

  const visibleEvents = filteredEvents.slice(0, visibleCount);
  const hasMore = visibleEvents.length < filteredEvents.length;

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
  }, [search, countryFilter]);

  const scrollToSummitCard = useCallback((id: string) => {
    window.requestAnimationFrame(() => {
      const element = document.getElementById(`summit-${id}`);
      if (!element) return;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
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
    scrollToSummitCard(pendingId);
  }, [visibleCount, scrollToSummitCard]);

  const loadMore = useCallback(() => {
    setVisibleCount((current) =>
      Math.min(current + PAGE_SIZE, filteredEvents.length)
    );
  }, [filteredEvents.length]);

  useEffect(() => {
    if (!isMobile || !hasMore || visibleEvents.length === 0) return;
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "320px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isMobile, hasMore, loadMore, visibleEvents.length]);

  const selectedCountryLabel =
    countryFilter === ALL
      ? null
      : countryOptions.find((option) => option.value === countryFilter)?.label ??
        countryFilter;

  const hasActiveFilters =
    search.trim().length > 0 || countryFilter !== ALL;

  let detectedHint: string | null = null;
  if (detectedCountry) {
    const detectedKey = detectedCountry.code.toUpperCase();
    if (countryFilter === ALL) {
      detectedHint =
        detectedMatchCount > 0
          ? `Detected location: ${detectedCountry.name}. Events there are shown first.`
          : `Detected location: ${detectedCountry.name}. No events there yet, so summits are sorted by date.`;
    } else if (countryFilter === detectedKey) {
      detectedHint = `Filtered to ${detectedCountry.name}, detected from your location.`;
    }
  }

  const hasSubset = filteredEvents.length !== events.length;
  const resultNoun = filteredEvents.length === 1 ? "summit" : "summits";
  const resultSummaryParts = [
    `Showing ${visibleEvents.length} of ${filteredEvents.length} ${resultNoun}${
      hasSubset ? ` · ${events.length} total` : ""
    }`,
  ];
  if (selectedCountryLabel) {
    resultSummaryParts.push(`in ${selectedCountryLabel}`);
  }
  if (search.trim()) {
    resultSummaryParts.push(`matching "${search.trim()}"`);
  }

  function clearFilters() {
    setSearch("");
    setCountryFilter(ALL);
  }

  function jumpToSummit(id: string) {
    const index = filteredEvents.findIndex((event) => event.id === id);
    if (index < 0) return;
    if (index >= visibleCount) {
      pendingScrollRef.current = id;
      setVisibleCount(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
      return;
    }
    scrollToSummitCard(id);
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
            and browse every upcoming and newly published summit.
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
                  onChange={(event) => setSearch(event.target.value)}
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
                onChange={(event) => setCountryFilter(event.target.value)}
              >
                <option value={ALL}>All countries</option>
                {countryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={styles.clearButton}
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Clear filters
            </button>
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

        {filteredEvents.length > 0 ? (
          <div className={styles.directoryLayout}>
            <div className={styles.directoryMain}>
              <div className={styles.summitIndexGrid} id="summit-grid">
                {visibleEvents.map((summit) => (
                  <article
                    key={summit.id}
                    id={`summit-${summit.id}`}
                    className={styles.summitIndexCard}
                  >
                    <Link
                      href={summit.href}
                      className={styles.summitIndexMedia}
                      aria-label={`View details for ${summit.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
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
                        <Link
                          href={summit.href}
                          className={styles.summitIndexLink}
                          aria-label={`View summit details for ${summit.title}`}
                        >
                          View summit details{" "}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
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
                      Scroll to load more summits
                    </p>
                  ) : (
                    <button
                      type="button"
                      className={styles.loadMoreButton}
                      onClick={loadMore}
                    >
                      Load more summits{" "}
                      <span className={styles.loadMoreCount}>
                        {filteredEvents.length - visibleEvents.length} remaining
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
              aria-label="Quick scroll summits"
            >
              <div className={styles.quickHead}>
                <p className={styles.quickTitle}>Quick scroll</p>
                <span className={styles.quickCount}>
                  {filteredEvents.length}{" "}
                  {filteredEvents.length === 1 ? "summit" : "summits"}
                </span>
              </div>
              <ol className={styles.quickList}>
                {filteredEvents.map((summit) => {
                  const badge = getSummitBadge(summit);
                  return (
                    <li key={summit.id}>
                      <button
                        type="button"
                        className={styles.quickItem}
                        onClick={() => jumpToSummit(summit.id)}
                        aria-label={`Scroll to ${summit.title}`}
                      >
                        <span className={styles.quickBadge} aria-hidden="true">
                          <span className={styles.quickBadgeMonth}>
                            {badge.month}
                          </span>
                          <span className={styles.quickBadgeDay}>
                            {badge.day}
                          </span>
                        </span>
                        <span className={styles.quickCopy}>
                          <span className={styles.quickName}>
                            {summit.title}
                          </span>
                          <span className={styles.quickMeta}>
                            {[summit.dateLabel, summit.location]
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
                Jump straight to any summit in the list.
              </p>
            </aside>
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
      </div>
    </section>
  );
}
