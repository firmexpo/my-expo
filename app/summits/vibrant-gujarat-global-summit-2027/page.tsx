import type { Metadata } from "next";
import Link from "next/link";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { site } from "@/lib/site";
import shared from "../summits.module.css";
import styles from "./vggs.module.css";

const summitUrl = "https://www.vibrantgujarat.com/";
const scheduleUrl = "https://www.vibrantgujarat.com/event-schedule";
const overviewUrl = "https://www.vibrantgujarat.com/vg-overview";
const galleryUrl = "https://www.vibrantgujarat.com/gallery?tab=videos";
const brochureUrl =
  "https://cdn-vg.vibrantgujarat.com/public/VGGS_2027_Brochure_New_Version.pdf";
const cmUpdateUrl =
  "https://cmogujarat.gov.in/en/latest-news/cm-presents-highlights-vibrant-gujarat-global-summit-vggs-2027";
const youtubeVideoUrl = "https://www.youtube.com/watch?v=wwfI0EpPArw";
// https://youtu.be/wwfI0EpPArw?si=A_ttxP7D-4N-DVuo
const youtubeEmbedUrl =
  "https://www.youtube-nocookie.com/embed/wwfI0EpPArw?rel=0";
const youtubeChannelUrl = "https://www.youtube.com/@Vibrantgujarat";
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Mahatma%20Mandir%20Convention%20and%20Exhibition%20Centre%2C%20Sector%2013C%2C%20Gandhinagar%2C%20Gujarat%20382017%2C%20India";
const tradeShowMapUrl =
  "https://www.google.com/maps/search/?api=1&query=Helipad%20Exhibition%20Centre%2C%20Sector%2017%2C%20Gandhinagar%2C%20Gujarat%20382016%2C%20India";
const organiserEmail = "support@vibrantgujarat.com";

const pageDescription =
  "Vibrant Gujarat Global Summit 2027 (VGGS 2027), 10–12 January 2027 at Mahatma Mandir, Gandhinagar. The 11th edition explores trade, future industries, MSMEs and investment under the theme Viksit Gujarat – Shaping Global Future.";

export const metadata: Metadata = {
  title: "Vibrant Gujarat Global Summit 2027",
  description: pageDescription,
  keywords: [
    "Vibrant Gujarat Global Summit 2027",
    "VGGS 2027",
    "Vibrant Gujarat 2027",
    "Viksit Gujarat Shaping Global Future",
    "Mahatma Mandir summit",
    "Gandhinagar global summit",
    "Gujarat investment summit",
    "Global Trade Show 2027",
    "FTA sessions",
    "India business summit 2027",
  ],
  alternates: {
    canonical: "/summits/vibrant-gujarat-global-summit-2027",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Vibrant Gujarat Global Summit 2027 — 10–12 January, Gandhinagar",
    description: pageDescription,
    url: "/summits/vibrant-gujarat-global-summit-2027",
    locale: site.locale,
    images: [
      {
        url: "/images/summits/vggs-2027-video.jpg",
        width: 1280,
        height: 720,
        alt: "Vibrant Gujarat Global Summit 2027 — 10–12 January 2027, Mahatma Mandir, Gandhinagar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vibrant Gujarat Global Summit 2027 — 10–12 January, Gandhinagar",
    description: pageDescription,
    site: site.twitterHandle,
    creator: site.twitterHandle,
    images: ["/images/summits/vggs-2027-video.jpg"],
  },
};

const featureCards = [
  {
    title: "Global alliances & trade",
    body: "FTA-focused sessions, country and state seminars, and B2B/B2G meetings built around market access, trade, and investment partnerships.",
  },
  {
    title: "Future industries",
    body: "Semiconductors, AI and data centres, aerospace and defence, green energy, robotics, and advanced manufacturing.",
  },
  {
    title: "MSMEs, startups & talent",
    body: "A dedicated MSME Conclave, startup sessions, women entrepreneurs, skilling initiatives, and youth-focused programmes.",
  },
  {
    title: "Global Trade Show",
    body: "9–13 January 2027 at Helipad Exhibition Centre — partnership pavilions, theme exhibitions, BharatHub, and international pavilions.",
  },
];

const summitDays = [
  {
    day: "Day 01",
    date: "Sunday, 10 January 2027",
    theme: "Global Alliances. New Growth Frontiers",
    body: "Inaugural programme, FTA sessions, focused sectoral seminars, fireside chats, and investor roundtables.",
  },
  {
    day: "Day 02",
    date: "Monday, 11 January 2027",
    theme: "Innovation. Future Industries. Sustainability",
    body: "Semiconductors and data centres, emerging technology, green energy, advanced manufacturing, and sustainability.",
  },
  {
    day: "Day 03",
    date: "Tuesday, 12 January 2027",
    theme: "MSMEs. Sports. Youth & Talent",
    body: "MSME Conclave, startups, women entrepreneurs, skilling, sports and youth, and the Valedictory Session.",
  },
];

const focusSectors = [
  "Advanced manufacturing",
  "Aerospace & defence",
  "Spacetech & quantum",
  "Semiconductors & electronics",
  "AI & data centres",
  "Green energy & hydrogen",
  "Electric vehicles & components",
  "Robotics & drones",
  "Global capability centres",
  "Fintech & services",
  "Pharma, biotech & medical devices",
  "Healthcare & wellbeing",
  "Ports, maritime & logistics",
  "Agri & food processing",
  "Textiles & made-ups",
  "Gems & jewellery",
  "Tourism",
  "MSMEs, startups & women entrepreneurs",
  "Education & skilling",
];

const eventFacts = [
  { label: "Dates", value: "Sunday 10 – Tuesday 12 January 2027" },
  { label: "Edition", value: "11th Vibrant Gujarat Global Summit" },
  {
    label: "Venue",
    value: "Mahatma Mandir Convention and Exhibition Centre",
  },
  { label: "City", value: "Gandhinagar, Gujarat, India" },
  { label: "Theme", value: "Viksit Gujarat – Shaping Global Future" },
  { label: "Organiser", value: "Government of Gujarat" },
  {
    label: "Trade Show",
    value: "9–13 January 2027, Helipad Exhibition Centre",
  },
  {
    label: "Programme",
    value: "45 seminars and round tables",
  },
];

export default function VibrantGujaratGlobalSummit2027Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Vibrant Gujarat Global Summit 2027",
    alternateName: "11th Vibrant Gujarat Global Summit 2027 (VGGS 2027)",
    description:
      "The 11th edition of the Vibrant Gujarat Global Summit, held 10–12 January 2027 at Mahatma Mandir, Gandhinagar, under the theme Viksit Gujarat – Shaping Global Future.",
    startDate: "2027-01-10",
    endDate: "2027-01-12",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "en",
    url: `${site.url}/summits/vibrant-gujarat-global-summit-2027`,
    sameAs: [summitUrl, youtubeVideoUrl],
    image: [`${site.url}/images/summits/vggs-2027-video.jpg`],
    location: {
      "@type": "Place",
      name: "Mahatma Mandir Convention and Exhibition Centre",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Sector 13C",
        addressLocality: "Gandhinagar",
        addressRegion: "Gujarat",
        postalCode: "382017",
        addressCountry: "IN",
      },
    },
    organizer: {
      "@type": "GovernmentOrganization",
      name: "Government of Gujarat",
      url: summitUrl,
      email: organiserEmail,
    },
    about: [
      "Global trade and investment",
      "Free trade agreement sessions",
      "Future industries",
      "MSMEs and entrepreneurship",
      "Global Trade Show",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className={`${shared.page} ${styles.page}`}>
        <header className={shared.header}>
          <Link href="/" className={shared.brand} aria-label="FirmExpo home">
            <img
              src="/svg/logo.svg"
              alt="FirmExpo — your business on display"
              width={139}
              height={78}
              className={shared.logo}
            />
          </Link>

          <nav className={shared.nav} aria-label="Primary">
            <Link href="/">Home</Link>
            <Link
              href="/summits"
              className={shared.active}
              aria-current="location"
            >
              Summits
            </Link>
            <Link href="/about">About</Link>
            <a href={`mailto:${site.email}`}>Contact</a>
          </nav>
        </header>

        <section className={shared.hero}>
          <div className={shared.heroCopy}>
            <Link href="/summits" className={shared.backLink}>
              ← All business summits
            </Link>
            <p className={shared.eyebrow}>Business summits / January 2027</p>
            <h1>
              Vibrant Gujarat
              <br />
              <span>Global Summit 2027.</span>
            </h1>
            <p className={shared.lead}>
              The 11th Vibrant Gujarat Global Summit brings governments,
              investors, and industry to Gandhinagar from 10–12 January 2027.
              Under the theme “Viksit Gujarat – Shaping Global Future,” the
              summit pairs a three-day conference with the Global Trade Show
              opening on 9 January.
            </p>
            <div className={shared.actions}>
              <a href="#official-video" className={shared.primaryButton}>
                Watch the official video <span aria-hidden="true">↓</span>
              </a>
              <a
                href={summitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.secondaryButton}
              >
                Official summit site <span aria-hidden="true">↗</span>
              </a>
            </div>

            <dl className={shared.heroFacts}>
              <div>
                <dt>Dates</dt>
                <dd>10–12 Jan 2027</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Gandhinagar, India</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>In person</dd>
              </div>
            </dl>
          </div>

          <aside
            className={shared.pass}
            aria-label="Vibrant Gujarat Global Summit 2027 at a glance"
          >
            <div className={shared.passTop}>
              <span>FirmExpo / Business summits</span>
              <span>2027</span>
            </div>
            <div className={shared.passDate}>
              <span className={shared.passDay}>10–12</span>
              <span className={shared.passMonth}>Jan</span>
            </div>
            <h2>Vibrant Gujarat 2027</h2>
            <p>11th Global Summit · Gandhinagar, Gujarat</p>
            <div className={shared.passRule} />
            <dl className={shared.passFacts}>
              <div>
                <dt>Venue</dt>
                <dd>Mahatma Mandir</dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>Gandhinagar</dd>
              </div>
              <div>
                <dt>Edition</dt>
                <dd>11th Global Summit</dd>
              </div>
              <div>
                <dt>Trade Show</dt>
                <dd>9–13 January 2027</dd>
              </div>
            </dl>
            <p className={shared.passThemes}>
              Trade · Investment · Innovation · Sustainability
            </p>
          </aside>
        </section>

        <section id="official-video" className={styles.videoSection}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div className={styles.videoFrame}>
              <iframe
                src={youtubeEmbedUrl}
                title="Vibrant Gujarat Global Summit 2027 - A World of Opportunities (official video)"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            <div>
              <p className={shared.sectionKicker}>Official video</p>
              <h2 className={shared.h2}>
                A world of <span>opportunities.</span>
              </h2>
              <p className={shared.bodyText}>
                Watch the official 60-second promo for Vibrant Gujarat Global
                Summit 2027, published by the Vibrant Gujarat channel: one
                question, one answer, and a world of possibilities. The video
                points to 10–12 January 2027 at Mahatma Mandir, Gandhinagar.
              </p>
              <p className={shared.bodyText}>
                The summit is positioned as a platform for world leaders,
                industry pioneers, investors, and innovators to build
                partnerships, unlock investment, and accelerate growth. The
                official programme adds FTA-focused sessions, country seminars,
                and a dedicated MSME Conclave.
              </p>
              <div className={shared.sourceLinks}>
                <a
                  href={youtubeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official channel <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={galleryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Video gallery <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={shared.section}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>The summit</p>
              <h2 className={shared.h2}>
                The 11th edition, <span>in Gandhinagar.</span>
              </h2>
              <p className={shared.bodyText}>
                Vibrant Gujarat Global Summit 2027 is the 11th edition of the
                summit series launched in 2003 as an investor summit. It brings
                governments, business leaders, investors, innovators, and
                policymakers to Gandhinagar to advance investment, trade,
                technology, and strategic partnerships.
              </p>
              <p className={shared.bodyText}>
                The Government of Gujarat&apos;s December 2026 update describes
                45 seminars and round tables, country seminars, sector-wise FTA
                sessions, B2B meetings, and an MSME Conclave, with 28 partner
                countries and 18 partner organisations participating. The
                Global Trade Show runs alongside the summit from 9–13 January
                2027 at the Helipad Exhibition Centre.
              </p>
              <p className={shared.sourceNote}>
                Dates, programme, and partner figures are based on the official
                Vibrant Gujarat website, the official brochure, and Government
                of Gujarat updates. Confirm registration, travel, and schedule
                details with the organiser before making plans.
              </p>
            </div>

            <dl className={shared.factGrid}>
              {eventFacts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={`${shared.section} ${shared.focusSection}`}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>What it covers</p>
                <h2 className={shared.h2}>
                  Alliances, industry, <span>and the next frontier.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                Across three days, the summit connects trade policy with
                investment, future industries, MSMEs, and the people and skills
                behind them.
              </p>
            </div>

            <div className={styles.featureGrid}>
              {featureCards.map((card, index) => (
                <article key={card.title} className={shared.focusCard}>
                  <span className={shared.focusIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={shared.section}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>Three days, three themes</p>
                <h2 className={shared.h2}>
                  A programme built <span>around the day.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                Each day has its own theme, moving from global alliances and
                trade to future industries, then to MSMEs, youth, and talent.
              </p>
            </div>

            <div className={styles.daysGrid}>
              {summitDays.map((day) => (
                <article
                  key={day.day}
                  className={`${shared.dayCard} ${styles.dayCard}`}
                >
                  <span className={shared.dayLabel}>{day.day}</span>
                  <h3>{day.date}</h3>
                  <p className={styles.themeLine}>{day.theme}</p>
                  <p className={styles.dayBody}>{day.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.sectorSection}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>Focus sectors</p>
                <h2 className={shared.h2}>
                  The sectors <span>on the table.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                Seminars, exhibitions, and partnership sessions span established
                industries and emerging sectors, with dedicated attention to
                FTAs and future technologies.
              </p>
            </div>

            <div className={styles.sectorGrid}>
              {focusSectors.map((sector) => (
                <span key={sector} className={styles.sectorTag}>
                  {sector}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className={shared.section}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>Venue</p>
              <h2 className={shared.h2}>
                Mahatma Mandir, <span>Gandhinagar.</span>
              </h2>
              <address className={shared.address}>
                Mahatma Mandir Convention and Exhibition Centre
                <br />
                Sector 13C, Gandhinagar 382017
                <br />
                Gujarat, India
              </address>
              <p className={shared.bodyText}>
                The 34-acre venue sits in the Central Vista of Gandhinagar,
                about 20 km from Ahmedabad International Airport and 30 km from
                the Ahmedabad Railway Station.
              </p>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.mapLink}
              >
                Open in Google Maps <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className={`${shared.organizerCard} ${styles.tradeCard}`}>
              <p className={shared.sectionKicker}>Global Trade Show</p>
              <h3>9–13 January 2027</h3>
              <p>
                Running alongside the summit, the Global Trade Show brings
                partnership pavilions, theme exhibitions, BharatHub, and
                international pavilions to the Helipad Exhibition Centre.
              </p>
              <address className={styles.addressSmall}>
                Helipad Exhibition Centre
                <br />
                Sector 17, Gandhinagar 382016
                <br />
                Gujarat, India
              </address>
              <a
                href={tradeShowMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.mapLink}
              >
                Open in Google Maps <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className={styles.sourceSection}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>Organised by</p>
              <h2 className={shared.h2}>
                Government of <span>Gujarat.</span>
              </h2>
              <p className={shared.bodyText}>
                Vibrant Gujarat Global Summit 2027 is organised by the
                Government of Gujarat. The official summit website lists the
                leadership as Hon&apos;ble Prime Minister Shri Narendra Modi,
                Hon&apos;ble Chief Minister Shri Bhupendrabhai Patel, and
                Hon&apos;ble Deputy Chief Minister Shri Harsh Sanghavi.
              </p>
              <dl className={shared.organizerFacts}>
                <div>
                  <dt>Edition</dt>
                  <dd>11th Global Summit</dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    <a href={`mailto:${organiserEmail}`}>{organiserEmail}</a>
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href="tel:+917923240000">+91 79 2324 0000</a>
                  </dd>
                </div>
                <div>
                  <dt>Official website</dt>
                  <dd>
                    <a
                      href={summitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      vibrantgujarat.com
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className={`${shared.organizerCard} ${styles.sourceCard}`}>
              <p className={shared.sectionKicker}>Official sources</p>
              <h3>Read at the source</h3>
              <p>
                Details on this page are drawn from the Government of
                Gujarat&apos;s official summit website, brochure, and
                publications.
              </p>
              <div className={shared.sourceLinks}>
                <a
                  href={summitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Summit website <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={overviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Summit overview <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={scheduleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Event schedule <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official brochure (PDF) <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={cmUpdateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Gujarat CM Office update <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={youtubeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official video <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  YouTube channel <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={shared.cta}>
          <div className={shared.ctaInner}>
            <div className={shared.ctaCopy}>
              <p className={shared.sectionKicker}>For summit organisers</p>
              <h2>Put your summit on the record.</h2>
              <p>
                FirmExpo lists business conventions and summits and brings their
                ideas to a wider audience. If you organise one, tell us what is
                coming up.
              </p>
            </div>
            <div className={shared.ctaActions}>
              <a
                href={`mailto:${site.communityEmail}`}
                className={shared.primaryButton}
              >
                Talk to FirmExpo <span aria-hidden="true">↗</span>
              </a>
              <Link href="/summits" className={shared.ghostButton}>
                All business summits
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
