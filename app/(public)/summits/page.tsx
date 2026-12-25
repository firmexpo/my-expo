import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { getPublicSummits } from "@/app/lib/summit-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { detectCountryFromHeaders, resolveCountry } from "@/lib/countries";
import { site } from "@/lib/site";
import {
  getFirstSummitImage,
  summitPath,
  type SummitRecord,
} from "@/lib/summits";
import SummitsExplorer, { type SummitIndexEvent } from "./SummitsExplorer";
import styles from "./summits-index.module.css";

export const dynamic = "force-dynamic";

const upcomingSummits: SummitIndexEvent[] = [
  {
    id: "mbp-2026-bangkok",
    href: "/summits/mbp-2026-bangkok",
    dateLabel: "21–22 Dec 2026",
    dateKicker: "21–22 December 2026 · Bangkok",
    startDate: "2026-12-21",
    title: "MBP 2026 Bangkok",
    subtitle: "International Conference on Management & Business Practices",
    summary:
      "A two-day international conference for management and business-practice research, held in person at ibis Styles Bangkok Ratchada and organised by Eurasia Research / SSHRA.",
    location: "Bangkok, Thailand",
    country: "Thailand",
    countryCode: "TH",
    venue: "ibis Styles Bangkok Ratchada",
    image: "/svg/hero-4.svg",
    imageAlt: "Audience watching a live business summit",
    imageWidth: 925,
    imageHeight: 829,
    tags: ["Management", "Enterprise operations", "Cross-border business"],
  },
  {
    id: "vibrant-gujarat-global-summit-2027",
    href: "/summits/vibrant-gujarat-global-summit-2027",
    dateLabel: "10–12 Jan 2027",
    dateKicker: "10–12 January 2027 · Gandhinagar",
    startDate: "2027-01-10",
    title: "Vibrant Gujarat Global Summit 2027",
    subtitle: "11th Global Summit · Viksit Gujarat – Shaping Global Future",
    summary:
      "The 11th Vibrant Gujarat Global Summit brings governments, investors, and industry to Mahatma Mandir, with FTA-focused sessions, future industries, MSMEs, and the Global Trade Show.",
    location: "Gandhinagar, Gujarat, India",
    country: "India",
    countryCode: "IN",
    venue: "Mahatma Mandir Convention and Exhibition Centre",
    image: "/images/summits/vggs-2027-video.jpg",
    imageAlt:
      "Vibrant Gujarat Global Summit 2027 — 10–12 January 2027, Mahatma Mandir, Gandhinagar",
    imageWidth: 1280,
    imageHeight: 720,
    tags: ["Global alliances", "Future industries", "MSMEs & talent"],
  },
  {
    id: "web-summit-qatar-2027",
    href: "/summits/web-summit-qatar-2027",
    dateLabel: "31 Jan–3 Feb 2027",
    dateKicker: "31 January–3 February 2027 · Doha",
    startDate: "2027-01-31",
    title: "Web Summit Qatar 2027",
    subtitle: "4th edition · Doha Exhibition and Convention Center",
    summary:
      "The fourth edition of Web Summit Qatar brings 30,000+ attendees, 1,600 startups, and 150+ partners to DECC for four days of AI, venture, policy, media, and fintech conversations.",
    location: "Doha, Qatar",
    country: "Qatar",
    countryCode: "QA",
    venue: "Doha Exhibition and Convention Center (DECC)",
    image: "/images/summits/websummit-qatar-2027.jpg",
    imageAlt:
      "A packed Centre Stage at Web Summit Qatar with Web Summit Qatar branding and speakers on large screens",
    imageWidth: 2048,
    imageHeight: 1365,
    tags: ["AI & robotics", "Startups & venture", "Fintech & policy"],
  },
];

const indexDescription =
  "Index of upcoming business summits from FirmExpo: MBP 2026 Bangkok (21–22 Dec 2026), Vibrant Gujarat Global Summit 2027 (10–12 Jan 2027), and Web Summit Qatar 2027 (31 Jan–3 Feb 2027).";

function formatSummitDate(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value.trim();
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatSummitDateRange(
  startDate: string | undefined,
  endDate: string | undefined
): string | null {
  const start = formatSummitDate(startDate);
  if (!start) return null;
  const end = formatSummitDate(endDate);
  if (!end || end === start) return start;
  return `${start} – ${end}`;
}

function toPublishedSummitEvent(
  summit: SummitRecord,
  globalThumbnailUrl: string
): SummitIndexEvent {
  const href = summitPath(summit.slug);
  const image = getFirstSummitImage(summit.metadata, globalThumbnailUrl);
  const countryInfo =
    resolveCountry(summit.metadata.country) ??
    resolveCountry(summit.metadata.geo?.region);
  const country = countryInfo?.name ?? summit.metadata.country?.trim();
  const locationParts = [
    summit.metadata.geo?.placename?.trim(),
    country?.trim(),
  ].filter((part): part is string => Boolean(part));
  const location =
    locationParts
      .filter(
        (part, index) =>
          locationParts.findIndex(
            (other) => other.toLowerCase() === part.toLowerCase()
          ) === index
      )
      .join(", ") || "Location to be announced";
  const dateRange = formatSummitDateRange(
    summit.metadata.startDate,
    summit.metadata.endDate
  );
  const dateLabel = dateRange ?? "Published";
  const dateKicker = dateRange
    ? `${dateRange}${country ? ` · ${country}` : ""}`
    : "Newly published from the workspace";
  const description =
    summit.metadata.description ||
    "Open this summit for the full page published from the FirmExpo workspace.";
  const keywords = (summit.metadata.keywords ?? []).slice(0, 3);

  return {
    id: `published-${summit.id}`,
    href,
    title: summit.name,
    subtitle:
      summit.metadata.title && summit.metadata.title !== summit.name
        ? summit.metadata.title
        : undefined,
    summary: description,
    dateLabel,
    dateKicker,
    startDate: summit.metadata.startDate,
    location,
    country,
    countryCode: countryInfo?.code,
    image: image?.url || "/svg/hero-4.svg",
    imageAlt: image?.alt || summit.metadata.title || summit.name,
    imageWidth: image?.width || 1200,
    imageHeight: image?.height || 675,
    tags: keywords,
    publishedAt: summit.updatedAt,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  let globalThumbnailUrl = "";
  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const images = globalThumbnailUrl
    ? [{ url: globalThumbnailUrl, alt: "FirmExpo summit thumbnail" }]
    : undefined;

  return {
    title: "Business Summits",
    description: indexDescription,
    keywords: [
      "business summits",
      "upcoming business summits",
      "business conferences 2026",
      "business conferences 2027",
      "MBP 2026",
      "Bangkok management conference",
      "Vibrant Gujarat Global Summit 2027",
      "VGGS 2027",
      "Gandhinagar global summit",
      "Mahatma Mandir summit",
      "Web Summit Qatar 2027",
      "Web Summit Doha 2027",
      "Doha tech conference",
      "DECC Doha summit",
      "management and business practices",
      "international business conference",
    ],
    alternates: {
      canonical: "/summits",
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: "Upcoming Business Summits — 2026 & 2027",
      description: indexDescription,
      url: "/summits",
      locale: site.locale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: "Upcoming Business Summits — 2026 & 2027",
      description: indexDescription,
      site: site.twitterHandle,
      creator: site.twitterHandle,
      images,
    },
  };
}

export default async function SummitsPage() {
  let publishedSummits: SummitRecord[] = [];
  let globalThumbnailUrl = "";
  const detectedCountry = detectCountryFromHeaders(await headers());

  try {
    publishedSummits = await getPublicSummits();
  } catch (error) {
    console.error("Failed to load published summits:", error);
  }

  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const events: SummitIndexEvent[] = [
    ...upcomingSummits,
    ...publishedSummits.map((summit) =>
      toPublishedSummitEvent(summit, globalThumbnailUrl)
    ),
  ];

  const countryCount = new Set(
    events
      .map(
        (event) =>
          event.countryCode?.toUpperCase() ||
          event.country?.trim().toLowerCase() ||
          ""
      )
      .filter(Boolean)
  ).size;

  const nextSummit =
    [...events]
      .filter(
        (event) =>
          event.startDate && !Number.isNaN(Date.parse(event.startDate))
      )
      .sort(
        (a, b) =>
          Date.parse(a.startDate ?? "") - Date.parse(b.startDate ?? "")
      )[0] ?? events[0];

  const listedSummits = [
    ...upcomingSummits.map((summit) => ({
      href: summit.href,
      title: summit.title,
    })),
    ...publishedSummits.map((summit) => ({
      href: summitPath(summit.slug),
      title: summit.metadata.title || summit.name,
    })),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Upcoming Business Summits",
    description: indexDescription,
    url: `${site.url}/summits`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listedSummits.map((summit, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${site.url}${summit.href}`,
        name: summit.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className={styles.page}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand} aria-label="FirmExpo home">
            <img
              src="/svg/logo.svg"
              alt="FirmExpo — your business on display"
              width={139}
              height={78}
              className={styles.logo}
            />
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <Link href="/">Home</Link>
            <Link href="/summits" className={styles.active} aria-current="page">
              Summits
            </Link>
            <Link href="/dealerships">Dealerships</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                FirmExpo / Business summits index
              </p>
              <h1>
                Business summits,
                <br />
                <span>in session.</span>
              </h1>
              <p className={styles.lead}>
                The index of upcoming and newly published business summits and
                conventions FirmExpo is following. Search by city, venue, or
                theme, filter by country, and open any listing for the full
                guide and key details.
              </p>
              <div className={styles.actions}>
                <a href="#upcoming" className={styles.primaryButton}>
                  Browse the index <span aria-hidden="true">↓</span>
                </a>
                <a
                  href={`mailto:${site.communityEmail}`}
                  className={styles.secondaryButton}
                >
                  List a summit
                </a>
              </div>
            </div>

            <aside
              className={styles.snapshot}
              aria-label="Summit index at a glance"
            >
              <div className={styles.snapshotTop}>
                <span>Index snapshot</span>
                <span>{String(events.length).padStart(2, "0")} listed</span>
              </div>

              {nextSummit ? (
                <div className={styles.snapshotNext}>
                  <p className={styles.snapshotLabel}>
                    Next on the calendar
                  </p>
                  <p className={styles.snapshotDate}>
                    {nextSummit.dateLabel}
                  </p>
                  <h2>
                    <Link href={nextSummit.href}>{nextSummit.title}</Link>
                  </h2>
                  <p className={styles.snapshotLocation}>
                    {nextSummit.location}
                  </p>
                </div>
              ) : null}

              <dl className={styles.snapshotFacts}>
                <div>
                  <dt>Upcoming</dt>
                  <dd>{String(upcomingSummits.length).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>Published</dt>
                  <dd>
                    {String(publishedSummits.length).padStart(2, "0")}
                  </dd>
                </div>
                <div>
                  <dt>Countries</dt>
                  <dd>{String(countryCount).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt>Your location</dt>
                  <dd>{detectedCountry?.name ?? "Global"}</dd>
                </div>
              </dl>

              <Link href="#upcoming" className={styles.snapshotLink}>
                Browse the index <span aria-hidden="true">↓</span>
              </Link>
            </aside>
          </div>
        </section>

        <SummitsExplorer
          events={events}
          detectedCountry={detectedCountry}
        />

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>For summit organisers</p>
              <h2>Put your summit on the record.</h2>
              <p>
                FirmExpo lists business conventions and summits and brings their
                ideas to a wider audience. If you organise one, tell us what is
                coming up.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <a
                href={`mailto:${site.communityEmail}`}
                className={styles.primaryButton}
              >
                Talk to FirmExpo <span aria-hidden="true">↗</span>
              </a>
              <Link href="/about" className={styles.ghostButton}>
                About the platform
              </Link>
            </div>
          </div>
        </section>
      </main>

      <div className="hidden bg-navy lg:block">
        <Stage {...FooterSize}>
          <Footer />
        </Stage>
      </div>
      <div className="lg:hidden">
        <MobileFooter />
      </div>
    </>
  );
}
