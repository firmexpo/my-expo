import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublicDealers } from "@/app/lib/dealer-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import {
  dealerProfilePath,
  toPublicDealer,
  type PublicDealer,
} from "@/lib/dealers";
import {
  DEALERSHIP_FAQS,
  DEALERSHIPS_SEO_DESCRIPTION,
  DEALERSHIPS_SEO_TITLE,
  buildDealershipsJsonLd,
  serializeJsonLd,
} from "@/lib/dealership-seo";
import { site } from "@/lib/site";
import DealerDirectory from "./DealerDirectory";
import styles from "./dealerships.module.css";

export const dynamic = "force-dynamic";

const socialTitle = `${DEALERSHIPS_SEO_TITLE} — FirmExpo`;

export const metadata: Metadata = {
  title: DEALERSHIPS_SEO_TITLE,
  description: DEALERSHIPS_SEO_DESCRIPTION,
  keywords: [
    "industrial dealers directory",
    "industrial suppliers directory",
    "manufacturing dealers",
    "industrial automation dealers",
    "industrial equipment suppliers",
    "CNC machine dealers",
    "industrial distributor directory",
    "B2B supplier directory",
    "FirmExpo dealerships",
  ],
  alternates: {
    canonical: "/dealerships",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: socialTitle,
    description: DEALERSHIPS_SEO_DESCRIPTION,
    url: "/dealerships",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description: DEALERSHIPS_SEO_DESCRIPTION,
    site: site.twitterHandle,
    creator: site.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}

export default async function DealershipsPage() {
  let publicDealers: PublicDealer[] = [];
  let lastModified: string | undefined;

  try {
    const records = await getPublicDealers();
    publicDealers = records.map((record) => toPublicDealer(record));
    lastModified = records.reduce<string | undefined>((latest, record) => {
      const timestamp = Date.parse(record.updatedAt);
      if (Number.isNaN(timestamp)) return latest;
      if (!latest || timestamp > Date.parse(latest)) {
        return new Date(timestamp).toISOString();
      }
      return latest;
    }, undefined);
  } catch (error) {
    console.error("Failed to load public dealerships:", error);
  }

  const brandCount = new Set(
    publicDealers
      .flatMap((dealer) => dealer.brands ?? [])
      .map((brand) => brand.toLowerCase()),
  ).size;
  const specialtyCount = new Set(
    publicDealers
      .flatMap((dealer) => dealer.categories ?? [])
      .map((category) => category.toLowerCase()),
  ).size;
  const featuredDealer = publicDealers[0];

  const jsonLd = buildDealershipsJsonLd(publicDealers, lastModified);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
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
            <Link
              href="/dealerships"
              className={styles.active}
              aria-current="page"
            >
              Dealerships
            </Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <div className={styles.heroAutoHide}>
          <section className={styles.hero}>
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrow}>
                  FirmExpo / Dealership directory
                </p>
                <h1>
                  Dealers who keep
                  <br />
                  <span>industry moving.</span>
                </h1>
                <p className={styles.lead}>
                  Find manufacturing dealers and industrial suppliers on
                  FirmExpo. Compare the companies and brands they represent,
                  explore their specialties, and contact the dealer that fits
                  your next project.
                </p>
                <div className={styles.actions}>
                  <a href="#directory" className={styles.primaryButton}>
                    Browse dealerships <span aria-hidden="true">↓</span>
                  </a>
                  <a
                    href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                      "Dealership listing on FirmExpo",
                    )}`}
                    className={styles.secondaryButton}
                  >
                    List your dealership
                  </a>
                </div>
              </div>

              <aside
                className={styles.snapshot}
                aria-label="Dealership directory at a glance"
              >
                <div className={styles.snapshotTop}>
                  <span>Directory snapshot</span>
                  <span>{formatCount(publicDealers.length)} public</span>
                </div>

                <div className={styles.snapshotNext}>
                  <p className={styles.snapshotLabel}>
                    {featuredDealer ? "Newest listing" : "Directory status"}
                  </p>
                  {featuredDealer ? (
                    <>
                      <h2 className={styles.snapshotName}>
                        <Link href={dealerProfilePath(featuredDealer)}>
                          {featuredDealer.name}
                        </Link>
                      </h2>
                      {featuredDealer.companyName ? (
                        <p className={styles.snapshotCompany}>
                          {featuredDealer.companyName}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <h2 className={styles.snapshotName}>
                      Dealership directory
                    </h2>
                  )}
                </div>

                <dl className={styles.snapshotFacts}>
                  <div>
                    <dt>Listings</dt>
                    <dd>{formatCount(publicDealers.length)}</dd>
                  </div>
                  <div>
                    <dt>Brand lines</dt>
                    <dd>{formatCount(brandCount)}</dd>
                  </div>
                  <div>
                    <dt>Specialties</dt>
                    <dd>{formatCount(specialtyCount)}</dd>
                  </div>
                  <div>
                    <dt>Access</dt>
                    <dd>Always open</dd>
                  </div>
                </dl>

                <Link href="#directory" className={styles.snapshotLink}>
                  Browse dealers <span aria-hidden="true">↓</span>
                </Link>
              </aside>
            </div>
          </section>
        </div>

        <DealerDirectory dealers={publicDealers} />

        <section className={styles.faq} aria-labelledby="dealer-faq-title" style={{ display: "none" }}>
          <div className={styles.faqInner}>
            <div className={styles.faqHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  Dealership directory guide
                </p>
                <h2 id="dealer-faq-title" className={styles.h2}>
                  Dealers, suppliers &amp; <span>answers.</span>
                </h2>
              </div>
              <p className={styles.faqIntro}>
                What buyers and dealers need to know about finding, comparing,
                and listing industrial suppliers on FirmExpo.
              </p>
            </div>

            <div className={styles.faqGrid}>
              {DEALERSHIP_FAQS.map((faq, index) => (
                <article key={faq.question} className={styles.faqItem}>
                  <span className={styles.faqNumber} aria-hidden="true">
                    {formatCount(index + 1)}
                  </span>
                  <div>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>
                For dealers &amp; distributors
              </p>
              <h2>Put your dealership on the map.</h2>
              <p>
                Tell us which companies and brands you represent, the product
                areas you cover, and how buyers can reach your team. We will
                help you publish a listing in the FirmExpo dealer directory.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Dealership listing on FirmExpo",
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
