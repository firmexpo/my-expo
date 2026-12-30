import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { getPublicDealerById } from "@/app/lib/dealer-service";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import Stage from "@/components/Stage";
import {
  DEALER_SUPPLY_RANGE_LABELS,
  DEALER_SUPPLY_REGION_LABELS,
  dealerIdFromProfileSlug,
  dealerInitials,
  dealerProfilePath,
  isValidDealerUrl,
  normalizeDealerWebsite,
  toPublicDealer,
} from "@/lib/dealers";
import {
  buildDealerProfileDescription,
  buildDealerProfileJsonLd,
  buildDealerProfileKeywords,
  buildDealerProfileTitle,
  serializeJsonLd,
} from "@/lib/dealership-seo";
import { site } from "@/lib/site";
import dealerStyles from "../dealerships.module.css";
import styles from "./dealer-profile.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const loadPublicDealer = cache(async (slug: string) => {
  const id = dealerIdFromProfileSlug(slug);
  if (!id) return null;

  const record = await getPublicDealerById(id);
  if (!record) return null;

  return {
    dealer: toPublicDealer(record),
    updatedAt: record.updatedAt,
  };
});

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3h3l1.6 4.2-2 1.6a15 15 0 0 0 5.6 5.6l1.6-2L21 14v3a2 2 0 0 1-2.2 2A17 17 0 0 1 5 5.2 2 2 0 0 1 7 3Z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.4 4 5.4 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.4-4-9s1.4-6.6 4-9Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 5.5-8 11-8 11s-8-5.5-8-11a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function displayWebsite(url: string): string {
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname;
    return `${parsed.hostname}${path}`;
  } catch {
    return url;
  }
}

function publicAssetUrl(value?: string): string | null {
  if (!value || !isValidDealerUrl(value)) return null;
  return normalizeDealerWebsite(value);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadPublicDealer(slug);

  if (!loaded) {
    return {
      title: "Supplier not found",
      robots: { index: false, follow: false },
    };
  }

  const { dealer } = loaded;
  const title = buildDealerProfileTitle(dealer);
  const description = buildDealerProfileDescription(dealer);
  const path = dealerProfilePath(dealer);
  const socialTitle = `${dealer.name} — Industrial Dealer & Supplier`;
  const image = publicAssetUrl(dealer.coverImageUrl) || publicAssetUrl(dealer.logoUrl);
  const imageAlt = dealer.coverImageUrl
    ? `Cover image for ${dealer.name}`
    : `${dealer.name} logo`;
  const images = image ? [{ url: image, alt: imageAlt }] : undefined;

  return {
    title: { absolute: title },
    description,
    keywords: buildDealerProfileKeywords(dealer),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: socialTitle,
      description,
      url: path,
      locale: site.locale,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      site: site.twitterHandle,
      creator: site.twitterHandle,
      ...(images ? { images } : {}),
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
}

export default async function DealerProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const loaded = await loadPublicDealer(slug);

  if (!loaded) notFound();

  const { dealer, updatedAt } = loaded;
  const canonicalPath = dealerProfilePath(dealer);
  if (`/dealerships/${slug}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }

  const website = publicAssetUrl(dealer.website) || "";
  const phoneHref = dealer.phone
    ? `tel:${dealer.phone.replace(/[^\d+]/g, "")}`
    : "";
  const contactPerson = [dealer.contactName, dealer.contactRole]
    .filter(Boolean)
    .join(" · ");
  const brands = dealer.brands ?? [];
  const categories = dealer.categories ?? [];
  const highlights = dealer.highlights ?? [];
  const supplyRegionLabels =
    dealer.supplyRange === "selected_region"
      ? (dealer.supplyRegions ?? [])
          .map((region) => DEALER_SUPPLY_REGION_LABELS[region])
          .filter((label): label is string => Boolean(label))
      : [];
  const hasSupplyRange = Boolean(dealer.supplyRange);
  const hasContactDetails = Boolean(
    contactPerson || dealer.email || dealer.phone || website || dealer.address,
  );
  const hasMainDetails = Boolean(
    dealer.description ||
      brands.length ||
      categories.length ||
      highlights.length,
  );
  const hasSidebar = hasSupplyRange || hasContactDetails;
  const hasDetails = hasMainDetails || hasSidebar;
  const jsonLd = buildDealerProfileJsonLd(dealer, updatedAt);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <main className={dealerStyles.page}>
        <header className={dealerStyles.header}>
          <Link href="/" className={dealerStyles.brand} aria-label="FirmExpo home">
            <Image
              src="/svg/logo.svg"
              alt="FirmExpo — your business on display"
              width={139}
              height={78}
              priority
              className={dealerStyles.logo}
            />
          </Link>

          <nav className={dealerStyles.nav} aria-label="Primary">
            <Link href="/">Home</Link>
            <Link href="/summits">Summits</Link>
            <Link href="/launches">Launches</Link>
            <Link href="/events">Events</Link>
            <Link href="/carriers">Carriers</Link>
            <Link href="/shipping-quotes">Quotes</Link>
            <Link
              href="/dealerships"
              className={dealerStyles.active}
              aria-current="true"
            >
              Dealerships
            </Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <div className={styles.shell}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/dealerships">Dealerships</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{dealer.name}</span>
          </nav>

          <section
            className={styles.hero}
            aria-labelledby="dealer-profile-title"
          >
            {dealer.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.heroImage}
                src={dealer.coverImageUrl}
                alt={`Cover image for ${dealer.name}`}
              />
            ) : (
              <div className={styles.heroFallback} aria-hidden="true">
                <span>{dealerInitials(dealer.name)}</span>
              </div>
            )}
            <div className={styles.heroShade} aria-hidden="true" />

            <div className={styles.heroInner}>
              <div className={styles.heroIdentity}>
                {dealer.logoUrl ? (
                  <div className={styles.logo}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={dealer.logoUrl} alt={`${dealer.name} logo`} />
                  </div>
                ) : null}
                <div className={styles.identityCopy}>
                  <p className={styles.kicker}>Supplier profile</p>
                  <h1 id="dealer-profile-title">{dealer.name}</h1>
                  {dealer.companyName ? (
                    <p className={styles.company}>{dealer.companyName}</p>
                  ) : null}
                </div>
              </div>

              {website || dealer.email ? (
                <div className={styles.heroActions}>
                  {website ? (
                    <a
                      className={styles.primaryAction}
                      href={website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit website <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  {dealer.email ? (
                    <a
                      className={styles.secondaryAction}
                      href={`mailto:${dealer.email}?subject=${encodeURIComponent(
                        `Dealership enquiry via FirmExpo — ${dealer.name}`,
                      )}`}
                    >
                      Email dealer
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>

          {hasDetails ? (
            <div
              className={`${styles.bodyGrid} ${
                hasSidebar ? "" : styles.singleColumn
              }`}
            >
              {hasMainDetails ? (
                <div className={styles.mainColumn}>
                  {dealer.description ? (
                    <section className={`${styles.panel} ${styles.aboutPanel}`}>
                      <p className={styles.panelKicker}>Dealership overview</p>
                      <h2>About {dealer.name}</h2>
                      <p className={styles.aboutText}>{dealer.description}</p>
                    </section>
                  ) : null}

                  {brands.length || categories.length ? (
                    <div className={styles.detailGrid}>
                      {brands.length ? (
                        <section className={styles.panel}>
                          <h2>Companies represented</h2>
                          <ul className={`${styles.chipList} ${styles.brandList}`}>
                            {brands.map((brand) => (
                              <li key={brand}>{brand}</li>
                            ))}
                          </ul>
                        </section>
                      ) : null}
                      {categories.length ? (
                        <section className={styles.panel}>
                          <h2>Specialties</h2>
                          <ul
                            className={`${styles.chipList} ${styles.categoryList}`}
                          >
                            {categories.map((category) => (
                              <li key={category}>{category}</li>
                            ))}
                          </ul>
                        </section>
                      ) : null}
                    </div>
                  ) : null}

                  {highlights.length ? (
                    <section className={styles.panel}>
                      <h2>Highlights</h2>
                      <ul className={styles.highlightList}>
                        {highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              ) : null}

              {hasSidebar ? (
                <aside className={styles.sidebar} aria-label="Supplier details">
                  {hasSupplyRange && dealer.supplyRange ? (
                    <section className={styles.sideCard}>
                      <h2>Supply coverage</h2>
                      {supplyRegionLabels.length ? (
                        <ul className={styles.supplyRegionList}>
                          {supplyRegionLabels.map((regionLabel) => (
                            <li key={regionLabel}>{regionLabel}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className={styles.supplyValue}>
                          {DEALER_SUPPLY_RANGE_LABELS[dealer.supplyRange]}
                        </p>
                      )}
                    </section>
                  ) : null}

                  {hasContactDetails ? (
                    <section className={styles.sideCard}>
                      <h2>Contact details</h2>
                      {contactPerson ? (
                        <div className={styles.contactPerson}>
                          <p className={styles.contactLabel}>Contact person</p>
                          <p className={styles.contactName}>{contactPerson}</p>
                        </div>
                      ) : null}
                      <ul className={styles.contactList}>
                        {dealer.email ? (
                          <li>
                            <MailIcon />
                            <a href={`mailto:${dealer.email}`}>{dealer.email}</a>
                          </li>
                        ) : null}
                        {dealer.phone ? (
                          <li>
                            <PhoneIcon />
                            <a href={phoneHref}>{dealer.phone}</a>
                          </li>
                        ) : null}
                        {website ? (
                          <li>
                            <GlobeIcon />
                            <a href={website} target="_blank" rel="noreferrer">
                              {displayWebsite(website)}
                            </a>
                          </li>
                        ) : null}
                        {dealer.address ? (
                          <li>
                            <PinIcon />
                            <span>{dealer.address}</span>
                          </li>
                        ) : null}
                      </ul>
                    </section>
                  ) : null}
                </aside>
              ) : null}
            </div>
          ) : (
            <p className={styles.emptyNote}>
              This dealer has not published additional details yet. Contact
              FirmExpo for more information.
            </p>
          )}

          <p className={styles.footerNote}>
            Only information this dealer has chosen to publish is shown here.
          </p>

          <div className={styles.bottomNav}>
            <Link href="/dealerships#directory" className={styles.backLink}>
              <span aria-hidden="true">←</span> All dealerships
            </Link>
            <a
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                `Dealership listing on FirmExpo — ${dealer.name}`,
              )}`}
              className={styles.claimLink}
            >
              Is this your dealership? <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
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
