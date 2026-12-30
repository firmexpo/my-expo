import type { Metadata } from "next";
import Link from "next/link";
import { getCarrierBoardRequests } from "@/app/lib/shipping-quote-service";
import {
  SHIPPING_QUOTE_MODE_LABELS,
  formatQuoteDate,
  formatQuoteDateTime,
  shippingQuoteCarrierPath,
} from "@/lib/shipping-quotes";
import { site } from "@/lib/site";
import styles from "../shipping-quotes.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Carrier Quote Desk",
  description:
    "Browse open shipments accepting carrier quotes and submit freight rates to FirmExpo.",
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    value,
  );
}

export default async function CarrierQuoteDeskPage() {
  let requests = [] as Awaited<ReturnType<typeof getCarrierBoardRequests>>;
  let loadError = false;

  try {
    requests = await getCarrierBoardRequests();
  } catch (error) {
    console.error("Failed to load open shipping quote requests:", error);
    loadError = true;
  }

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>FirmExpo / Carrier quote desk</p>
            <h1>
              Quote open shipments.
              <br />
              <span>Win the lanes you run.</span>
            </h1>
            <p className={styles.lead}>
              These are live shipment requests from shippers looking for
              freight rates. Review the route, cargo, and timing, then submit a
              clear quote for the shipments that fit your services. FirmExpo
              reviews each offer before the shipper sees it.
            </p>
            <div className={styles.actions}>
              <Link href="#shipments" className={styles.primaryButton}>
                Browse open shipments <span aria-hidden="true">↓</span>
              </Link>
              <Link href="/carriers" className={styles.secondaryButton}>
                Carrier directory
              </Link>
            </div>
          </div>

          <aside
            className={styles.snapshot}
            aria-label="Carrier quote desk summary"
          >
            <div className={styles.snapshotTop}>
              <span>Live shipment board</span>
              <span>
                {requests.length} open {requests.length === 1 ? "request" : "requests"}
              </span>
            </div>
            <div className={styles.snapshotNext}>
              <p className={styles.snapshotLabel}>How carrier quotes work</p>
              <h2 className={styles.snapshotName}>
                Quote the shipment, not the shipper&apos;s inbox.
              </h2>
              <p className={styles.snapshotText}>
                Shipper contact details stay private. Once your quote is
                approved, the shipper sees your rate, transit time, terms, and
                contact details on their private comparison page.
              </p>
            </div>
            <ol className={styles.snapshotSteps}>
              <li>
                <span className={styles.snapshotStepNum}>01</span>
                <div>
                  <strong>Find a shipment that fits</strong>
                  <span>Filter by lane, mode, cargo, and timing.</span>
                </div>
              </li>
              <li>
                <span className={styles.snapshotStepNum}>02</span>
                <div>
                  <strong>Submit your best rate</strong>
                  <span>Price, currency, transit time, validity, and terms.</span>
                </div>
              </li>
              <li>
                <span className={styles.snapshotStepNum}>03</span>
                <div>
                  <strong>Get reviewed and compared</strong>
                  <span>Approved quotes go to the shipper for a decision.</span>
                </div>
              </li>
            </ol>
          </aside>
        </div>
      </section>

      <section
        id="shipments"
        className={`${styles.section} ${styles.sectionMist}`}
      >
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>Open shipments</p>
              <h2 className={styles.sectionTitle}>
                Shipments accepting <span>carrier quotes.</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>
              The shipper&apos;s name, email, and phone number are not shown
              here. Only submit a quote if you can service the route and cargo
              described.
            </p>
          </div>

          <div className={styles.boardHeader}>
            <div className={styles.boardHeaderRow}>
              <div>
                <strong>
                  {loadError
                    ? "The quote desk is temporarily unavailable"
                    : `${requests.length} open ${
                        requests.length === 1 ? "shipment" : "shipments"
                      } on the board`}
                </strong>
                <br />
                <span>
                  New requests appear here automatically while they are open
                  for quotes. Each quote is manually reviewed by FirmExpo
                  before release to the shipper.
                </span>
              </div>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Carrier quote desk support",
                )}`}
                className={styles.sideLinkButton}
              >
                Need help? Contact FirmExpo <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {loadError ? (
            <div className={styles.emptyState}>
              <h2>Unable to load open shipments right now</h2>
              <p>
                Please refresh the page in a moment. If the issue continues,
                contact the FirmExpo team and we will help you find active
                shipment requests.
              </p>
            </div>
          ) : requests.length === 0 ? (
            <div className={styles.emptyState}>
              <h2>No open shipments right now</h2>
              <p>
                New quote requests are posted as shippers submit them. Check
                back soon, browse the carrier directory, or ask FirmExpo to let
                you know when shipments matching your lanes go live.
              </p>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Carrier quote desk updates",
                )}`}
                className={styles.primaryButton}
              >
                Ask about matching shipments
              </a>
            </div>
          ) : (
            <div className={styles.requestList}>
              {requests.map((request) => (
                <article key={request.id} className={styles.requestCard}>
                  <div className={styles.requestCardHead}>
                    <span className={styles.reference}>
                      {request.reference}
                    </span>
                    <div className={styles.badgeRow}>
                      <span className={`${styles.badge} ${styles.badgeEmber}`}>
                        {SHIPPING_QUOTE_MODE_LABELS[request.mode]}
                      </span>
                      {request.preferredCarrierName ? (
                        <span className={styles.badge}>
                          Preferred: {request.preferredCarrierName}
                        </span>
                      ) : (
                        <span className={styles.badge}>Open to all carriers</span>
                      )}
                    </div>
                  </div>

                  <div className={styles.route}>
                    <span>
                      {request.originCity}, {request.originCountry}
                    </span>
                    <span className={styles.routeArrow} aria-hidden="true">
                      →
                    </span>
                    <span>
                      {request.destinationCity}, {request.destinationCountry}
                    </span>
                  </div>

                  <div className={styles.metaGrid}>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Ready date</span>
                      <span className={styles.metaValue}>
                        {formatQuoteDate(request.readyDate)}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Target delivery</span>
                      <span className={styles.metaValue}>
                        {formatQuoteDate(request.targetDeliveryDate)}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Weight</span>
                      <span className={styles.metaValue}>
                        {request.weightKg !== null
                          ? `${formatNumber(request.weightKg)} kg`
                          : "Not specified"}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Volume</span>
                      <span className={styles.metaValue}>
                        {request.volumeCbm !== null
                          ? `${formatNumber(request.volumeCbm)} CBM`
                          : "Not specified"}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Pallets / packages</span>
                      <span className={styles.metaValue}>
                        {request.palletCount !== null
                          ? formatNumber(request.palletCount)
                          : "Not specified"}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Incoterms</span>
                      <span className={styles.metaValue}>
                        {request.incoterms || "Not specified"}
                      </span>
                    </div>
                  </div>

                  <p className={styles.cargoText}>
                    {request.cargoDescription}
                  </p>
                  {request.notes ? (
                    <p className={styles.cargoText}>{request.notes}</p>
                  ) : null}

                  <div className={styles.cardFooter}>
                    <span className={styles.cardFooterNote}>
                      Posted {formatQuoteDateTime(request.createdAt)}
                    </span>
                    <Link
                      href={shippingQuoteCarrierPath(request.reference)}
                      className={styles.primaryButton}
                    >
                      Submit a quote <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaCopy}>
            <p className={styles.sectionKicker}>Not listed yet?</p>
            <h2>Get your company in front of shippers.</h2>
            <p>
              Add your company to the FirmExpo carrier directory so shippers can
              find your services and choose you as a preferred carrier when
              requesting quotes.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <a
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                "Carrier listing on FirmExpo",
              )}`}
              className={styles.primaryButton}
            >
              List your company <span aria-hidden="true">↗</span>
            </a>
            <Link href="/carriers" className={styles.secondaryButton}>
              Browse carrier directory
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
