import type { Metadata } from "next";
import Link from "next/link";
import { getPublicDealers } from "@/app/lib/dealer-service";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { toPublicDealer, type PublicDealer } from "@/lib/dealers";
import { site } from "@/lib/site";
import DealerDirectory from "./DealerDirectory";
import styles from "./dealerships.module.css";

export const dynamic = "force-dynamic";

const directoryDescription =
  "Browse the FirmExpo dealership directory to find manufacturing dealers and industrial suppliers, the companies and brands they represent, and how to get in touch.";

export const metadata: Metadata = {
  title: "Dealerships & Industrial Suppliers",
  description: directoryDescription,
  keywords: [
    "dealership directory",
    "manufacturing dealers",
    "industrial suppliers",
    "industrial automation dealers",
    "CNC machine dealers",
    "distributor directory",
    "B2B dealer network",
    "FirmExpo dealers",
  ],
  alternates: {
    canonical: "/dealerships",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Dealerships & Industrial Suppliers — FirmExpo",
    description: directoryDescription,
    url: "/dealerships",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "Dealerships & Industrial Suppliers — FirmExpo",
    description: directoryDescription,
    site: site.twitterHandle,
    creator: site.twitterHandle,
  },
};

function formatCount(value: number): string {
  return String(value).padStart(2, "0");
}

export default async function DealershipsPage() {
  let publicDealers: PublicDealer[] = [];

  try {
    const records = await getPublicDealers();
    publicDealers = records.map((record) => toPublicDealer(record));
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "FirmExpo Dealership Directory",
    description: directoryDescription,
    url: `${site.url}/dealerships`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: publicDealers.length,
      itemListElement: publicDealers.map((dealer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${site.url}/dealerships#dealer-${dealer.id}`,
        name: dealer.name,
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
                        <Link href={`#dealer-${featuredDealer.id}`}>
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
