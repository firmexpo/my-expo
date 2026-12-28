"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "../summits/summits-index.module.css";

export type LaunchIndexItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  company?: string;
  category?: string;
  summary: string;
  dateLabel: string;
  dateKicker: string;
  launchDate?: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  tags: string[];
  publishedAt?: string;
};

type LaunchExplorerProps = {
  launches: LaunchIndexItem[];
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

function parseDate(value?: string): number {
  if (!value) return Number.NaN;
  const time = Date.parse(value);
  return Number.isNaN(time) ? Number.NaN : time;
}

function compareLaunches(a: LaunchIndexItem, b: LaunchIndexItem): number {
  const aDate = parseDate(a.launchDate);
  const bDate = parseDate(b.launchDate);
  if (!Number.isNaN(aDate) || !Number.isNaN(bDate)) {
    const aSafe = Number.isNaN(aDate) ? Number.NEGATIVE_INFINITY : aDate;
    const bSafe = Number.isNaN(bDate) ? Number.NEGATIVE_INFINITY : bDate;
    if (aSafe !== bSafe) return bSafe - aSafe;
  }

  const aPublished = parseDate(a.publishedAt);
  const bPublished = parseDate(b.publishedAt);
  if (!Number.isNaN(aPublished) || !Number.isNaN(bPublished)) {
    const aSafe = Number.isNaN(aPublished) ? Number.NEGATIVE_INFINITY : aPublished;
    const bSafe = Number.isNaN(bPublished) ? Number.NEGATIVE_INFINITY : bPublished;
    if (aSafe !== bSafe) return bSafe - aSafe;
  }

  return a.title.localeCompare(b.title);
}

function getCategoryKey(launch: LaunchIndexItem): string {
  return launch.category?.trim().toLowerCase() || "";
}

function getLaunchBadge(launch: LaunchIndexItem): {
  month: string;
  day: string;
} {
  const parsed = parseDate(launch.launchDate);
  if (Number.isNaN(parsed)) return { month: "NEW", day: "—" };
  const date = new Date(parsed);
  return {
    month: MONTHS[date.getUTCMonth()],
    day: String(date.getUTCDate()).padStart(2, "0"),
  };
}

export default function LaunchExplorer({ launches }: LaunchExplorerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isMobile, setIsMobile] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<string | null>(null);

  const orderedLaunches = useMemo(
    () => [...launches].sort(compareLaunches),
    [launches]
  );

  const categoryOptions = useMemo(() => {
    const options = new Map<string, string>();
    for (const launch of orderedLaunches) {
      const key = getCategoryKey(launch);
      if (!key || !launch.category || options.has(key)) continue;
      options.set(key, launch.category);
    }
    return Array.from(options, ([value, label]) => ({ value, label })).sort(
      (a, b) => a.label.localeCompare(b.label)
    );
  }, [orderedLaunches]);

  const searchTokens = useMemo(
    () =>
      search
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [search]
  );

  const filteredLaunches = useMemo(() => {
    return orderedLaunches.filter((launch) => {
      if (
        categoryFilter !== ALL &&
        getCategoryKey(launch) !== categoryFilter
      ) {
        return false;
      }
      if (searchTokens.length === 0) return true;

      const searchable = [
        launch.title,
        launch.subtitle ?? "",
        launch.company ?? "",
        launch.category ?? "",
        launch.summary,
        launch.dateLabel,
        launch.dateKicker,
        launch.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return searchTokens.every((token) => searchable.includes(token));
    });
  }, [orderedLaunches, categoryFilter, searchTokens]);

  const visibleLaunches = filteredLaunches.slice(0, visibleCount);
  const hasMore = visibleLaunches.length < filteredLaunches.length;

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
  }, [search, categoryFilter]);

  const scrollToLaunchCard = useCallback((id: string) => {
    window.requestAnimationFrame(() => {
      const element = document.getElementById(`launch-${id}`);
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
    scrollToLaunchCard(pendingId);
  }, [visibleCount, scrollToLaunchCard]);

  const loadMore = useCallback(() => {
    setVisibleCount((current) =>
      Math.min(current + PAGE_SIZE, filteredLaunches.length)
    );
  }, [filteredLaunches.length]);

  useEffect(() => {
    if (!isMobile || !hasMore || visibleLaunches.length === 0) return;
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
  }, [isMobile, hasMore, loadMore, visibleLaunches.length]);

  const selectedCategoryLabel =
    categoryFilter === ALL
      ? null
      : categoryOptions.find((option) => option.value === categoryFilter)
          ?.label ?? categoryFilter;

  const hasActiveFilters = search.trim().length > 0 || categoryFilter !== ALL;
  const hasSubset = filteredLaunches.length !== launches.length;
  const resultNoun = filteredLaunches.length === 1 ? "launch" : "launches";
  const resultSummaryParts = [
    `Showing ${visibleLaunches.length} of ${filteredLaunches.length} ${resultNoun}${
      hasSubset ? ` · ${launches.length} total` : ""
    }`,
  ];
  if (selectedCategoryLabel) {
    resultSummaryParts.push(`in ${selectedCategoryLabel}`);
  }
  if (search.trim()) {
    resultSummaryParts.push(`matching "${search.trim()}"`);
  }

  function clearFilters() {
    setSearch("");
    setCategoryFilter(ALL);
  }

  function jumpToLaunch(id: string) {
    const index = filteredLaunches.findIndex((launch) => launch.id === id);
    if (index < 0) return;
    if (index >= visibleCount) {
      pendingScrollRef.current = id;
      setVisibleCount(Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE);
      return;
    }
    scrollToLaunchCard(id);
  }

  return (
    <section
      id="upcoming"
      className={styles.indexSection}
      aria-labelledby="launch-index-title"
    >
      <div className={styles.indexInner}>
        <div className={styles.indexHeader}>
          <div>
            <p className={styles.sectionKicker}>New &amp; published</p>
            <h2 id="launch-index-title" className={styles.h2}>
              Find the next <span>launch.</span>
            </h2>
          </div>
          <p className={styles.indexIntro}>
            Search by product, company, category, or theme, and browse every
            published launch announcement.
          </p>
        </div>

        <div className={styles.explorerToolbar}>
          <div className={styles.explorerFields}>
            <label className={styles.searchControl}>
              <span className={styles.controlLabel}>Search launches</span>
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
                  placeholder="Product, company, category, or topic"
                  autoComplete="off"
                />
              </span>
            </label>

            <label className={styles.filterControl}>
              <span className={styles.controlLabel}>Filter by category</span>
              <select
                className={styles.countrySelect}
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value={ALL}>All categories</option>
                {categoryOptions.map((option) => (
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
          </div>
        </div>

        {filteredLaunches.length > 0 ? (
          <div className={styles.directoryLayout}>
            <div className={styles.directoryMain}>
              <div className={styles.summitIndexGrid} id="launch-grid">
                {visibleLaunches.map((launch) => (
                  <article
                    key={launch.id}
                    id={`launch-${launch.id}`}
                    className={styles.summitIndexCard}
                  >
                    <Link
                      href={launch.href}
                      className={styles.summitIndexMedia}
                      aria-label={`View details for ${launch.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={launch.image}
                        alt={launch.imageAlt}
                        width={launch.imageWidth}
                        height={launch.imageHeight}
                        loading="lazy"
                      />
                      <span className={styles.summitIndexDate}>
                        {launch.dateLabel}
                      </span>
                      {launch.category ? (
                        <span className={styles.summitIndexPriority}>
                          {launch.category}
                        </span>
                      ) : null}
                    </Link>

                    <div className={styles.summitIndexBody}>
                      <p className={styles.summitIndexKicker}>
                        {launch.dateKicker}
                      </p>
                      <h3>
                        <Link href={launch.href}>{launch.title}</Link>
                      </h3>
                      {launch.subtitle ? (
                        <p className={styles.summitIndexSubtitle}>
                          {launch.subtitle}
                        </p>
                      ) : null}
                      <p className={styles.summitIndexBodyText}>
                        {launch.summary}
                      </p>

                      <div className={styles.summitIndexMeta}>
                        {launch.company ? <span>{launch.company}</span> : null}
                        {launch.category ? (
                          <span>{launch.category}</span>
                        ) : null}
                      </div>

                      {launch.tags.length > 0 ? (
                        <ul className={styles.summitIndexTags}>
                          {launch.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                          ))}
                        </ul>
                      ) : null}

                      <div className={styles.summitIndexFooter}>
                        <Link
                          href={launch.href}
                          className={styles.summitIndexLink}
                          aria-label={`View launch details for ${launch.title}`}
                        >
                          View launch details{" "}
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
                      Scroll to load more launches
                    </p>
                  ) : (
                    <button
                      type="button"
                      className={styles.loadMoreButton}
                      onClick={loadMore}
                    >
                      Load more launches{" "}
                      <span className={styles.loadMoreCount}>
                        {filteredLaunches.length - visibleLaunches.length} remaining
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

            <aside className={styles.quickScroll} aria-label="Quick scroll launches">
              <div className={styles.quickHead}>
                <p className={styles.quickTitle}>Quick scroll</p>
                <span className={styles.quickCount}>
                  {filteredLaunches.length}{" "}
                  {filteredLaunches.length === 1 ? "launch" : "launches"}
                </span>
              </div>
              <ol className={styles.quickList}>
                {filteredLaunches.map((launch) => {
                  const badge = getLaunchBadge(launch);
                  return (
                    <li key={launch.id}>
                      <button
                        type="button"
                        className={styles.quickItem}
                        onClick={() => jumpToLaunch(launch.id)}
                        aria-label={`Scroll to ${launch.title}`}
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
                            {launch.title}
                          </span>
                          <span className={styles.quickMeta}>
                            {[launch.company, launch.dateLabel]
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
                Jump straight to any launch in the list.
              </p>
            </aside>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.sectionKicker}>No results</p>
            <h3>No launches match those filters.</h3>
            <p>
              Try a different search term or choose another category to see
              every published launch.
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
