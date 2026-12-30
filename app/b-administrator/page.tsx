import type { Metadata } from "next";
import Link from "next/link";
import {
  CarrierStatus,
  DealerStatus,
  PageBuilderMode,
  PageBuilderStatus,
  ShippingQuoteOfferStatus,
  ShippingQuoteStatus,
} from "@prisma/client";
import TemplateWorkspace from "./components/TemplateWorkspace";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import { prisma } from "@/lib/prisma";
import { summitStatusFromDb } from "@/app/lib/summit-service";
import { launchStatusFromDb } from "@/app/lib/launch-service";
import { businessEventStatusFromDb } from "@/app/lib/business-event-service";
import {
  PAGE_BUILDER_CATEGORIES,
  normalizePageBuilderCategory,
} from "@/lib/page-builder-categories";
import {
  LAUNCH_STATUS_LABELS,
  launchPath,
  normalizeLaunchMetadata,
} from "@/lib/launches";
import {
  BUSINESS_EVENT_STATUS_LABELS,
  businessEventPath,
  normalizeBusinessEventMetadata,
} from "@/lib/business-events";
import {
  SUMMIT_STATUS_LABELS,
  normalizeSummitMetadata,
  summitPath,
} from "@/lib/summits";
import styles from "./admin.module.css";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  CarrierIcon,
  DealerIcon,
  PageIcon,
  PinIcon,
  PlusIcon,
  QuoteIcon,
  SparkIcon,
} from "./components/AdminIcons";

export const metadata: Metadata = {
  title: "Overview",
};

export const dynamic = "force-dynamic";

const quickActions = [
  {
    href: "/b-administrator/template-builder",
    label: "Open page builder",
    note: "Build and edit HTML pages with live preview.",
    icon: BuilderIcon,
  },
  {
    href: "/b-administrator/template-builder?new=1",
    label: "Start a blank HTML page",
    note: "Begin with an empty source editor and save it to the database.",
    icon: PlusIcon,
  },
  {
    href: "/b-administrator/pages",
    label: "Pages & categories",
    note: "Assign categories and manage draft, disabled, or enabled pages.",
    icon: PageIcon,
  },
  {
    href: "/b-administrator/summits",
    label: "Manage summits",
    note: "Link categorized pages, edit metadata, and publish summit URLs.",
    icon: CalendarIcon,
  },
  {
    href: "/b-administrator/launches",
    label: "Manage launches",
    note: "Link categorized pages, edit metadata, and publish launch URLs.",
    icon: SparkIcon,
  },
  {
    href: "/b-administrator/events",
    label: "Manage business events",
    note: "Link categorized pages, edit metadata, and publish event URLs.",
    icon: CalendarIcon,
  },
  {
    href: "/b-administrator/carriers",
    label: "Manage shipping carriers",
    note: "Add carriers, freight services, coverage regions or countries, and public visibility.",
    icon: CarrierIcon,
  },
  {
    href: "/b-administrator/shipping-quotes",
    label: "Manage shipping quotes",
    note: "Review quote requests, approve carrier offers, and track accepted rates.",
    icon: QuoteIcon,
  },
  {
    href: "/b-administrator/dealerships",
    label: "Manage dealerships",
    note: "Add industrial dealers, brands, and per-field public visibility.",
    icon: DealerIcon,
  },
];

function formatStat(value: number): string {
  return String(value).padStart(2, "0");
}

function parseDateValue(value: string | undefined, endOfDay: boolean): number | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
    : trimmed;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? null : parsed;
}

function formatDate(value: number | Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

function formatDateRange(
  startDate: string | undefined,
  endDate?: string
): string {
  const start = parseDateValue(startDate, false);
  const end = parseDateValue(endDate, false);
  if (start !== null && end !== null) {
    if (start === end) return formatDate(start);
    return `${formatDate(start)} – ${formatDate(end)}`;
  }
  if (start !== null) return formatDate(start);
  if (end !== null) return formatDate(end);
  return "Dates not set";
}

function dateTileParts(
  dateValue: string | undefined,
  fallback: Date
): { month: string; day: string } {
  const parsed = parseDateValue(dateValue, false);
  const date = parsed !== null ? new Date(parsed) : fallback;
  return {
    month: new Intl.DateTimeFormat("en", {
      month: "short",
      timeZone: "UTC",
    }).format(date),
    day: new Intl.DateTimeFormat("en", {
      day: "2-digit",
      timeZone: "UTC",
    }).format(date),
  };
}

function statusPillClass(status: "draft" | "pending" | "review" | "public") {
  if (status === "public") return styles.statusPill;
  if (status === "pending") return `${styles.statusPill} ${styles.statusPillPending}`;
  if (status === "review") return `${styles.statusPill} ${styles.statusPillReview}`;
  return `${styles.statusPill} ${styles.statusPillDraft}`;
}

function truncateText(value: string, maxLength = 190): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trimEnd()}…`;
}

export default async function AdministratorOverviewPage() {
  const [
    summitRows,
    launchRows,
    businessEventRows,
    dealerTotal,
    dealerPublic,
    carrierTotal,
    carrierPublic,
    shippingQuoteTotal,
    shippingQuoteOpen,
    shippingQuotePendingOffers,
    pageRows,
  ] = await Promise.all([
      prisma.summit.findMany({
        include: { page: { select: { name: true, category: true } } },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      }),
      prisma.launch.findMany({
        include: { page: { select: { name: true, category: true } } },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      }),
      prisma.businessEvent.findMany({
        include: { page: { select: { name: true, category: true } } },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      }),
      prisma.dealer.count(),
      prisma.dealer.count({ where: { status: DealerStatus.PUBLIC } }),
      prisma.shippingCarrier.count(),
      prisma.shippingCarrier.count({ where: { status: CarrierStatus.PUBLIC } }),
      prisma.shippingQuoteRequest.count(),
      prisma.shippingQuoteRequest.count({
        where: { status: ShippingQuoteStatus.OPEN },
      }),
      prisma.shippingQuoteOffer.count({
        where: { status: ShippingQuoteOfferStatus.PENDING },
      }),
      prisma.pageBuilderPage.findMany({
        where: { mode: PageBuilderMode.HTML },
        select: {
          id: true,
          name: true,
          category: true,
          status: true,
          updatedAt: true,
        },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      }),
    ]);

  const summits = summitRows.map((row) => ({
    ...row,
    metadata: normalizeSummitMetadata(row.metadata),
    statusKey: summitStatusFromDb(row.status),
  }));
  const launches = launchRows.map((row) => ({
    ...row,
    metadata: normalizeLaunchMetadata(row.metadata),
    statusKey: launchStatusFromDb(row.status),
  }));
  const businessEvents = businessEventRows.map((row) => ({
    ...row,
    metadata: normalizeBusinessEventMetadata(row.metadata),
    statusKey: businessEventStatusFromDb(row.status),
  }));

  const publicSummits = summits.filter((row) => row.statusKey === "public");
  const publicLaunches = launches.filter((row) => row.statusKey === "public");
  const publicBusinessEvents = businessEvents.filter(
    (row) => row.statusKey === "public"
  );
  const enabledPages = pageRows.filter(
    (row) => row.status === PageBuilderStatus.ENABLED
  );

  const categoryStats = PAGE_BUILDER_CATEGORIES.map((category) => {
    const matching = pageRows.filter(
      (row) => normalizePageBuilderCategory(row.category) === category
    );
    return {
      category,
      total: matching.length,
      enabled: matching.filter(
        (row) => row.status === PageBuilderStatus.ENABLED
      ).length,
    };
  });
  const activeCategories = categoryStats.filter((item) => item.total > 0).length;

  const stats = [
    {
      value: formatStat(summits.length),
      label: "Summits",
      note: summits.length
        ? `${publicSummits.length} public · ${summits.length - publicSummits.length} in pipeline`
        : "No summit pages yet",
    },
    {
      value: formatStat(launches.length),
      label: "Launches",
      note: launches.length
        ? `${publicLaunches.length} public · ${launches.length - publicLaunches.length} in pipeline`
        : "No product launches yet",
    },
    {
      value: formatStat(businessEvents.length),
      label: "Business events",
      note: businessEvents.length
        ? `${publicBusinessEvents.length} public · ${businessEvents.length - publicBusinessEvents.length} in pipeline`
        : "No business events yet",
    },
    {
      value: formatStat(dealerTotal),
      label: "Dealerships",
      note: dealerTotal
        ? `${dealerPublic} public · ${dealerTotal - dealerPublic} draft`
        : "Directory is ready for entries",
    },
    {
      value: formatStat(carrierTotal),
      label: "Shipping carriers",
      note: carrierTotal
        ? `${carrierPublic} public · ${carrierTotal - carrierPublic} draft`
        : "Directory is ready for entries",
    },
    {
      value: formatStat(shippingQuoteTotal),
      label: "Shipping quotes",
      note: shippingQuoteTotal
        ? `${shippingQuoteOpen} open · ${shippingQuotePendingOffers} ${
            shippingQuotePendingOffers === 1 ? "offer" : "offers"
          } awaiting review`
        : "Marketplace ready for requests",
    },
    {
      value: formatStat(pageRows.length),
      label: "Builder pages",
      note: `${enabledPages.length} enabled · ${activeCategories} ${
        activeCategories === 1 ? "category" : "categories"
      } in use`,
    },
  ];

  const now = Date.now();
  const upcomingPublicSummits = publicSummits
    .filter((row) => {
      const end =
        parseDateValue(row.metadata.endDate, true) ??
        parseDateValue(row.metadata.startDate, true);
      return end !== null && end >= now;
    })
    .sort((left, right) => {
      const leftStart =
        parseDateValue(left.metadata.startDate, false) ??
        parseDateValue(left.metadata.endDate, false) ??
        left.updatedAt.getTime();
      const rightStart =
        parseDateValue(right.metadata.startDate, false) ??
        parseDateValue(right.metadata.endDate, false) ??
        right.updatedAt.getTime();
      return leftStart - rightStart;
    });
  const spotlightSummit =
    upcomingPublicSummits[0] ??
    [...publicSummits].sort(
      (left, right) => right.updatedAt.getTime() - left.updatedAt.getTime()
    )[0] ??
    null;
  const spotlightIsUpcoming =
    spotlightSummit !== null && spotlightSummit === upcomingPublicSummits[0];

  const recentSummits = [...summits]
    .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
    .slice(0, 4);
  const recentLaunches = [...launches]
    .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
    .slice(0, 4);
  const recentBusinessEvents = [...businessEvents]
    .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
    .slice(0, 4);

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Workspace overview</p>
          <h1 className={styles.pageTitle}>Everything behind the showcase.</h1>
          <p className={styles.pageLead}>
            Keep summits, product launches, business events, shipping
            carriers, shipping quotes, dealerships, and the categorized HTML
            pages behind them current from one workspace.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/" target="_blank" className={styles.buttonSecondary}>
            View site
            <ArrowUpRightIcon />
          </Link>
          <Link
            href="/b-administrator/template-builder"
            className={styles.buttonPrimary}
          >
            <BuilderIcon />
            Open builder
          </Link>
        </div>
      </header>

      <section className={styles.statsGrid} aria-label="Workspace statistics">
        {stats.map((stat, index) => (
          <article key={stat.label} className={styles.statCard}>
            <span className={styles.statIndex}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <strong className={styles.statValue}>{stat.value}</strong>
            <span className={styles.statLabel}>{stat.label}</span>
            <span className={styles.statNote}>{stat.note}</span>
          </article>
        ))}
      </section>

      <div className={styles.contentGrid}>
        <div className={styles.mainColumn}>
          <section
            className={`${styles.panel} ${styles.spotlight}`}
            aria-labelledby="next-summit-title"
          >
            <div className={styles.spotlightCopy}>
              <span className={styles.spotlightKicker}>
                {spotlightIsUpcoming
                  ? "Next public summit"
                  : spotlightSummit
                    ? "Latest public summit"
                    : "Summit publishing"}
              </span>
              <h2 id="next-summit-title" className={styles.spotlightTitle}>
                {spotlightSummit
                  ? spotlightSummit.name
                  : "Publish your first summit guide"}
              </h2>
              <p className={styles.spotlightBody}>
                {spotlightSummit
                  ? truncateText(
                      spotlightSummit.metadata.description ||
                        spotlightSummit.metadata.title ||
                        "This public summit is live. Open its guide or update its linked builder page."
                    )
                  : "Save an HTML page, assign it to the Summits category, and link it to a summit record to publish a public guide."}
              </p>
              {spotlightSummit ? (
                <>
                  <div className={styles.spotlightMeta}>
                    <span>
                      <CalendarIcon />
                      {formatDateRange(
                        spotlightSummit.metadata.startDate,
                        spotlightSummit.metadata.endDate
                      )}
                    </span>
                    {spotlightSummit.metadata.country ? (
                      <span>
                        <PinIcon />
                        {spotlightSummit.metadata.country}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={styles.spotlightStats}
                    aria-label="Summit publishing details"
                  >
                    <span>Public guide</span>
                    <span>{spotlightSummit.page.name}</span>
                    <span>
                      {normalizePageBuilderCategory(
                        spotlightSummit.page.category
                      )}
                    </span>
                  </div>
                </>
              ) : null}
              <div className={styles.spotlightActions}>
                {spotlightSummit ? (
                  <Link
                    href={summitPath(spotlightSummit.slug)}
                    className={styles.buttonPrimary}
                  >
                    View public page
                    <ArrowUpRightIcon />
                  </Link>
                ) : (
                  <Link
                    href="/b-administrator/summits"
                    className={styles.buttonPrimary}
                  >
                    Manage summits
                    <ArrowUpRightIcon />
                  </Link>
                )}
                <Link
                  href="/b-administrator/summits"
                  className={styles.buttonSecondary}
                >
                  <CalendarIcon />
                  Manage summits
                </Link>
              </div>
            </div>
            <div className={styles.spotlightMedia}>
              <div className={styles.spotlightVisual}>
                <span className={styles.visualKicker}>
                  {spotlightSummit
                    ? "Linked builder page"
                    : "Builder workspace"}
                </span>
                <strong>
                  {spotlightSummit
                    ? spotlightSummit.page.name
                    : "HTML pages power every public section."}
                </strong>
                <span className={styles.visualCategory}>
                  {spotlightSummit
                    ? normalizePageBuilderCategory(spotlightSummit.page.category)
                    : "Categorized pages"}
                </span>
                <small>
                  {summits.length} summits · {launches.length} launches ·{" "}
                  {businessEvents.length} business events · {pageRows.length} builder pages
                </small>
              </div>
            </div>
          </section>

          <section
            className={styles.panel}
            aria-labelledby="summit-pipeline-title"
          >
            <div className={styles.panelHeader}>
              <h2 id="summit-pipeline-title" className={styles.panelTitle}>
                Summit pipeline
              </h2>
              <span className={styles.panelMeta}>
                {publicSummits.length} public · {summits.length} total
              </span>
            </div>
            {recentSummits.length ? (
              <div className={styles.summitList}>
                {recentSummits.map((summit) => {
                  const tile = dateTileParts(
                    summit.metadata.startDate,
                    summit.updatedAt
                  );
                  const detail = [
                    summit.metadata.country,
                    formatDateRange(
                      summit.metadata.startDate,
                      summit.metadata.endDate
                    ),
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <Link
                      key={summit.id}
                      href={
                        summit.statusKey === "public"
                          ? summitPath(summit.slug)
                          : "/b-administrator/summits"
                      }
                      className={styles.summitRow}
                      target={
                        summit.statusKey === "public" ? "_blank" : undefined
                      }
                      rel={
                        summit.statusKey === "public" ? "noreferrer" : undefined
                      }
                    >
                      <span className={styles.dateTile} aria-hidden="true">
                        <span>{tile.month}</span>
                        <strong>{tile.day}</strong>
                      </span>
                      <span className={styles.summitInfo}>
                        <strong>{summit.name}</strong>
                        <small>
                          {detail} · {summit.page.name}
                        </small>
                      </span>
                      <span
                        className={statusPillClass(summit.statusKey)}
                      >
                        {SUMMIT_STATUS_LABELS[summit.statusKey]}
                      </span>
                      <span className={styles.rowArrow} aria-hidden="true">
                        <ArrowUpRightIcon />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className={styles.overviewEmpty}>
                <strong>No summits yet</strong>
                <p>
                  Create a summit from an enabled HTML page to start the
                  calendar.
                </p>
                <Link
                  href="/b-administrator/summits"
                  className={styles.buttonSecondary}
                >
                  <PlusIcon />
                  New summit
                </Link>
              </div>
            )}
          </section>

          <section
            className={styles.panel}
            aria-labelledby="launch-pipeline-title"
          >
            <div className={styles.panelHeader}>
              <h2 id="launch-pipeline-title" className={styles.panelTitle}>
                Launch pipeline
              </h2>
              <span className={styles.panelMeta}>
                {publicLaunches.length} public · {launches.length} total
              </span>
            </div>
            {recentLaunches.length ? (
              <div className={styles.summitList}>
                {recentLaunches.map((launch) => {
                  const tile = dateTileParts(
                    launch.metadata.launchDate,
                    launch.updatedAt
                  );
                  const detail =
                    [
                      launch.metadata.company,
                      launch.metadata.category,
                      launch.metadata.launchDate
                        ? formatDateRange(launch.metadata.launchDate)
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ") || `Updated ${formatDate(launch.updatedAt)}`;

                  return (
                    <Link
                      key={launch.id}
                      href={
                        launch.statusKey === "public"
                          ? launchPath(launch.slug)
                          : "/b-administrator/launches"
                      }
                      className={styles.summitRow}
                      target={
                        launch.statusKey === "public" ? "_blank" : undefined
                      }
                      rel={
                        launch.statusKey === "public" ? "noreferrer" : undefined
                      }
                    >
                      <span className={styles.dateTile} aria-hidden="true">
                        <span>{tile.month}</span>
                        <strong>{tile.day}</strong>
                      </span>
                      <span className={styles.summitInfo}>
                        <strong>{launch.name}</strong>
                        <small>
                          {detail} · {launch.page.name}
                        </small>
                      </span>
                      <span
                        className={statusPillClass(launch.statusKey)}
                      >
                        {LAUNCH_STATUS_LABELS[launch.statusKey]}
                      </span>
                      <span className={styles.rowArrow} aria-hidden="true">
                        <ArrowUpRightIcon />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className={styles.overviewEmpty}>
                <strong>No launches yet</strong>
                <p>
                  Create a product launch from a categorized builder page and
                  move it through draft, review, and public.
                </p>
                <Link
                  href="/b-administrator/launches"
                  className={styles.buttonSecondary}
                >
                  <PlusIcon />
                  New launch
                </Link>
              </div>
            )}
          </section>

          <section
            className={styles.panel}
            aria-labelledby="business-event-pipeline-title"
          >
            <div className={styles.panelHeader}>
              <h2
                id="business-event-pipeline-title"
                className={styles.panelTitle}
              >
                Business events pipeline
              </h2>
              <span className={styles.panelMeta}>
                {publicBusinessEvents.length} public · {businessEvents.length} total
              </span>
            </div>
            {recentBusinessEvents.length ? (
              <div className={styles.summitList}>
                {recentBusinessEvents.map((businessEvent) => {
                  const tile = dateTileParts(
                    businessEvent.metadata.startDate,
                    businessEvent.updatedAt
                  );
                  const detail =
                    [
                      businessEvent.metadata.country,
                      formatDateRange(
                        businessEvent.metadata.startDate,
                        businessEvent.metadata.endDate
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ") || `Updated ${formatDate(businessEvent.updatedAt)}`;

                  return (
                    <Link
                      key={businessEvent.id}
                      href={
                        businessEvent.statusKey === "public"
                          ? businessEventPath(businessEvent.slug)
                          : "/b-administrator/events"
                      }
                      className={styles.summitRow}
                      target={
                        businessEvent.statusKey === "public"
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        businessEvent.statusKey === "public"
                          ? "noreferrer"
                          : undefined
                      }
                    >
                      <span className={styles.dateTile} aria-hidden="true">
                        <span>{tile.month}</span>
                        <strong>{tile.day}</strong>
                      </span>
                      <span className={styles.summitInfo}>
                        <strong>{businessEvent.name}</strong>
                        <small>
                          {detail} · {businessEvent.page.name}
                        </small>
                      </span>
                      <span
                        className={statusPillClass(businessEvent.statusKey)}
                      >
                        {BUSINESS_EVENT_STATUS_LABELS[businessEvent.statusKey]}
                      </span>
                      <span className={styles.rowArrow} aria-hidden="true">
                        <ArrowUpRightIcon />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className={styles.overviewEmpty}>
                <strong>No business events yet</strong>
                <p>
                  Create a business event from a categorized builder page and
                  publish it to the public events index.
                </p>
                <Link
                  href="/b-administrator/events"
                  className={styles.buttonSecondary}
                >
                  <PlusIcon />
                  New business event
                </Link>
              </div>
            )}
          </section>
        </div>

        <div className={styles.sideColumn}>
          <section className={styles.panel} aria-labelledby="quick-actions-title">
            <div className={styles.panelHeader}>
              <h2 id="quick-actions-title" className={styles.panelTitle}>
                Quick actions
              </h2>
              <span className={styles.panelMeta}>Start here</span>
            </div>
            <div className={styles.quickList}>
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={styles.quickAction}
                  >
                    <span className={styles.quickIcon} aria-hidden="true">
                      <Icon />
                    </span>
                    <span className={styles.quickText}>
                      <strong>{action.label}</strong>
                      <small>{action.note}</small>
                    </span>
                    <span className={styles.quickArrow} aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <TemplateWorkspace />

          <section
            className={styles.panel}
            aria-labelledby="page-categories-title"
          >
            <div className={styles.panelHeader}>
              <h2 id="page-categories-title" className={styles.panelTitle}>
                Page categories
              </h2>
              <Link
                href="/b-administrator/pages"
                className={styles.panelHeaderLink}
              >
                Manage pages
                <ArrowUpRightIcon />
              </Link>
            </div>
            <div className={styles.categoryList}>
              {categoryStats.map((item) => (
                <Link
                  key={item.category}
                  href="/b-administrator/pages"
                  className={styles.categoryRow}
                >
                  <span className={styles.categoryBadge}>{item.category}</span>
                  <span className={styles.categoryInfo}>
                    <strong>
                      {item.total} {item.total === 1 ? "page" : "pages"}
                    </strong>
                    <small>{item.enabled} enabled</small>
                  </span>
                  <span className={styles.categoryArrow} aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className={styles.adminFooter}>
        <span>
          <strong>B-Administrator</strong> · FirmExpo internal workspace
        </span>
        <span>Live database · Summits, launches, business events, carriers, dealerships &amp; builder pages</span>
        <CodeBoosterCredit tone="light" compact />
      </footer>
    </div>
  );
}
