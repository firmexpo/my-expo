import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublicLaunches } from "@/app/lib/launch-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import SlideUpGuide from "@/components/SlideUpGuide";
import { site } from "@/lib/site";
import {
  getLaunchCardImage,
  isLaunchHiddenFromIndex,
  launchPath,
  type LaunchRecord,
} from "@/lib/launches";
import LaunchExplorer, { type LaunchIndexItem } from "./LaunchExplorer";
import styles from "../summits/summits-index.module.css";

export const dynamic = "force-dynamic";

const LAUNCH_FAQS = [
  {
    question: "What is the FirmExpo launch index?",
    answer:
      "The FirmExpo launch index is a searchable list of new product launches and announcements from companies in the FirmExpo network. Each listing shows the company, launch date, category, summary, and a link to the full launch page.",
  },
  {
    question: "How do I find a launch by company, product, or category?",
    answer:
      "Use the search box to match a product name, company, category, or topic, then narrow the list with the category filter.",
  },
  {
    question: "Can I browse every published launch?",
    answer:
      "Yes. Search and category filters apply to the full launch index, and the quick scroll list lets you jump straight to any matching launch.",
  },
  {
    question: "How can I publish a launch on FirmExpo?",
    answer:
      "Email community@firmexpo.com with the product name, company, launch date, category, and a short description. The FirmExpo team will help publish the announcement and its full launch page.",
  },
];

const INDEX_DESCRIPTION_FALLBACK =
  "Index of product launches and announcements from companies on FirmExpo.";

function formatLaunchDate(value: string | undefined): string | null {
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

function visiblePublishedLaunches(launches: LaunchRecord[]): LaunchRecord[] {
  return launches.filter(
    (launch) => !isLaunchHiddenFromIndex(launch.metadata)
  );
}

function toLaunchIndexItem(
  launch: LaunchRecord,
  globalThumbnailUrl: string
): LaunchIndexItem {
  const image = getLaunchCardImage(launch.metadata, globalThumbnailUrl);
  const company = launch.metadata.company?.trim() || undefined;
  const category = launch.metadata.category?.trim() || undefined;
  const dateLabel = formatLaunchDate(launch.metadata.launchDate) ?? "New launch";
  const dateKicker = company
    ? `${company}${category ? ` · ${category}` : ""}`
    : category ?? "Newly published from the workspace";
  const description =
    launch.metadata.description ||
    "Open this launch for the full announcement published from the FirmExpo workspace.";
  const tags = (launch.metadata.keywords ?? []).slice(0, 3);

  return {
    id: `published-${launch.id}`,
    href: launchPath(launch.slug),
    title: launch.name,
    subtitle:
      launch.metadata.title && launch.metadata.title !== launch.name
        ? launch.metadata.title
        : undefined,
    company,
    category,
    summary: description,
    dateLabel,
    dateKicker,
    launchDate: launch.metadata.launchDate,
    image: image?.url || "/svg/hero-4.svg",
    imageAlt: image?.alt || launch.metadata.title || launch.name,
    imageWidth: image?.width || 1200,
    imageHeight: image?.height || 675,
    tags,
    publishedAt: launch.updatedAt,
  };
}

function buildIndexDescription(launches: LaunchIndexItem[]): string {
  const listed = launches
    .slice(0, 3)
    .map((launch) =>
      launch.company ? `${launch.title} by ${launch.company}` : launch.title
    );
  if (listed.length === 0) return INDEX_DESCRIPTION_FALLBACK;
  return `Product launches from FirmExpo: ${listed.join(", ")}.`;
}

function buildIndexKeywords(launches: LaunchIndexItem[]): string[] {
  const keywords = new Set([
    "product launches",
    "new product announcements",
    "industrial product launches",
    "company launches",
    "launch announcements",
  ]);
  for (const launch of launches) {
    keywords.add(launch.title);
    if (launch.company) keywords.add(launch.company);
    if (launch.category) keywords.add(launch.category);
    for (const tag of launch.tags.slice(0, 3)) keywords.add(tag);
  }
  return Array.from(keywords);
}

export async function generateMetadata(): Promise<Metadata> {
  let publishedLaunches: LaunchRecord[] = [];
  let globalThumbnailUrl = "";
  try {
    publishedLaunches = await getPublicLaunches();
  } catch (error) {
    console.error("Failed to load published launches:", error);
  }
  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const launches = visiblePublishedLaunches(publishedLaunches).map((launch) =>
    toLaunchIndexItem(launch, globalThumbnailUrl)
  );
  const description = buildIndexDescription(launches);
  const images = globalThumbnailUrl
    ? [{ url: globalThumbnailUrl, alt: "FirmExpo launch thumbnail" }]
    : undefined;

  return {
    title: "Product Launches",
    description,
    keywords: buildIndexKeywords(launches),
    alternates: {
      canonical: "/launches",
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: "Product Launches — FirmExpo",
      description,
      url: "/launches",
      locale: site.locale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: "Product Launches — FirmExpo",
      description,
      site: site.twitterHandle,
      creator: site.twitterHandle,
      images,
    },
  };
}

export default async function LaunchesPage() {
  let publishedLaunches: LaunchRecord[] = [];
  let globalThumbnailUrl = "";

  try {
    publishedLaunches = await getPublicLaunches();
  } catch (error) {
    console.error("Failed to load published launches:", error);
  }

  try {
    globalThumbnailUrl = await getGlobalThumbnailUrl();
  } catch (error) {
    console.error("Failed to load global thumbnail:", error);
  }

  const launches = visiblePublishedLaunches(publishedLaunches).map((launch) =>
    toLaunchIndexItem(launch, globalThumbnailUrl)
  );
  const description = buildIndexDescription(launches);

  const companyCount = new Set(
    launches
      .map((launch) => launch.company?.trim().toLowerCase() || "")
      .filter(Boolean)
  ).size;
  const categoryCount = new Set(
    launches
      .map((launch) => launch.category?.trim().toLowerCase() || "")
      .filter(Boolean)
  ).size;
  const latestLaunch = [...launches].sort(
    (a, b) =>
      Date.parse(b.launchDate ?? b.publishedAt ?? "") -
      Date.parse(a.launchDate ?? a.publishedAt ?? "")
  )[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Product Launches",
    description,
    url: `${site.url}/launches`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: launches.map((launch, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${site.url}${launch.href}`,
        name: launch.title,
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
            <Link href="/launches" className={styles.active} aria-current="page">
              Launches
            </Link>
            <Link href="/events">Events</Link>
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
                  FirmExpo / Product launches index
                </p>
                <h1>
                  New products,
                  <br />
                  <span>just launched.</span>
                </h1>
                <p className={styles.lead}>
                  The index of product launches and announcements from
                  companies FirmExpo is following. Search by product, company,
                  or category and open any listing for the full launch page.
                </p>
                <div className={styles.actions}>
                  <a href="#upcoming" className={styles.primaryButton}>
                    Browse the index <span aria-hidden="true">↓</span>
                  </a>
                  <a
                    href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                      "Product launch listing on FirmExpo"
                    )}`}
                    className={styles.secondaryButton}
                  >
                    Share a launch
                  </a>
                </div>
              </div>

              <aside
                className={styles.snapshot}
                aria-label="Launch index at a glance"
              >
                <div className={styles.snapshotTop}>
                  <span>Index snapshot</span>
                  <span>{String(launches.length).padStart(2, "0")} listed</span>
                </div>

                {latestLaunch ? (
                  <div className={styles.snapshotNext}>
                    <p className={styles.snapshotLabel}>Latest launch</p>
                    <p className={styles.snapshotDate}>
                      {latestLaunch.dateLabel}
                    </p>
                    <h2>
                      <Link href={latestLaunch.href}>
                        {latestLaunch.title}
                      </Link>
                    </h2>
                    <p className={styles.snapshotLocation}>
                      {[latestLaunch.company, latestLaunch.category]
                        .filter(Boolean)
                        .join(" · ") || "FirmExpo launch"}
                    </p>
                  </div>
                ) : null}

                <dl className={styles.snapshotFacts}>
                  <div>
                    <dt>Published</dt>
                    <dd>{String(launches.length).padStart(2, "0")}</dd>
                  </div>
                  <div>
                    <dt>Companies</dt>
                    <dd>{String(companyCount).padStart(2, "0")}</dd>
                  </div>
                  <div>
                    <dt>Categories</dt>
                    <dd>{String(categoryCount).padStart(2, "0")}</dd>
                  </div>
                  <div>
                    <dt>Access</dt>
                    <dd>Always open</dd>
                  </div>
                </dl>

                <Link href="#upcoming" className={styles.snapshotLink}>
                  Browse the index <span aria-hidden="true">↓</span>
                </Link>
              </aside>
            </div>
          </section>
        </div>

        <LaunchExplorer launches={launches} />

        <SlideUpGuide
          kicker="Launch directory guide"
          titleLead="Products, companies &"
          titleAccent="answers."
          teaserText="Quick answers for readers and companies on finding, browsing, and publishing launches on FirmExpo."
          sheetIntro="What readers and companies need to know about browsing and publishing product launches on FirmExpo."
          openLabel="Open launch guide"
          closeLabel="Close launch guide"
          faqs={LAUNCH_FAQS}
        />

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>For launching companies</p>
              <h2>Put your launch on the record.</h2>
              <p>
                FirmExpo lists new products and company announcements for an
                industry audience. If your team is launching something new,
                tell us about it.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Product launch listing on FirmExpo"
                )}`}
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
