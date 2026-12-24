import type { Metadata } from "next";
import Link from "next/link";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { site } from "@/lib/site";
import shared from "../summits.module.css";
import styles from "./websummit.module.css";

const summitUrl = "https://qatar.websummit.com/";
const youtubeVideoUrl = "https://www.youtube.com/watch?v=1RfpmI5u0ME";
const youtubeEmbedUrl =
  "https://www.youtube-nocookie.com/embed/1RfpmI5u0ME?rel=0";
const youtubeChannelUrl = "https://www.youtube.com/@websummit";
const tracksUrl = "https://qatar.websummit.com/tracks/";
const venueUrl = "https://qatar.websummit.com/essentials/venue";
const nightSummitUrl = "https://qatar.websummit.com/night-summit/";
const investorsUrl = "https://qatar.websummit.com/investors/";
const scheduleUrl = "https://qatar.websummit.com/schedule/";
const supportUrl = "https://qatar.websummit.com/support";
const organizersUrl = "https://websummit.com/";
const venueSiteUrl = "https://decc.qa/";
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Doha%20Exhibition%20and%20Convention%20Center%2C%20West%20Bay%2C%20Doha%2C%20Qatar";
const gcoOverviewUrl =
  "https://www.gco.gov.qa/en/media-centre/major-events/web-summit-qatar/overview";
const mediaBriefingUrl =
  "https://thepeninsulaqatar.com/article/08/12/2026/web-summit-qatar-startup-and-partner-programmes-sell-out-with-eight-weeks-to-go";
const imageAlt =
  "A packed Centre Stage at Web Summit Qatar with Web Summit Qatar branding and speakers on large screens";

const pageDescription =
  "Web Summit Qatar 2027, 31 January–3 February 2027 at the Doha Exhibition and Convention Center (DECC), Doha. The fourth edition brings 30,000+ attendees, 1,600 startups, and 150+ partners together across nine tech tracks.";

export const metadata: Metadata = {
  title: "Web Summit Qatar 2027 — Doha, 31 Jan–3 Feb",
  description: pageDescription,
  keywords: [
    "Web Summit Qatar 2027",
    "Web Summit Qatar",
    "Web Summit Doha 2027",
    "Doha tech conference",
    "Qatar tech summit",
    "DECC Doha conference",
    "Web Summit Qatar fourth edition",
    "Middle East tech conference 2027",
    "Doha startups and investors",
  ],
  alternates: {
    canonical: "/summits/web-summit-qatar-2027",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Web Summit Qatar 2027 — 31 January–3 February, Doha",
    description: pageDescription,
    url: "/summits/web-summit-qatar-2027",
    locale: site.locale,
    images: [
      {
        url: "/images/summits/websummit-qatar-2027.jpg",
        width: 2048,
        height: 1365,
        alt: imageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Summit Qatar 2027 — 31 January–3 February, Doha",
    description: pageDescription,
    site: site.twitterHandle,
    creator: site.twitterHandle,
    images: ["/images/summits/websummit-qatar-2027.jpg"],
  },
};

const stats = [
  {
    value: "30,000+",
    label: "Attendees expected",
    body: "Founders, investors, and technology leaders expected in Doha for the fourth edition.",
  },
  {
    value: "1,600",
    label: "Startups on show",
    body: "Startups set to exhibit on the sold-out showfloor across four days at DECC.",
  },
  {
    value: "150+",
    label: "Technology partners",
    body: "Companies and organisations showcasing across the sold-out exhibition floor.",
  },
  {
    value: "80%",
    label: "Startups from abroad",
    body: "Share of exhibiting startups travelling to Doha from outside Qatar.",
  },
];

const updates = [
  {
    title: "A sold-out showfloor",
    body: "More than 1,600 startups will exhibit, with 80% coming from outside Qatar. The United States, Canada, Saudi Arabia, Nigeria, Bahrain, and Qatar are among the most represented countries in the startup programme.",
  },
  {
    title: "Robotics on the floor",
    body: "Humanoid robot makers AGIBOT, Galbot, and Unitree Robotics are set to demonstrate their machines in Doha, as AI moves beyond software into the physical world.",
  },
  {
    title: "Night Summit in DECC Park",
    body: "The evening networking programme moves into DECC Park with a circular live-music stage, conversation pods, a rooftop lounge, interactive screens, games, and dedicated speed-networking spaces.",
  },
  {
    title: "Women in Tech Lounge",
    body: "The lounge returns with meetups, panels, and speed networking, alongside a session on Web Summit's 2026 Gender in Tech report, based on a survey of more than 1,000 women in its global tech community.",
  },
];

const tracks = [
  {
    name: "AI",
    theme: "AI's next act",
    slug: "ai-summit",
  },
  {
    name: "Venture",
    theme: "The next era of venture capital",
    slug: "venture-summit",
  },
  {
    name: "MoneyConf",
    theme: "Rewriting the rules of money",
    slug: "moneyconf",
  },
  {
    name: "Growth",
    theme: "The new math of scaling",
    slug: "growth-summit",
  },
  {
    name: "Energy",
    theme: "How do we power the new world order?",
    slug: "energy-summit",
  },
  {
    name: "Policy",
    theme: "Who rules the world?",
    slug: "policy-summit",
  },
  {
    name: "Corporate Innovation",
    theme: "Rapid technological advancement",
    slug: "corporate-innovation-summit",
  },
  {
    name: "New Media",
    theme: "The fight for the feed",
    slug: "new-media-summit",
  },
  {
    name: "Marketing",
    theme: "The future of marketing has stopped clicking",
    slug: "marketing-summit",
  },
];

export default function WebSummitQatar2027Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Web Summit Qatar 2027",
    alternateName: "Web Summit Qatar 2027 — 4th edition",
    description:
      "The fourth edition of Web Summit Qatar, held 31 January–3 February 2027 at the Doha Exhibition and Convention Center (DECC), Doha, Qatar.",
    startDate: "2027-01-31",
    endDate: "2027-02-03",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "en",
    url: `${site.url}/summits/web-summit-qatar-2027`,
    sameAs: [summitUrl, gcoOverviewUrl, youtubeVideoUrl],
    image: [`${site.url}/images/summits/websummit-qatar-2027.jpg`],
    location: {
      "@type": "Place",
      name: "Doha Exhibition and Convention Center (DECC)",
      address: {
        "@type": "PostalAddress",
        streetAddress: "West Bay",
        addressLocality: "Doha",
        postalCode: "10600",
        addressCountry: "QA",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 25.3232159,
        longitude: 51.5299732,
      },
    },
    organizer: {
      "@type": "Organization",
      name: "Web Summit",
      url: organizersUrl,
    },
    about: [
      "Artificial intelligence",
      "Startups and venture capital",
      "Fintech",
      "Energy",
      "Technology policy",
      "Media and marketing",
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
            <p className={shared.eyebrow}>
              Business summits / January–February 2027
            </p>
            <h1>
              Web Summit Qatar
              <br />
              <span>2027.</span>
            </h1>
            <p className={shared.lead}>
              The fourth edition of Web Summit Qatar brings founders, investors,
              startups, and technology leaders to Doha from 31 January to 3
              February 2027. The sold-out showfloor is set to feature 1,600
              startups and more than 150 partners at the Doha Exhibition and
              Convention Center.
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
                <dd>31 Jan–3 Feb 2027</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Doha, Qatar</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>In person</dd>
              </div>
            </dl>
          </div>

          <aside
            className={shared.pass}
            aria-label="Web Summit Qatar 2027 at a glance"
          >
            <div className={shared.passTop}>
              <span>FirmExpo / Business summits</span>
              <span>2027</span>
            </div>
            <div className={shared.passDate}>
              <span className={shared.passDay}>31</span>
              <span className={shared.passMonth}>Jan–Feb</span>
            </div>
            <h2>Web Summit Qatar 2027</h2>
            <p>4th edition · Doha Exhibition and Convention Center</p>
            <div className={shared.passRule} />
            <dl className={shared.passFacts}>
              <div>
                <dt>Venue</dt>
                <dd>DECC, West Bay</dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>Doha, Qatar</dd>
              </div>
              <div>
                <dt>Edition</dt>
                <dd>Fourth edition</dd>
              </div>
              <div>
                <dt>Expected</dt>
                <dd>30,000+ attendees</dd>
              </div>
            </dl>
            <p className={shared.passThemes}>
              AI · Venture · Startups · Fintech · Media · Policy
            </p>
          </aside>
        </section>

        <section id="official-video" className={styles.videoSection}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div className={styles.videoFrame}>
              <iframe
                src={youtubeEmbedUrl}
                title="Web Summit Qatar 2026 | Official Trailer (official video)"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            <div>
              <p className={shared.sectionKicker}>Official trailer</p>
              <h2 className={shared.h2}>
                Inside <span>Web Summit Qatar.</span>
              </h2>
              <p className={shared.bodyText}>
                Watch the official Web Summit Qatar trailer from Web
                Summit&apos;s YouTube channel. The film is titled “Web Summit
                Qatar 2026 | Official Trailer.”
              </p>
              <p className={shared.bodyText}>
                The 2027 edition runs 31 January–3 February 2027 at the Doha
                Exhibition and Convention Center (DECC), with 30,000+ attendees,
                1,600 startups, and 150+ partners expected in Doha.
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
                  Web Summit on YouTube <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={summitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official summit site <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="overview" className={shared.section}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div className={shared.summitVisual}>
              <img
                src="/images/summits/websummit-qatar-2027.jpg"
                alt={imageAlt}
                width={2048}
                height={1365}
                className={shared.summitImage}
              />
              <span className={shared.visualTag}>
                Four days / DECC / Doha
              </span>
            </div>

            <div>
              <p className={shared.sectionKicker}>The summit</p>
              <h2 className={shared.h2}>
                The fourth edition, <span>in Doha.</span>
              </h2>
              <p className={shared.bodyText}>
                Web Summit Qatar 2027 is the fourth edition of Web Summit&apos;s
                Doha conference and runs from Sunday 31 January to Wednesday 3
                February 2027 at the Doha Exhibition and Convention Center
                (DECC). Organised by Web Summit, it brings founders, investors,
                policymakers, media, and technology companies together across
                nine content tracks and the Centre Stage.
              </p>
              <p className={shared.bodyText}>
                Qatar became the first MENA country to host Web Summit through
                a five-year partnership that began in 2024. The 2027 edition
                has sold out its startup programme, partner programme, and
                exhibition floor ahead of opening, with 1,600 startups set to
                showcase — around 80% from outside Qatar.
              </p>
              <p className={shared.sourceNote}>
                Dates, venue, and edition details are drawn from Web Summit
                Qatar&apos;s official website and Government Communications
                Office (GCO) updates. The official 2027 schedule is still to be
                published; confirm registration, travel, and programme details
                with the organiser before making plans.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.statsSection}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>2027 by the numbers</p>
                <h2 className={shared.h2}>
                  A sold-out floor, <span>a global room.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                Expected audience and confirmed participation figures published
                by Web Summit Qatar and Qatar&apos;s Government Communications
                Office ahead of the fourth edition.
              </p>
            </div>

            <div className={styles.statsGrid}>
              {stats.map((stat) => (
                <article key={stat.label} className={styles.statCard}>
                  <span className={styles.statValue}>{stat.value}</span>
                  <span className={styles.statLabel}>{stat.label}</span>
                  <p className={styles.statBody}>{stat.body}</p>
                </article>
              ))}
            </div>

            <p className={styles.audienceNote}>
              The expected audience also includes 400+ speakers, 800+
              investors, and 800+ media representatives. Attendance has grown
              from 15,000 to more than 30,000 in three editions.
            </p>
          </div>
        </section>

        <section className={shared.section}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>What&apos;s new for 2027</p>
                <h2 className={shared.h2}>
                  Bigger floor, <span>more ways to connect.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                The fourth edition expands the showfloor and the networking
                programme, with AI, robotics, venture, fintech, and media
                conversations across Doha.
              </p>
            </div>

            <div className={styles.featureGrid}>
              {updates.map((update, index) => (
                <article key={update.title} className={shared.focusCard}>
                  <span className={shared.focusIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{update.title}</h3>
                  <p>{update.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.trackSection}>
          <div className={shared.sectionInner}>
            <div className={shared.focusHeader}>
              <div>
                <p className={shared.sectionKicker}>Nine content tracks</p>
                <h2 className={shared.h2}>
                  Choose your <span>track.</span>
                </h2>
              </div>
              <p className={shared.focusIntro}>
                The official programme spans nine tracks and Centre Stage, from
                AI and venture capital to money, energy, policy, media,
                marketing, growth, and corporate innovation.
              </p>
            </div>

            <div className={styles.trackGrid}>
              {tracks.map((track, index) => (
                <a
                  key={track.slug}
                  href={`${summitUrl}tracks/${track.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.trackCard}
                >
                  <span className={styles.trackIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{track.name}</h3>
                  <p className={styles.trackTheme}>{track.theme}</p>
                  <span className={styles.trackArrow}>
                    Explore track <span aria-hidden="true">↗</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className={`${shared.section} ${shared.venueSection}`}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>Venue</p>
              <h2 className={shared.h2}>
                DECC, <span>West Bay.</span>
              </h2>
              <address className={shared.address}>
                Doha Exhibition and Convention Center (DECC)
                <br />
                West Bay, P.O. Box 10600
                <br />
                Doha, Qatar
              </address>
              <p className={shared.bodyText}>
                DECC sits in Doha&apos;s West Bay business district, next to
                City Center Mall and about a 20-minute drive from Hamad
                International Airport. DECC Metro Station on the Doha Metro Red
                Line stops beside the venue.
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

            <div className={`${shared.organizerCard} ${styles.venueCard}`}>
              <p className={shared.sectionKicker}>Venue at a glance</p>
              <h3>Doha Exhibition and Convention Center</h3>
              <p>
                The West Bay exhibition and convention venue has hosted Web
                Summit Qatar since its debut in 2024. It is served by its own
                Doha Metro station and is a short drive from the city&apos;s
                waterfront and Hamad International Airport.
              </p>
              <dl className={shared.organizerFacts}>
                <div>
                  <dt>Address</dt>
                  <dd>West Bay, P.O. Box 10600, Doha, Qatar</dd>
                </div>
                <div>
                  <dt>Metro</dt>
                  <dd>DECC station, Red Line</dd>
                </div>
                <div>
                  <dt>Airport</dt>
                  <dd>About 20 minutes from Hamad International Airport</dd>
                </div>
                <div>
                  <dt>Venue contact</dt>
                  <dd>
                    <a href="tel:+97440331111">+974 4033 1111</a> ·{" "}
                    <a href="mailto:info@decc.qa">info@decc.qa</a>
                  </dd>
                </div>
                <div>
                  <dt>Venue website</dt>
                  <dd>
                    <a
                      href={venueSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      decc.qa
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className={styles.sourceSection}>
          <div className={`${shared.sectionInner} ${shared.split}`}>
            <div>
              <p className={shared.sectionKicker}>Organised by</p>
              <h2 className={shared.h2}>
                Web Summit, <span>in Doha.</span>
              </h2>
              <p className={shared.bodyText}>
                Web Summit Qatar 2027 is organised by Web Summit as part of a
                five-year partnership with Qatar that began in 2024. Qatar is
                the first MENA country to host Web Summit, and Doha sits
                alongside Lisbon, Rio, and Vancouver in the company&apos;s
                event calendar.
              </p>
              <p className={shared.bodyText}>
                Qatar&apos;s Permanent Web Summit Organising Committee is
                chaired by Sheikh Jassim bin Mansour bin Jabor Al Thani,
                Director of the Government Communications Office (GCO).
              </p>
              <dl className={shared.organizerFacts}>
                <div>
                  <dt>Edition</dt>
                  <dd>Fourth edition</dd>
                </div>
                <div>
                  <dt>Organiser</dt>
                  <dd>
                    <a
                      href={organizersUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Web Summit
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Host city</dt>
                  <dd>Doha, Qatar</dd>
                </div>
                <div>
                  <dt>Support</dt>
                  <dd>
                    <a
                      href={supportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Web Summit Qatar support centre
                    </a>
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
                      qatar.websummit.com
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className={`${shared.organizerCard} ${styles.sourceCard}`}>
              <img
                src="/images/summits/websummit-qatar-2027-logo.png"
                alt="Web Summit Qatar 2027 logo"
                width={1340}
                height={243}
                className={styles.sourceLogo}
              />
              <p className={shared.sectionKicker}>Official sources</p>
              <h3>Read at the source</h3>
              <p>
                Details on this page are drawn from Web Summit Qatar&apos;s
                official website, Qatar&apos;s Government Communications
                Office, and reporting on the December 2026 media briefing.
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
                  href={tracksUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Content tracks <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={venueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Venue &amp; essentials <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={nightSummitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Night Summit <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={investorsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Investor information <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={scheduleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official schedule <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={gcoOverviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GCO event overview <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={mediaBriefingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Media briefing report <span aria-hidden="true">↗</span>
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
