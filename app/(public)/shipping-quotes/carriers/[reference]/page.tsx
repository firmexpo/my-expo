import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCarrierRequestDetail,
  getPublicCarrierOptions,
} from "@/app/lib/shipping-quote-service";
import { getRecaptchaSiteKey } from "@/lib/recaptcha";
import {
  SHIPPING_QUOTE_MODE_LABELS,
  formatQuoteDate,
  formatQuoteDateTime,
} from "@/lib/shipping-quotes";
import CarrierOfferForm from "../../CarrierOfferForm";
import styles from "../../shipping-quotes.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ carrier?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { reference } = await params;
  return {
    title: `Quote ${decodeURIComponent(reference)} — Carrier Quote Desk`,
    description: "Submit a freight quote for an open FirmExpo shipment.",
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    value,
  );
}

export default async function CarrierQuoteRequestPage({
  params,
  searchParams,
}: PageProps) {
  const { reference } = await params;
  const search = await searchParams;
  const request = await getCarrierRequestDetail(decodeURIComponent(reference));
  if (!request) notFound();

  let carriers = [] as Awaited<ReturnType<typeof getPublicCarrierOptions>>;
  if (request.acceptingOffers) {
    try {
      carriers = await getPublicCarrierOptions();
    } catch (error) {
      console.error("Failed to load carriers for carrier quote form:", error);
    }
  }

  const initialCarrierId =
    typeof search.carrier === "string" ? search.carrier : "";

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.sectionInner}>
          <div className={styles.heroCopy}>
            <Link href="/shipping-quotes/carriers" className={styles.topLink}>
              ← Back to open shipments
            </Link>
            <p className={styles.eyebrow}>Carrier quote desk / {request.reference}</p>
            <h1>
              Quote this <span>shipment.</span>
            </h1>
            <p className={styles.lead}>
              {request.originCity}, {request.originCountry} to{" "}
              {request.destinationCity}, {request.destinationCountry}. Review
              the shipment details carefully, then submit a competitive rate
              with clear terms and transit time.
            </p>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionMist}`}>
        <div className={styles.sectionInner}>
          {!request.acceptingOffers ? (
            <div className={`${styles.banner} ${styles.bannerClosed}`}>
              <strong>This shipment is no longer accepting quotes.</strong>{" "}
              The request has been {request.status.toLowerCase()} by FirmExpo or
              the shipper. Browse the quote desk for other open shipments.
            </div>
          ) : null}

          <article className={`${styles.summaryCard} ${styles.summaryBlock}`}>
            <div className={styles.summaryHead}>
              <div>
                <span className={styles.reference}>{request.reference}</span>
                <h2 className={styles.summaryTitle} style={{ marginTop: 8 }}>
                  {request.originCity} → {request.destinationCity}
                </h2>
                <p className={styles.summarySub}>
                  Posted {formatQuoteDateTime(request.createdAt)}
                </p>
              </div>
              <div className={styles.badgeRow}>
                <span className={`${styles.badge} ${styles.badgeEmber}`}>
                  {SHIPPING_QUOTE_MODE_LABELS[request.mode]}
                </span>
                {request.preferredCarrierName ? (
                  <span className={styles.badge}>
                    Preferred carrier: {request.preferredCarrierName}
                  </span>
                ) : (
                  <span className={styles.badge}>Open to all carriers</span>
                )}
              </div>
            </div>

            <div className={styles.summaryGrid}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Origin</span>
                <span className={styles.summaryValue}>
                  {request.originCity}, {request.originCountry}
                  {request.originPostalCode
                    ? ` ${request.originPostalCode}`
                    : ""}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Destination</span>
                <span className={styles.summaryValue}>
                  {request.destinationCity}, {request.destinationCountry}
                  {request.destinationPostalCode
                    ? ` ${request.destinationPostalCode}`
                    : ""}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Ready date</span>
                <span className={styles.summaryValue}>
                  {formatQuoteDate(request.readyDate)}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Target delivery</span>
                <span className={styles.summaryValue}>
                  {formatQuoteDate(request.targetDeliveryDate)}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Weight</span>
                <span className={styles.summaryValue}>
                  {request.weightKg !== null
                    ? `${formatNumber(request.weightKg)} kg`
                    : "Not specified"}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Volume</span>
                <span className={styles.summaryValue}>
                  {request.volumeCbm !== null
                    ? `${formatNumber(request.volumeCbm)} CBM`
                    : "Not specified"}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Pallets / packages</span>
                <span className={styles.summaryValue}>
                  {request.palletCount !== null
                    ? formatNumber(request.palletCount)
                    : "Not specified"}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Incoterms</span>
                <span className={styles.summaryValue}>
                  {request.incoterms || "Not specified"}
                </span>
              </div>
              <div className={`${styles.summaryItem} ${styles.summaryItemWide}`}>
                <span className={styles.summaryLabel}>Cargo description</span>
                <span className={styles.summaryValue}>
                  {request.cargoDescription}
                </span>
              </div>
              {request.notes ? (
                <div
                  className={`${styles.summaryItem} ${styles.summaryItemWide}`}
                >
                  <span className={styles.summaryLabel}>Shipper notes</span>
                  <span className={styles.summaryValue}>{request.notes}</span>
                </div>
              ) : null}
            </div>
          </article>

          {request.acceptingOffers ? (
            <div className={styles.detailLayout}>
              <CarrierOfferForm
                reference={request.reference}
                carriers={carriers}
                initialCarrierId={initialCarrierId}
                recaptchaSiteKey={getRecaptchaSiteKey()}
              />

              <aside className={styles.sideStack}>
                <div className={`${styles.sideCard} ${styles.sideCardDark}`}>
                  <p className={styles.sideKicker}>Before you submit</p>
                  <h3 className={styles.sideTitle}>
                    Make your quote easy to compare
                  </h3>
                  <ul className={styles.sideList}>
                    <li>
                      Confirm you can cover the exact route, mode, and cargo.
                    </li>
                    <li>
                      State the total price, currency, transit time, and what
                      is included.
                    </li>
                    <li>
                      Add a realistic validity window so the shipper knows how
                      long the rate holds.
                    </li>
                    <li>
                      Use a monitored contact email and phone number for
                      follow-up.
                    </li>
                  </ul>
                </div>

                <div className={styles.sideCard}>
                  <p className={styles.sideKicker}>Privacy</p>
                  <h3 className={styles.sideTitle}>Shipper details stay private</h3>
                  <p className={styles.sideText}>
                    This page never reveals the shipper&apos;s name, email, or
                    phone number. FirmExpo reviews each quote before sharing it
                    with the shipper, and the shipper decides whether to accept.
                  </p>
                  <div className={styles.sideActions}>
                    <Link
                      href="/shipping-quotes/carriers"
                      className={styles.sideLinkButton}
                    >
                      All open shipments <span aria-hidden="true">→</span>
                    </Link>
                    <Link href="/carriers" className={styles.sideLinkButton}>
                      Carrier directory <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          ) : (
            <div className={styles.emptyState}>
              <h2>Find another shipment to quote</h2>
              <p>
                This request is no longer open. New shipments are posted to the
                carrier quote desk as shippers submit them.
              </p>
              <Link
                href="/shipping-quotes/carriers"
                className={styles.primaryButton}
              >
                Back to open shipments
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
