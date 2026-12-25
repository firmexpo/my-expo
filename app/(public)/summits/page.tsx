import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSummits } from "@/app/lib/summit-service";
import { getGlobalThumbnailUrl } from "@/app/lib/site-settings-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { site } from "@/lib/site";
import {
  getFirstSummitImage,
  summitPath,
  type SummitRecord,
} from "@/lib/summits";
import styles from "./summits.module.css";

export const dynamic = "force-dynamic";

const upcomingSummits = [
  {
    href: "/summits/mbp-2026-bangkok",
    dateLabel: "21–22 Dec 2026",
    dateKicker: "21–22 December 2026 · Bangkok",
    title: "MBP 2026 Bangkok",
    subtitle: "International Conference on Management & Business Practices",
    summary:
      "A two-day international conference for management and business-practice research, held in person at ibis Styles Bangkok Ratchada and organised by Eurasia Research / SSHRA.",
    location: "Bangkok, Thailand",
    venue: "ibis Styles Bangkok Ratchada",
    image: "/svg/hero-4.svg",
    imageAlt: "Audience watching a live business summit",
    imageWidth: 925,
    imageHeight: 829,
    tags: ["Management", "Enterprise operations", "Cross-border business"],
  },
  {
    href: "/summits/vibrant-gujarat-global-summit-2027",
    dateLabel: "10–12 Jan 2027",
    dateKicker: "10–12 January 2027 · Gandhinagar",
    title: "Vibrant Gujarat Global Summit 2027",
    subtitle: "11th Global Summit · Viksit Gujarat – Shaping Global Future",
    summary:
      "The 11th Vibrant Gujarat Global Summit brings governments, investors, and industry to Mahatma Mandir, with FTA-focused sessions, future industries, MSMEs, and the Global Trade Show.",
    location: "Gandhinagar, Gujarat, India",
    venue: "Mahatma Mandir Convention and Exhibition Centre",
    image: "/images/summits/vggs-2027-video.jpg",
    imageAlt:
      "Vibrant Gujarat Global Summit 2027 — 10–12 January 2027, Mahatma Mandir, Gandhinagar",
    imageWidth: 1280,
    imageHeight: 720,
    tags: ["Global alliances", "Future industries", "MSMEs & talent"],
  },
  {
    href: "/summits/web-summit-qatar-2027",
    dateLabel: "31 Jan–3 Feb 2027",
    dateKicker: "31 January–3 February 2027 · Doha",
    title: "Web Summit Qatar 2027",
    subtitle: "4th edition · Doha Exhibition and Convention Center",
    summary:
      "The fourth edition of Web Summit Qatar brings 30,000+ attendees, 1,600 startups, and 150+ partners to DECC for four days of AI, venture, policy, media, and fintech conversations.",
    location: "Doha, Qatar",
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
            <Link href="/about">About</Link>
            <a href={`mailto:${site.email}`}>Contact</a>
          </nav>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Business summits / Upcoming index</p>
            <h1>
              Business summits,
              <br />
              <span>in session.</span>
            </h1>
            <p className={styles.lead}>
              The index of upcoming business summits and conventions FirmExpo is
              following. Each listing previews what is coming up; open a summit
              for the full guide, programme focus, venue, official links, and
              key details.
            </p>
            <div className={styles.actions}>
              <a href="#upcoming" className={styles.primaryButton}>
                Browse upcoming summits <span aria-hidden="true">↓</span>
              </a>
              <a
                href={`mailto:${site.communityEmail}`}
                className={styles.secondaryButton}
              >
                List a summit
              </a>
            </div>

            <dl className={styles.heroFacts}>
              <div>
                <dt>On the index</dt>
                <dd>{upcomingSummits.length} upcoming summits</dd>
              </div>
              <div>
                <dt>Next start</dt>
                <dd>21 Dec 2026</dd>
              </div>
              <div>
                <dt>Scope</dt>
                <dd>Global</dd>
              </div>
            </dl>
          </div>

          <aside
            className={styles.pass}
            aria-label="Upcoming summits at a glance"
          >
            <div className={styles.passTop}>
              <span>FirmExpo / Business summits</span>
              <span>Index</span>
            </div>
            <div className={styles.passDate}>
              <span className={styles.passDay}>03</span>
              <span className={styles.passMonth}>Upcoming</span>
            </div>
            <h2>On the calendar</h2>
            <p>
              Business summits and conventions FirmExpo is following, sorted by
              start date.
            </p>
            <div className={styles.passRule} />
            <dl className={styles.passFacts}>
              <div>
                <dt>Next start</dt>
                <dd>21 Dec 2026</dd>
              </div>
              <div>
                <dt>Locations</dt>
                <dd>Bangkok · Gandhinagar · Doha</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>In person</dd>
              </div>
              <div>
                <dt>Summits listed</dt>
                <dd>03</dd>
              </div>
            </dl>
            <p className={styles.passThemes}>
              Management · Trade · Investment · Technology
            </p>
          </aside>
        </section>

        <section
          id="upcoming"
          className={`${styles.section} ${styles.focusSection}`}
        >
          <div className={styles.sectionInner}>
            <div className={styles.focusHeader}>
              <div>
                <p className={styles.sectionKicker}>Upcoming summits</p>
                <h2 className={styles.h2}>
                  Three summits, <span>on the calendar.</span>
                </h2>
              </div>
              <p className={styles.focusIntro}>
                Sorted by start date. Each card opens the summit&apos;s detail
                page with its programme focus, venue, organiser, and official
                sources.
              </p>
            </div>

            <div className={styles.summitIndexGrid}>
              {upcomingSummits.map((summit) => (
                <article key={summit.href} className={styles.summitIndexCard}>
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
                    />
                    <span className={styles.summitIndexDate}>
                      {summit.dateLabel}
                    </span>
                  </Link>

                  <div className={styles.summitIndexBody}>
                    <p className={styles.summitIndexKicker}>
                      {summit.dateKicker}
                    </p>
                    <h3>
                      <Link href={summit.href}>{summit.title}</Link>
                    </h3>
                    <p className={styles.summitIndexSubtitle}>
                      {summit.subtitle}
                    </p>
                    <p className={styles.summitIndexBodyText}>
                      {summit.summary}
                    </p>

                    <div className={styles.summitIndexMeta}>
                      <span>{summit.location}</span>
                      <span>{summit.venue}</span>
                    </div>

                    <ul className={styles.summitIndexTags}>
                      {summit.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>

                    <div className={styles.summitIndexFooter}>
                      <Link href={summit.href} className={styles.summitIndexLink}>
                        View summit details <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {publishedSummits.length > 0 ? (
          <section
            className={`${styles.section} ${styles.publishedSection}`}
            aria-labelledby="published-summits-title"
          >
            <div className={styles.sectionInner}>
              <div className={styles.focusHeader}>
                <div>
                  <p className={styles.sectionKicker}>
                    Published from the workspace
                  </p>
                  <h2 id="published-summits-title" className={styles.h2}>
                    {publishedSummits.length === 1
                      ? "A new summit,"
                      : "New summits,"}{" "}
                    <span>just published.</span>
                  </h2>
                </div>
                <p className={styles.focusIntro}>
                  {publishedSummits.length === 1
                    ? "One newly published summit guide"
                    : `${publishedSummits.length} newly published summit guides`}{" "}
                  from the FirmExpo administrator workspace. Each opens its
                  own full page with the latest details.
                </p>
              </div>

              <div className={styles.summitIndexGrid}>
                {publishedSummits.map((summit) => {
                  const href = summitPath(summit.slug);
                  const image = getFirstSummitImage(
                    summit.metadata,
                    globalThumbnailUrl
                  );
                  const imageUrl = image?.url || "/svg/hero-4.svg";
                  const description =
                    summit.metadata.description ||
                    "Open this summit for the full page published from the FirmExpo workspace.";
                  const keywords = (summit.metadata.keywords ?? []).slice(0, 3);

                  return (
                    <article key={summit.id} className={styles.summitIndexCard}>
                      <Link
                        href={href}
                        className={styles.summitIndexMedia}
                        aria-label={`View details for ${summit.name}`}
                      >
                        <img
                          src={imageUrl}
                          alt={image?.alt || summit.name}
                          width={image?.width || 1200}
                          height={image?.height || 675}
                          loading="lazy"
                        />
                        <span className={styles.summitIndexDate}>Published</span>
                      </Link>

                      <div className={styles.summitIndexBody}>
                        <p className={styles.summitIndexKicker}>{href}</p>
                        <h3>
                          <Link href={href}>{summit.name}</Link>
                        </h3>
                        {summit.metadata.title &&
                        summit.metadata.title !== summit.name ? (
                          <p className={styles.summitIndexSubtitle}>
                            {summit.metadata.title}
                          </p>
                        ) : null}
                        <p className={styles.summitIndexBodyText}>
                          {description}
                        </p>

                        {keywords.length > 0 ? (
                          <ul className={styles.summitIndexTags}>
                            {keywords.map((keyword) => (
                              <li key={keyword}>{keyword}</li>
                            ))}
                          </ul>
                        ) : null}

                        <div className={styles.summitIndexFooter}>
                          <Link href={href} className={styles.summitIndexLink}>
                            View summit details{" "}
                            <span aria-hidden="true">↗</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ) : null}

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
