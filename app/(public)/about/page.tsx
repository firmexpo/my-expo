import type { Metadata } from "next";
import Link from "next/link";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { steps } from "@/lib/content";
import { site } from "@/lib/site";
import styles from "./about.module.css";

const aboutDescription =
  "Learn about FirmExpo, the digital exposition platform where companies showcase innovations, explore industries, find events, stream live summits, and build global connections.";

export const metadata: Metadata = {
  title: "About",
  description: aboutDescription,
  keywords: [
    "about FirmExpo",
    "digital exposition platform",
    "virtual trade show",
    "Firm Expo mission",
    "business exhibition platform",
    "global B2B outreach",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `About ${site.name} — ${site.tagline}`,
    description: aboutDescription,
    url: "/about",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: `About ${site.name} — ${site.tagline}`,
    description: aboutDescription,
    site: site.twitterHandle,
    creator: site.twitterHandle,
  },
};

const perspectives = [
  {
    title: "Digital showcase",
    body: "Where companies digitally expose their innovations — one permanent, explorable exhibition of what a business has built, where it is headed, and what it stands for.",
  },
  {
    title: "Library of industries",
    body: "A library of industries and the solutions within them, providing global B2B outreach and hassle-free business interest across markets.",
  },
  {
    title: "Industrial events locator",
    body: "Find upcoming business events at nearby venues or on the global stage, indexed for quick search so the events that matter are easy to reach.",
  },
  {
    title: "Live conventions and summits",
    body: "Join the business conventions and summits you are interested in as they stream live, and catch the ideas they bring wherever you are.",
  },
  {
    title: "Dealer and shipping connections",
    body: "Build connections with dealers and shipping communities through a network that supports real relationships across the supply and distribution chain.",
  },
  {
    title: "FirmExpo community",
    body: "Be part of a shared global business exposition network — a place where companies and audiences grow together and join the FirmExpo community.",
  },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${site.url}/about#webpage`,
    url: `${site.url}/about`,
    name: `About ${site.name}`,
    description: aboutDescription,
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": `${site.url}/#organization` },
    inLanguage: site.language,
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
            <Link href="/summits">Summits</Link>
            <Link href="/launches">Launches</Link>
            <Link href="/events">Events</Link>
            <Link href="/carriers">Carriers</Link>
            <Link href="/shipping-quotes">Quotes</Link>
            <Link href="/dealerships">Dealerships</Link>
            {/* <Link href="/demo">Demo</Link> */}
            <Link href="/about" className={styles.active} aria-current="page">
              About
            </Link>
            {/* <a href="#contact">Contact</a> */}
          </nav>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>About FirmExpo</p>
            <h1>
              Your business,
              <br />
              <span>on display.</span>
            </h1>
            <p className={styles.lead}>
              FirmExpo is a digital exposition platform where companies
              showcase what they build, visitors discover the industries and
              events shaping their field, and businesses connect across
              markets, dealers, shipping, and community.
            </p>
            <div className={styles.actions}>
              <Link href="/demo" className={styles.primaryButton}>
                Explore the demo <span aria-hidden="true">↗</span>
              </Link>
              <a href={`mailto:${site.email}`} className={styles.secondaryButton}>
                Talk to us
              </a>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualMeta}>
              <span>FirmExpo / Digital exposition</span>
              <span>Always in session</span>
            </div>
            <img
              src="/svg/hero-1.svg"
              alt="Visitors exploring a company's digital exhibition booth"
              width={1106}
              height={701}
              className={styles.heroIllustration}
            />
            <div className={styles.visualFooter}>
              <span>Showcase</span>
              <span>Industries</span>
              <span>Events</span>
              <span>Community</span>
            </div>
          </div>
        </section>

        <section className={styles.quoteSection}>
          <figure className={styles.quoteWrap}>
            <span className={styles.quoteMark} aria-hidden="true">
              &ldquo;
            </span>
            <div>
              <blockquote className={styles.quoteText}>
                Most of what a company builds never reaches the people
                who&apos;d care about it. FirmExpo gives that work an{" "}
                <span>actual exhibition</span> — built to be explored, not
                announced once and forgotten.
              </blockquote>
              <figcaption className={styles.quoteAttr}>
                Why we&apos;re building it
              </figcaption>
            </div>
          </figure>
        </section>

        <section className={styles.section}>
          <div className={`${styles.sectionInner} ${styles.split}`}>
            <div>
              <p className={styles.sectionKicker}>Who we are</p>
              <h2 className={styles.h2}>
                A permanent home for <span>what businesses build.</span>
              </h2>
              <p className={styles.bodyText}>
                Firm Expo is a digital exposition, open longer and reachable
                further than any trade-show floor. It gives companies a
                permanent, well-designed space to show their innovations,
                goals, and displays — and gives visitors a place to see
                what&apos;s actually being built, not just what&apos;s being
                marketed.
              </p>
              <p className={styles.bodyText}>
                From a single product to a research roadmap, every exhibit is
                built to be explored: company profiles, products, team members,
                dealerships, locations, and a go-live flow that keeps the story
                current.
              </p>
            </div>

            <div className={styles.visualCollage}>
              <img
                src="/images/who-we-are-1.png"
                alt="Precision CNC cutting tools on a manufacturing production line"
                width={692}
                height={764}
                className={styles.collageMain}
              />
              <img
                src="/images/who-we-are-2.png"
                alt="Robotic arm tending a CNC machine in an automated factory"
                width={692}
                height={527}
                className={styles.collageInset}
              />
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.perspectives}`}>
          <div className={styles.sectionInner}>
            <div className={styles.perspectivesHeader}>
              <div>
                <p className={styles.sectionKicker}>What you can do</p>
                <h2 className={styles.h2}>
                  Six perspectives <span>on a business.</span>
                </h2>
              </div>
              <p className={styles.perspectivesIntro}>
                FirmExpo approaches a company from six angles, so every part of
                the story has a place on the floor.
              </p>
            </div>

            <div className={styles.perspectiveGrid}>
              {perspectives.map((perspective, index) => (
                <article key={perspective.title} className={styles.perspectiveCard}>
                  <h3>{perspective.title}</h3>
                  <p>{perspective.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.whySection}`}>
          <div className={`${styles.sectionInner} ${styles.split}`}>
            <div className={styles.whyVisual}>
              <img
                src="/images/why-building.png"
                alt="Automated robotic production line inside a factory"
                width={467}
                height={483}
                className={styles.whyImage}
              />
            </div>

            <div>
              <p className={styles.sectionKicker}>Why we&apos;re building it</p>
              <h2 className={styles.h2}>
                An exposition <span>without the plane ticket.</span>
              </h2>
              <p className={styles.bodyText}>
                We think an exposition shouldn&apos;t require a plane ticket or
                a trade-show booth fee. Firm Expo is the digital version: open
                longer, reachable further, and free from the noise of a
                conference floor.
              </p>
              <p className={styles.bodyText}>
                Companies get a permanent, well-designed home for their story.
                Visitors get a place to see what&apos;s actually being built,
                not just what&apos;s being marketed.
              </p>
              <ul className={styles.pointList}>
                <li>Always open, worldwide</li>
                <li>A permanent exhibition, not a listing</li>
                <li>Built to be explored, updated as you grow</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <p className={styles.sectionKicker}>For exhibitors</p>
            <h2 className={styles.h2}>
              From a short note <span>to a live exhibit.</span>
            </h2>
            <p className={styles.bodyText}>
              Three steps put your company on the floor.
            </p>

            <div className={styles.stepsGrid}>
              {steps.map((step, index) => (
                <article key={step.title} className={styles.stepCard}>
                  <img
                    src={step.icon}
                    alt={`${step.title} icon`}
                    aria-hidden="true"
                    width={36}
                    height={36}
                    className={styles.stepIcon}
                  />
                  <div>
                    <span className={styles.stepLabel}>
                      Step {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>Your company, next</p>
              <h2>Bring your business to the floor.</h2>
              <p>
                Explore the demo exhibition, or write to us about the product,
                research effort, or roadmap you want to show.
              </p>
              <div className={styles.ctaEmails}>
                <a href={`mailto:${site.email}`}>{site.email}</a>
                <a href={`mailto:${site.communityEmail}`}>{site.communityEmail}</a>
              </div>
            </div>

            <div className={styles.ctaActions}>
              <Link href="/demo" className={styles.primaryButton}>
                Explore the demo <span aria-hidden="true">↗</span>
              </Link>
              <a href={`mailto:${site.email}`} className={styles.ghostButton}>
                Email FirmExpo
              </a>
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
