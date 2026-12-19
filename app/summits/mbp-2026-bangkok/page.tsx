import type { Metadata } from "next";
import Link from "next/link";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { site } from "@/lib/site";
import shared from "../summits.module.css";

const eventbriteUrl =
  "https://www.eventbrite.com/e/mbp-2026-bangkok-int-conf-on-management-business-practices-21-22-dec-tickets-1514993599639";
const conferenceUrl =
  "https://socialscienceforum.org/event/bangkok-mbp-21-22-dec-2026/";
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=13.7772763,100.5741679";
const organiserEmail = "convener@eurasiaresearch.info";

const pageDescription =
  "MBP 2026 Bangkok International Conference on Management & Business Practices, 21–22 December 2026 at ibis Styles Bangkok Ratchada. Two days of management, business, economics, and policy sessions.";

export const metadata: Metadata = {
  title: "MBP 2026 Bangkok — Management & Business Practices",
  description: pageDescription,
  keywords: [
    "MBP 2026",
    "Bangkok management conference",
    "management and business practices",
    "international business conference",
    "Bangkok business event",
    "enterprise operations",
    "cross-border business practices",
    "Eurasia Research",
    "SSHRA",
  ],
  alternates: {
    canonical: "/summits/mbp-2026-bangkok",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "MBP 2026 Bangkok — 21–22 December 2026",
    description: pageDescription,
    url: "/summits/mbp-2026-bangkok",
    locale: site.locale,
    images: [
      {
        url: "/images/summits/mbp-2026-sshra.jpg",
        width: 2000,
        height: 1125,
        alt: "SSHRA — Social Science & Humanities Research Association",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBP 2026 Bangkok — 21–22 December 2026",
    description: pageDescription,
    site: site.twitterHandle,
    creator: site.twitterHandle,
    images: ["/images/summits/mbp-2026-sshra.jpg"],
  },
};

const focusAreas = [
  {
    title: "Management frameworks",
    body: "How organisations set direction, align teams, and turn strategy into decisions that hold up in the operating business.",
  },
  {
    title: "Enterprise operations",
    body: "The systems, processes, and operating models that keep a company running as it scales across teams and markets.",
  },
  {
    title: "Cross-border business",
    body: "Practices for teams working across markets, cultures, regulation, and distance — where local execution meets global intent.",
  },
];

export default function Mbp2026BangkokPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "MBP 2026 Bangkok International Conference on Management & Business Practices",
    description:
      "A two-day international conference on management and business practices, covering management, business, economics, and policy themes.",
    startDate: "2026-12-21T09:00:00+07:00",
    endDate: "2026-12-22T17:00:00+07:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "en",
    url: `${site.url}/summits/mbp-2026-bangkok`,
    sameAs: [eventbriteUrl, conferenceUrl],
    image: [`${site.url}/images/summits/mbp-2026-sshra.jpg`],
    location: {
      "@type": "Place",
      name: "ibis Styles Bangkok Ratchada",
      address: {
        "@type": "PostalAddress",
        streetAddress: "212 Thanon Ratchadaphisek",
        addressLocality: "Huai Khwang",
        addressRegion: "Bangkok",
        postalCode: "10310",
        addressCountry: "TH",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 13.7772763,
        longitude: 100.5741679,
      },
    },
    organizer: {
      "@type": "Organization",
      name: "Eurasia Research",
      url: "https://eurasiaresearch.org/",
      email: organiserEmail,
    },
    about: [
      "Management frameworks",
      "Enterprise operations",
      "Cross-border business practices",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className={shared.page}>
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
            <p className={shared.eyebrow}>Business summits / MBP 2026</p>
            <h1>
              MBP 2026
              <br />
              <span>Bangkok.</span>
            </h1>
            <p className={shared.lead}>
              International Conference on Management &amp; Business Practices —
              two days of working sessions for researchers, practitioners, and
              business leaders in Bangkok.
            </p>
            <div className={shared.actions}>
              <a href="#overview" className={shared.primaryButton}>
                Explore MBP 2026 <span aria-hidden="true">↓</span>
              </a>
              <a
                href={eventbriteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.secondaryButton}
              >
                Official listing <span aria-hidden="true">↗</span>
              </a>
            </div>

            <dl className={shared.heroFacts}>
              <div>
                <dt>Dates</dt>
                <dd>21–22 Dec 2026</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Bangkok, Thailand</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>In person</dd>
              </div>
            </dl>
          </div>

          <aside className={shared.pass} aria-label="MBP 2026 at a glance">
            <div className={shared.passTop}>
              <span>FirmExpo / Business summits</span>
              <span>2026</span>
            </div>
            <div className={shared.passDate}>
              <span className={shared.passDay}>21–22</span>
              <span className={shared.passMonth}>Dec</span>
            </div>
            <h2>MBP 2026 Bangkok</h2>
            <p>International Conference on Management &amp; Business Practices</p>
            <div className={shared.passRule} />
            <dl className={shared.passFacts}>
              <div>
                <dt>Venue</dt>
                <dd>ibis Styles Bangkok Ratchada</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>09:00–17:00 ICT</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>English</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>In person</dd>
              </div>
            </dl>
            <p className={shared.passThemes}>
              Management · Business · Economics · Policy
            </p>
          </aside>
        </section>

        <section id="overview" className={shared.section}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>The conference</p>
              <h2 className={shared.h2}>
                Management practice, <span>in person.</span>
              </h2>
              <p className={shared.bodyText}>
                MBP 2026 is a two-day international conference for management
                and business practices, held in person in Bangkok. It brings
                researchers, practitioners, and business leaders together
                around management, business, economics, and policy themes.
              </p>
              <p className={shared.bodyText}>
                Across the two days, the programme is aimed at the working side
                of management: the frameworks teams use to make decisions, the
                operating models that carry them out, and the practices that
                hold up when business crosses borders.
              </p>
              <p className={shared.sourceNote}>
                Event details are based on the official Eventbrite listing.
                Confirm programme, registration, and travel details with the
                organiser before making plans.
              </p>
            </div>

            <dl className={shared.factGrid}>
              <div>
                <dt>Dates</dt>
                <dd>Monday 21 – Tuesday 22 December 2026</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>09:00 – 17:00 ICT, both days</dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>ibis Styles Bangkok Ratchada</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Huai Khwang, Bangkok, Thailand</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>English</dd>
              </div>
              <div>
                <dt>Themes</dt>
                <dd>Management, business, economics, policy</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={`${shared.section} ${shared.focusSection}`}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>What it covers</p>
                <h2 className={shared.h2}>
                  Frameworks for <span>the work of business.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                The conference sits at the point where management thinking meets
                the operating reality of running a company across borders.
              </p>
            </div>

            <div className={shared.focusGrid}>
              {focusAreas.map((area, index) => (
                <article key={area.title} className={shared.focusCard}>
                  <span className={shared.focusIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{area.title}</h3>
                  <p>{area.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={shared.section}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div className={shared.summitVisual}>
              <img
                src="/svg/hero-4.svg"
                alt="Audience watching a live business summit"
                width={925}
                height={829}
                className={shared.summitImage}
              />
              <span className={shared.visualTag}>
                Two days / One room / Bangkok
              </span>
            </div>

            <div>
              <p className={shared.sectionKicker}>At a glance</p>
              <h2 className={shared.h2}>
                Two days <span>in Bangkok.</span>
              </h2>
              <p className={shared.bodyText}>
                The conference runs 09:00–17:00 on both days at ibis Styles
                Bangkok Ratchada. FirmExpo will update this listing if the
                organiser publishes further programme details.
              </p>

              <div className={shared.dayGrid}>
                <article className={shared.dayCard}>
                  <span className={shared.dayLabel}>Day 01</span>
                  <h3>Monday, 21 December</h3>
                  <p>09:00–17:00 ICT</p>
                </article>
                <article className={shared.dayCard}>
                  <span className={shared.dayLabel}>Day 02</span>
                  <h3>Tuesday, 22 December</h3>
                  <p>09:00–17:00 ICT</p>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className={`${shared.section} ${shared.venueSection}`}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>Venue</p>
              <h2 className={shared.h2}>
                Ratchada, <span>Bangkok.</span>
              </h2>
              <address className={shared.address}>
                ibis Styles Bangkok Ratchada
                <br />
                212 Thanon Ratchadaphisek
                <br />
                Huai Khwang, Bangkok 10310
                <br />
                Thailand
              </address>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={shared.mapLink}
              >
                Open in Google Maps <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className={shared.organizerCard}>
              <p className={shared.sectionKicker}>Organised by</p>
              <div className={shared.organizerHead}>
                <img
                  src="/images/summits/mbp-2026-sshra.jpg"
                  alt="SSHRA — Social Science & Humanities Research Association"
                  width={2000}
                  height={1125}
                  className={shared.organizerLogo}
                />
                <div>
                  <h3>Eurasia Research</h3>
                  <p>
                    Conference and management services for scholarly
                    associations, institutions, and professional bodies.
                  </p>
                </div>
              </div>

              <dl className={shared.organizerFacts}>
                <div>
                  <dt>Scholarly association</dt>
                  <dd>Social Science &amp; Humanities Research Association</dd>
                </div>
                <div>
                  <dt>SSHRA president</dt>
                  <dd>Associate Prof. Marek Matejun, University of Lodz</dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    <a href={`mailto:${organiserEmail}`}>{organiserEmail}</a>
                  </dd>
                </div>
              </dl>

              <div className={shared.sourceLinks}>
                <a
                  href={eventbriteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Eventbrite listing <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={conferenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Conference page <span aria-hidden="true">↗</span>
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
