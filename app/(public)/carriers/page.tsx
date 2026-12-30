import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublicCarriers } from "@/app/lib/carrier-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import {
  CARRIER_COVERAGE_RANGE_LABELS,
  carrierCoverageAreaLabels,
  carrierProfilePath,
  toPublicCarrier,
  type PublicCarrier,
} from "@/lib/carriers";
import {
  CARRIER_FAQS,
  CARRIERS_SEO_DESCRIPTION,
  CARRIERS_SEO_TITLE,
  buildCarriersJsonLd,
  serializeJsonLd,
} from "@/lib/carrier-seo";
import { site } from "@/lib/site";
import CarrierDirectory from "./CarrierDirectory";
import SlideUpGuide from "@/components/SlideUpGuide";
import styles from "./carriers.module.css";

export const dynamic = "force-dynamic";

const socialTitle = `${CARRIERS_SEO_TITLE} — FirmExpo`;

export const metadata: Metadata = {
  title: CARRIERS_SEO_TITLE,
  description: CARRIERS_SEO_DESCRIPTION,
  keywords: [
    "shipping carriers directory",
    "freight companies",
    "logistics providers",
    "freight forwarders",
    "freight brokers",
    "country coverage",
    "ocean freight",
    "air freight",
    "road freight",
    "industrial shipping directory",
    "FirmExpo carriers",
  ],
  alternates: {
    canonical: "/carriers",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: socialTitle,
    description: CARRIERS_SEO_DESCRIPTION,
    url: "/carriers",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description: CARRIERS_SEO_DESCRIPTION,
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

export default async function CarriersPage() {
  let publicCarriers: PublicCarrier[] = [];
  let lastModified: string | undefined;

  try {
    const records = await getPublicCarriers();
    publicCarriers = records.map((record) => toPublicCarrier(record));
    lastModified = records.reduce<string | undefined>((latest, record) => {
      const timestamp = Date.parse(record.updatedAt);
      if (Number.isNaN(timestamp)) return latest;
      if (!latest || timestamp > Date.parse(latest)) {
        return new Date(timestamp).toISOString();
      }
      return latest;
    }, undefined);
  } catch (error) {
    console.error("Failed to load public shipping carriers:", error);
  }

  const serviceCount = new Set(
    publicCarriers
      .flatMap((carrier) => carrier.services ?? [])
      .map((service) => service.toLowerCase()),
  ).size;
  const coverageAreas = new Set<string>();
  for (const carrier of publicCarriers) {
    if (carrier.coverageRange === "worldwide") {
      coverageAreas.add(CARRIER_COVERAGE_RANGE_LABELS.worldwide);
    } else if (carrier.coverageRange === "selected_region") {
      for (const label of carrierCoverageAreaLabels(carrier)) {
        coverageAreas.add(label);
      }
    }
  }
  const featuredCarrier = publicCarriers[0];

  const jsonLd = buildCarriersJsonLd(publicCarriers, lastModified);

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
            <Link href="/launches">Launches</Link>
            <Link href="/events">Events</Link>
            <Link
              href="/carriers"
              className={styles.active}
              aria-current="page"
            >
              Carriers
            </Link>
            <Link href="/shipping-quotes">Quotes</Link>
            <Link href="/dealerships">Dealerships</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <div className={styles.heroAutoHide}>
          <section className={styles.hero}>
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrow}>FirmExpo / Carrier directory</p>
                <h1>
                  Carriers who keep
                  <br />
                  <span>supply chains moving.</span>
                </h1>
                <p className={styles.lead}>
                  Find shipping carriers, freight forwarders, freight brokers,
                  and logistics companies on FirmExpo. Compare their services,
                  coverage regions and countries, and contact details, then
                  connect with the company that fits your shipment.
                </p>
                <div className={styles.actions}>
                  <a href="#directory" className={styles.primaryButton}>
                    Browse carriers <span aria-hidden="true">↓</span>
                  </a>
                  <a
                    href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                      "Carrier listing on FirmExpo",
                    )}`}
                    className={styles.secondaryButton}
                  >
                    List your company
                  </a>
                </div>
              </div>

              <aside
                className={styles.snapshot}
                aria-label="Carrier directory at a glance"
              >
                <div className={styles.snapshotTop}>
                  <span>Directory snapshot</span>
                  <span>{formatCount(publicCarriers.length)} public</span>
                </div>

                <div className={styles.snapshotNext}>
                  <p className={styles.snapshotLabel}>
                    {featuredCarrier ? "Newest listing" : "Directory status"}
                  </p>
                  {featuredCarrier ? (
                    <>
                      <h2 className={styles.snapshotName}>
                        <Link href={carrierProfilePath(featuredCarrier)}>
                          {featuredCarrier.name}
                        </Link>
                      </h2>
                      {featuredCarrier.services?.length ? (
                        <p className={styles.snapshotCompany}>
                          {featuredCarrier.services.slice(0, 2).join(" · ")}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <h2 className={styles.snapshotName}>Carrier directory</h2>
                  )}
                </div>

                <dl className={styles.snapshotFacts}>
                  <div>
                    <dt>Listings</dt>
                    <dd>{formatCount(publicCarriers.length)}</dd>
                  </div>
                  <div>
                    <dt>Service types</dt>
                    <dd>{formatCount(serviceCount)}</dd>
                  </div>
                  <div>
                    <dt>Coverage areas</dt>
                    <dd>{formatCount(coverageAreas.size)}</dd>
                  </div>
                  <div>
                    <dt>Access</dt>
                    <dd>Always open</dd>
                  </div>
                </dl>

                <Link href="#directory" className={styles.snapshotLink}>
                  Browse carriers <span aria-hidden="true">↓</span>
                </Link>
              </aside>
            </div>
          </section>
        </div>

        <CarrierDirectory carriers={publicCarriers} />

        <SlideUpGuide
          kicker="Carrier directory guide"
          titleLead="Shipping, freight &"
          titleAccent="answers."
          teaserText="Quick answers for shippers and carriers on searching, comparing, and listing on FirmExpo."
          sheetIntro="What shippers and carriers need to know about finding, comparing, and listing shipping services on FirmExpo."
          openLabel="Open directory guide"
          closeLabel="Close carrier directory guide"
          faqs={CARRIER_FAQS}
        />

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>
                For carriers &amp; freight companies
              </p>
              <h2>Put your company on the map.</h2>
              <p>
                Tell us which shipping services you provide, the regions or
                countries you cover, and how shippers can reach your team. We
                will help you publish a listing in the FirmExpo carrier
                directory.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Carrier listing on FirmExpo",
                )}`}
                className={styles.primaryButton}
              >
                Talk to FirmExpo <span aria-hidden="true">↗</span>
              </a>
              <Link href="/shipping-quotes" className={styles.secondaryButton}>
                Request a shipping quote
              </Link>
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
