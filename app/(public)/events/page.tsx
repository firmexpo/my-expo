import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import Link from "next/link";
import { getPublicBusinessEvents } from "@/app/lib/business-event-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { detectCountryFromHeaders, resolveCountry } from "@/lib/countries";
import { site } from "@/lib/site";
import {
  getBusinessEventCardImage,
  isBusinessEventHiddenFromIndex,
  businessEventPath,
  type BusinessEventRecord,
} from "@/lib/business-events";
import SlideUpGuide from "@/components/SlideUpGuide";
import EventsExplorer, { type BusinessEventIndexEvent } from "./EventsExplorer";
import styles from "../summits/summits-index.module.css";

export const dynamic = "force-dynamic";

const EVENT_FAQS = [
  {
    question: "What is the FirmExpo business event index?",
    answer:
      "The FirmExpo business event index is a searchable list of upcoming and newly published business events and conventions. Each listing shows the dates, city, venue, themes, and a link to the full event guide.",
  },
  {
    question: "How do I find a business event by city, venue, or theme?",
    answer:
      "Use the search box to match a business event name, city, venue, country, or topic, then narrow the list with the country filter. Events in your detected country are shown first when available.",
  },
  {
    question: "Can I browse every published business event?",
    answer:
      "Yes. Search and country filters apply to the full index, and the quick scroll list lets you jump straight to any matching business event. More listings load as you browse.",
  },
  {
    question: "How can I list my business event on FirmExpo?",
    answer:
      "Email community@firmexpo.com with the business event name, dates, city and venue, country, website, and a short description. The FirmExpo team will help publish the listing and its full guide.",
  },
  {
    question: "What details are included in a business event listing?",
    answer:
      "Each listing brings together the event dates, location, venue, a short summary, key themes, and a link to the full business event page so you can review the details before attending or registering.",
  },
];

const INDEX_DESCRIPTION_FALLBACK =
  "Index of upcoming business events and conferences from FirmExpo.";

function sortedIndexEvents(events: BusinessEventIndexEvent[]): BusinessEventIndexEvent[] {
  return [...events].sort((a, b) => {
    const aTime = a.startDate ? Date.parse(a.startDate) : Number.POSITIVE_INFINITY;
    const bTime = b.startDate ? Date.parse(b.startDate) : Number.POSITIVE_INFINITY;
    const aSafe = Number.isNaN(aTime) ? Number.POSITIVE_INFINITY : aTime;
    const bSafe = Number.isNaN(bTime) ? Number.POSITIVE_INFINITY : bTime;
    if (aSafe !== bSafe) return aSafe - bSafe;
    return a.title.localeCompare(b.title);
  });
}

function buildIndexDescription(events: BusinessEventIndexEvent[]): string {
  const listed = sortedIndexEvents(events)
    .slice(0, 3)
    .map((event) => `${event.title} (${event.dateLabel})`);
  if (listed.length === 0) return INDEX_DESCRIPTION_FALLBACK;
  return `Index of upcoming business events from FirmExpo: ${listed.join(", ")}.`;
}

function buildIndexKeywords(events: BusinessEventIndexEvent[]): string[] {
  const keywords = new Set([
    "business events",
    "upcoming business events",
    "business conferences",
    "business conventions",
    "global business events",
    "world business events",
    "upcoming global business events",
    "upcoming world business events",
    "event directory",
    "global event directory",
    "business events",
    "upcoming business events",
    "event directory",
  ]);
  for (const event of events) {
    keywords.add(event.title);
    if (event.location) keywords.add(event.location);
    if (event.country) keywords.add(`${event.country} business event`);
    for (const tag of event.tags.slice(0, 3)) keywords.add(tag);
    if (event.startDate) {
      const year = event.startDate.slice(0, 4);
      if (/^\d{4}$/.test(year)) keywords.add(`business conferences ${year}`);
    }
  }
  return Array.from(keywords);
}

function visiblePublishedBusinessEvents(
  businessEvents: BusinessEventRecord[],
  now: Date
): BusinessEventRecord[] {
  return businessEvents.filter(
    (businessEvent) => !isBusinessEventHiddenFromIndex(businessEvent.metadata, now)
  );
}

function formatEventDate(value: string | undefined): string | null {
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

function formatEventDateRange(
  startDate: string | undefined,
  endDate: string | undefined
): string | null {
  const start = formatEventDate(startDate);
  if (!start) return null;
  const end = formatEventDate(endDate);
  if (!end || end === start) return start;
  return `${start} – ${end}`;
}

function toPublishedBusinessEvent(
  businessEvent: BusinessEventRecord,
  globalThumbnailUrl: string
): BusinessEventIndexEvent {
  const href = businessEventPath(businessEvent.slug);
  const image = getBusinessEventCardImage(businessEvent.metadata, globalThumbnailUrl);
  const countryInfo =
    resolveCountry(businessEvent.metadata.country) ??
    resolveCountry(businessEvent.metadata.geo?.region);
  const country = countryInfo?.name ?? businessEvent.metadata.country?.trim();
  const locationParts = [
    businessEvent.metadata.geo?.placename?.trim(),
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
  const dateRange = formatEventDateRange(
    businessEvent.metadata.startDate,
    businessEvent.metadata.endDate
  );
  const dateLabel = dateRange ?? "Published";
  const dateKicker = dateRange
    ? `${dateRange}${country ? ` · ${country}` : ""}`
    : "Newly published from the workspace";
  const description =
    businessEvent.metadata.description ||
    "Open this business event for the full page published from the FirmExpo workspace.";
  const keywords = (businessEvent.metadata.keywords ?? []).slice(0, 3);

  return {
    id: `published-${businessEvent.id}`,
    href,
    title: businessEvent.name,
    subtitle:
      businessEvent.metadata.title && businessEvent.metadata.title !== businessEvent.name
        ? businessEvent.metadata.title
        : undefined,
    summary: description,
    dateLabel,
    dateKicker,
    startDate: businessEvent.metadata.startDate,
    location,
    country,
    countryCode: countryInfo?.code,
    image: image?.url || "/svg/hero-4.svg",
    imageAlt: image?.alt || businessEvent.metadata.title || businessEvent.name,
    imageWidth: image?.width || 1200,
    imageHeight: image?.height || 675,
    tags: keywords,
    publishedAt: businessEvent.updatedAt,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const now = new Date();
  let publishedBusinessEvents: BusinessEventRecord[] = [];
  let globalThumbnailUrl = "";
  try {
    publishedBusinessEvents = await getPublicBusinessEvents();
  } catch (error) {
    console.error("Failed to load published business events:", error);
  }
  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const visiblePublished = visiblePublishedBusinessEvents(publishedBusinessEvents, now);
  const events: BusinessEventIndexEvent[] = visiblePublished.map((businessEvent) =>
    toPublishedBusinessEvent(businessEvent, globalThumbnailUrl)
  );
  const indexDescription = buildIndexDescription(events);
  const images = globalThumbnailUrl
    ? [{ url: globalThumbnailUrl, alt: "FirmExpo business event thumbnail" }]
    : undefined;

  return {
    title: "Business Events",
    description: indexDescription,
    keywords: buildIndexKeywords(events),
    alternates: {
      canonical: "/events",
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: "Upcoming Business Events — 2026 & 2027",
      description: indexDescription,
      url: "/events",
      locale: site.locale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: "Upcoming Business Events — 2026 & 2027",
      description: indexDescription,
      site: site.twitterHandle,
      creator: site.twitterHandle,
      images,
    },
  };
}

export default async function EventsPage() {
  let publishedBusinessEvents: BusinessEventRecord[] = [];
  let globalThumbnailUrl = "";
  const detectedCountry = detectCountryFromHeaders(await headers());

  try {
    publishedBusinessEvents = await getPublicBusinessEvents();
  } catch (error) {
    console.error("Failed to load published business events:", error);
  }

  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const now = new Date();
  const visiblePublished = visiblePublishedBusinessEvents(publishedBusinessEvents, now);
  const events: BusinessEventIndexEvent[] = visiblePublished.map((businessEvent) =>
    toPublishedBusinessEvent(businessEvent, globalThumbnailUrl)
  );
  const indexDescription = buildIndexDescription(events);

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

  const nextEvent =
    [...events]
      .filter(
        (event) =>
          event.startDate && !Number.isNaN(Date.parse(event.startDate))
      )
      .sort(
        (a, b) =>
          Date.parse(a.startDate ?? "") - Date.parse(b.startDate ?? "")
      )[0] ?? events[0];

  const listedBusinessEvents = visiblePublished.map((businessEvent) => ({
    href: businessEventPath(businessEvent.slug),
    title: businessEvent.metadata.title || businessEvent.name,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Upcoming Business Events",
    description: indexDescription,
    url: `${site.url}/events`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listedBusinessEvents.map((businessEvent, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${site.url}${businessEvent.href}`,
        name: businessEvent.title,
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
            <Image
              src="/svg/logo.svg"
              alt="FirmExpo — your business on display"
              width={139}
              height={78}
              priority
              className={styles.logo}
            />
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <Link href="/">Home</Link>
            <Link href="/summits">Summits</Link>
            <Link href="/launches">Launches</Link>
            <Link href="/events" className={styles.active} aria-current="page">
              Events
            </Link>
            <Link href="/carriers">Carriers</Link>
            <Link href="/shipping-quotes">Quotes</Link>
            <Link href="/dealerships">Dealerships</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <div className={styles.heroAutoHide}>
          <section className={styles.hero}>
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrow}>
                  FirmExpo / Business events index
                </p>
                <h1>
                  Business events,
                  <br />
                  <span>in session.</span>
                </h1>
                <p className={styles.lead}>
                  The index of upcoming and newly published business events
                  and conventions FirmExpo is following. Search by city, venue,
                  or theme, filter by country, and open any listing for the
                  full guide and key details.
                </p>
                <div className={styles.actions}>
                  <a href="#upcoming" className={styles.primaryButton}>
                    Browse the index <span aria-hidden="true">↓</span>
                  </a>
                  <a
                    href={`mailto:${site.communityEmail}`}
                    className={styles.secondaryButton}
                  >
                    List a business event
                  </a>
                </div>
              </div>

              <aside
                className={styles.snapshot}
                aria-label="Business events index at a glance"
              >
                <div className={styles.snapshotTop}>
                  <span>Index snapshot</span>
                  <span>{String(events.length).padStart(2, "0")} listed</span>
                </div>

                {nextEvent ? (
                  <div className={styles.snapshotNext}>
                    <p className={styles.snapshotLabel}>
                      Next on the calendar
                    </p>
                    <p className={styles.snapshotDate}>
                      {nextEvent.dateLabel}
                    </p>
                    <h2>
                      <Link href={nextEvent.href}>{nextEvent.title}</Link>
                    </h2>
                    <p className={styles.snapshotLocation}>
                      {nextEvent.location}
                    </p>
                  </div>
                ) : null}

                <dl className={styles.snapshotFacts}>
                  <div>
                    <dt>Listed</dt>
                    <dd>{String(events.length).padStart(2, "0")}</dd>
                  </div>
                  <div>
                    <dt>With dates</dt>
                    <dd>
                      {String(
                        events.filter((event) => Boolean(event.startDate)).length
                      ).padStart(2, "0")}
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
        </div>

        <EventsExplorer
          events={events}
          detectedCountry={detectedCountry}
        />

        <SlideUpGuide
          kicker="Business events guide"
          titleLead="Business events, venues &"
          titleAccent="answers."
          teaserText="Quick answers for attendees and organisers on finding, comparing, and listing business events on FirmExpo."
          sheetIntro="What attendees and organisers need to know about finding, comparing, and listing business events on FirmExpo."
          openLabel="Open business events guide"
          closeLabel="Close business events guide"
          faqs={EVENT_FAQS}
        />

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>For business event organisers</p>
              <h2>Put your business event on the record.</h2>
              <p>
                FirmExpo lists business conventions and business events and brings their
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
