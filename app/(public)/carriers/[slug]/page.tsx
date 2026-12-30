import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { getPublicCarrierById } from "@/app/lib/carrier-service";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import Stage from "@/components/Stage";
import {
  CARRIER_COVERAGE_RANGE_LABELS,
  carrierCoverageAreaLabels,
  carrierIdFromProfileSlug,
  carrierInitials,
  carrierProfilePath,
  isValidCarrierUrl,
  normalizeCarrierWebsite,
  toPublicCarrier,
} from "@/lib/carriers";
import {
  buildCarrierProfileDescription,
  buildCarrierProfileJsonLd,
  buildCarrierProfileKeywords,
  buildCarrierProfileTitle,
  serializeJsonLd,
} from "@/lib/carrier-seo";
import { site } from "@/lib/site";
import carrierStyles from "../carriers.module.css";
import styles from "./carrier-profile.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const loadPublicCarrier = cache(async (slug: string) => {
  const id = carrierIdFromProfileSlug(slug);
  if (!id) return null;

  const record = await getPublicCarrierById(id);
  if (!record) return null;

  return {
    carrier: toPublicCarrier(record),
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
  if (!value || !isValidCarrierUrl(value)) return null;
  return normalizeCarrierWebsite(value);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadPublicCarrier(slug);

  if (!loaded) {
    return {
      title: "Carrier not found",
      robots: { index: false, follow: false },
    };
  }

  const { carrier } = loaded;
  const title = buildCarrierProfileTitle(carrier);
  const description = buildCarrierProfileDescription(carrier);
  const path = carrierProfilePath(carrier);
  const socialTitle = `${carrier.name} — Shipping Carrier & Freight Company`;
  const image =
    publicAssetUrl(carrier.coverImageUrl) || publicAssetUrl(carrier.logoUrl);
  const imageAlt = carrier.coverImageUrl
    ? `Cover image for ${carrier.name}`
    : `${carrier.name} logo`;
  const images = image ? [{ url: image, alt: imageAlt }] : undefined;

  return {
    title: { absolute: title },
    description,
    keywords: buildCarrierProfileKeywords(carrier),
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

export default async function CarrierProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const loaded = await loadPublicCarrier(slug);

  if (!loaded) notFound();

  const { carrier, updatedAt } = loaded;
  const canonicalPath = carrierProfilePath(carrier);
  if (`/carriers/${slug}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }

  const website = publicAssetUrl(carrier.website) || "";
  const phoneHref = carrier.phone
    ? `tel:${carrier.phone.replace(/[^\d+]/g, "")}`
    : "";
  const contactPerson = [carrier.contactName, carrier.contactRole]
    .filter(Boolean)
    .join(" · ");
  const services = carrier.services ?? [];
  const coverageAreaLabels = carrierCoverageAreaLabels(carrier);
  const hasCoverageRange = Boolean(carrier.coverageRange);
  const hasContactDetails = Boolean(
    contactPerson || carrier.email || carrier.phone || website || carrier.address,
  );
  const hasMainDetails = Boolean(carrier.description || services.length);
  const hasSidebar = hasCoverageRange || hasContactDetails;
  const hasDetails = hasMainDetails || hasSidebar;
  const jsonLd = buildCarrierProfileJsonLd(carrier, updatedAt);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <main className={carrierStyles.page}>
        <header className={carrierStyles.header}>
          <Link
            href="/"
            className={carrierStyles.brand}
            aria-label="FirmExpo home"
          >
            <Image
              src="/svg/logo.svg"
              alt="FirmExpo — your business on display"
              width={139}
              height={78}
              priority
              className={carrierStyles.logo}
            />
          </Link>

          <nav className={carrierStyles.nav} aria-label="Primary">
            <Link href="/">Home</Link>
            <Link href="/summits">Summits</Link>
            <Link href="/launches">Launches</Link>
            <Link href="/events">Events</Link>
            <Link
              href="/carriers"
              className={carrierStyles.active}
              aria-current="true"
            >
              Carriers
            </Link>
            <Link href="/shipping-quotes">Quotes</Link>
            <Link href="/dealerships">Dealerships</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <div className={styles.shell}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/carriers">Carriers</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{carrier.name}</span>
          </nav>

          <section
            className={styles.hero}
            aria-labelledby="carrier-profile-title"
          >
            {carrier.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.heroImage}
                src={carrier.coverImageUrl}
                alt={`Cover image for ${carrier.name}`}
              />
            ) : (
              <div className={styles.heroFallback} aria-hidden="true">
                <span>{carrierInitials(carrier.name)}</span>
              </div>
            )}
            <div className={styles.heroShade} aria-hidden="true" />

            <div className={styles.heroInner}>
              <div className={styles.heroIdentity}>
                {carrier.logoUrl ? (
                  <div className={styles.logo}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={carrier.logoUrl}
                      alt={`${carrier.name} logo`}
                    />
                  </div>
                ) : null}
                <div className={styles.identityCopy}>
                  <p className={styles.kicker}>Carrier profile</p>
                  <h1 id="carrier-profile-title">{carrier.name}</h1>
                </div>
              </div>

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
                {carrier.email ? (
                  <a
                    className={styles.secondaryAction}
                    href={`mailto:${carrier.email}?subject=${encodeURIComponent(
                      `Carrier enquiry via FirmExpo — ${carrier.name}`,
                    )}`}
                  >
                    Email carrier
                  </a>
                ) : null}
                <Link
                  href={`/shipping-quotes?carrier=${encodeURIComponent(carrier.id)}#request`}
                  className={
                    website
                      ? styles.secondaryAction
                      : styles.primaryAction
                  }
                >
                  Request a quote
                </Link>
              </div>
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
                  {carrier.description ? (
                    <section className={`${styles.panel} ${styles.aboutPanel}`}>
                      <p className={styles.panelKicker}>Carrier overview</p>
                      <h2>About {carrier.name}</h2>
                      <p className={styles.aboutText}>{carrier.description}</p>
                    </section>
                  ) : null}

                  {services.length ? (
                    <section className={styles.panel}>
                      <h2>Services</h2>
                      <ul
                        className={`${styles.chipList} ${styles.categoryList}`}
                      >
                        {services.map((service) => (
                          <li key={service}>{service}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              ) : null}

              {hasSidebar ? (
                <aside className={styles.sidebar} aria-label="Carrier details">
                  {hasCoverageRange && carrier.coverageRange ? (
                    <section className={styles.sideCard}>
                      <h2>Coverage areas</h2>
                      {coverageAreaLabels.length ? (
                        <ul className={styles.supplyRegionList}>
                          {coverageAreaLabels.map((areaLabel) => (
                            <li key={areaLabel}>{areaLabel}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className={styles.supplyValue}>
                          {CARRIER_COVERAGE_RANGE_LABELS[carrier.coverageRange]}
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
                        {carrier.email ? (
                          <li>
                            <MailIcon />
                            <a href={`mailto:${carrier.email}`}>
                              {carrier.email}
                            </a>
                          </li>
                        ) : null}
                        {carrier.phone ? (
                          <li>
                            <PhoneIcon />
                            <a href={phoneHref}>{carrier.phone}</a>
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
                        {carrier.address ? (
                          <li>
                            <PinIcon />
                            <span>{carrier.address}</span>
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
              This carrier has not published additional details yet. Contact
              FirmExpo for more information.
            </p>
          )}

          <p className={styles.footerNote}>
            Only information this carrier has chosen to publish is shown here.
          </p>

          <div className={styles.bottomNav}>
            <Link href="/carriers#directory" className={styles.backLink}>
              <span aria-hidden="true">←</span> All carriers
            </Link>
            <a
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                `Carrier listing on FirmExpo — ${carrier.name}`,
              )}`}
              className={styles.claimLink}
            >
              Is this your company? <span aria-hidden="true">↗</span>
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
