import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomerQuoteByToken } from "@/app/lib/shipping-quote-service";
import {
  SHIPPING_QUOTE_MODE_LABELS,
  SHIPPING_QUOTE_OFFER_STATUS_LABELS,
  SHIPPING_QUOTE_STATUS_LABELS,
  formatQuoteDate,
  formatQuoteDateTime,
  formatQuoteMoney,
  type ShippingQuoteStatus,
} from "@/lib/shipping-quotes";
import { getRecaptchaSiteKey } from "@/lib/recaptcha";
import { site } from "@/lib/site";
import AcceptQuoteButton from "../../AcceptQuoteButton";
import styles from "../../shipping-quotes.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { token } = await params;
  const request = await getCustomerQuoteByToken(token).catch(() => null);
  return {
    title: request
      ? `Quote Request ${request.reference}`
      : "Quote Request Not Found",
    description: "Private shipping quote comparison on FirmExpo.",
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
  };
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    value,
  );
}

function statusPillClass(status: ShippingQuoteStatus): string {
  if (status === "OPEN") return `${styles.statusPill} ${styles.statusOpen}`;
  if (status === "AWARDED") {
    return `${styles.statusPill} ${styles.statusAwarded}`;
  }
  return `${styles.statusPill} ${styles.statusClosed}`;
}

export default async function CustomerQuoteComparisonPage({
  params,
}: PageProps) {
  const { token } = await params;
  const request = await getCustomerQuoteByToken(token);
  if (!request) notFound();

  const acceptedOffer =
    request.offers.find((offer) => offer.status === "ACCEPTED") ?? null;
  const canAccept = request.status === "OPEN";

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.sectionInner}>
          <div className={styles.heroCopy}>
            <Link href="/shipping-quotes" className={styles.topLink}>
              ← Request another shipment
            </Link>
            <p className={styles.eyebrow}>
              Private quote page / {request.reference}
            </p>
            <h1>
              Your quote <span>comparison.</span>
            </h1>
            <p className={styles.lead}>
              {request.originCity}, {request.originCountry} to{" "}
              {request.destinationCity}, {request.destinationCountry}. This
              private link shows your shipment details and the carrier quotes
              approved for you by FirmExpo.
            </p>
            <div className={styles.actions}>
              <span className={statusPillClass(request.status)}>
                {SHIPPING_QUOTE_STATUS_LABELS[request.status]}
              </span>
              <span className={styles.referenceBox}>
                Reference: {request.reference}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionMist}`}>
        <div className={styles.sectionInner}>
          {request.status === "AWARDED" ? (
            <div className={styles.banner} role="status">
              <strong>Quote accepted.</strong>{" "}
              {acceptedOffer ? (
                <>
                  {acceptedOffer.companyName} is your selected carrier. Their
                  contact details are shown below so you can arrange the
                  shipment.
                </>
              ) : (
                "This request has been awarded."
              )}
            </div>
          ) : request.status === "CLOSED" ? (
            <div
              className={`${styles.banner} ${styles.bannerClosed}`}
              role="status"
            >
              <strong>This quote request is closed.</strong> Carrier quotes can
              no longer be accepted through this page. Contact FirmExpo if you
              need to reopen the shipment.
            </div>
          ) : (
            <div className={`${styles.banner} ${styles.infoBanner}`}>
              <strong>Your shipment is open for quotes.</strong> Only carrier
              offers reviewed and approved by FirmExpo appear below. Refresh
              this page to check for new quotes.
            </div>
          )}

          <article className={`${styles.summaryCard} ${styles.summaryBlock}`}>
            <div className={styles.summaryHead}>
              <div>
                <span className={styles.reference}>Shipment details</span>
                <h2 className={styles.summaryTitle} style={{ marginTop: 8 }}>
                  {request.originCity} → {request.destinationCity}
                </h2>
                <p className={styles.summarySub}>
                  Submitted {formatQuoteDateTime(request.createdAt)}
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
                <span className={styles.summaryLabel}>Contact</span>
                <span className={styles.summaryValue}>
                  {request.contactName}
                  {request.companyName ? ` · ${request.companyName}` : ""}
                  {"\n"}
                  {request.email}
                  {request.phone ? ` · ${request.phone}` : ""}
                </span>
              </div>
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
                  <span className={styles.summaryLabel}>Your notes</span>
                  <span className={styles.summaryValue}>{request.notes}</span>
                </div>
              ) : null}
            </div>
          </article>

          <div className={styles.offersSection}>
            <div className={styles.offersHead}>
              <h2 className={styles.offersTitle}>Carrier quotes</h2>
              <span className={styles.offersCount}>
                {request.offers.length}{" "}
                {request.offers.length === 1
                  ? "approved quote"
                  : "approved quotes"}
              </span>
            </div>

            {request.offers.length === 0 ? (
              <div className={styles.emptyState}>
                <h2>No approved carrier quotes yet</h2>
                <p>
                  Your request is with carriers on the quote desk. FirmExpo
                  reviews each carrier offer before it appears on this page,
                  so check back shortly using this private link.
                </p>
                <a
                  href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                    `Shipping quote request ${request.reference}`,
                  )}`}
                  className={styles.sideLinkButton}
                >
                  Ask FirmExpo about this request{" "}
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            ) : (
              <div className={styles.offerList}>
                {request.offers.map((offer) => {
                  const accepted = offer.status === "ACCEPTED";
                  return (
                    <article
                      key={offer.id}
                      className={`${styles.offerCard} ${
                        accepted ? styles.offerCardAccepted : ""
                      }`}
                    >
                      <div className={styles.offerHead}>
                        <div>
                          <h3 className={styles.offerCompany}>
                            {offer.companyName}
                          </h3>
                          <p className={styles.offerSub}>
                            {offer.carrierName
                              ? "Listed carrier on FirmExpo"
                              : "Carrier quote submitted to FirmExpo"}
                            {" · "}
                            {SHIPPING_QUOTE_OFFER_STATUS_LABELS[offer.status]}
                          </p>
                        </div>
                        <div className={styles.offerPriceWrap}>
                          <span className={styles.offerPrice}>
                            {formatQuoteMoney(offer.amount, offer.currency)}
                          </span>
                          <span className={styles.offersCount}>
                            Total quote
                          </span>
                        </div>
                      </div>

                      <div className={styles.offerMeta}>
                        <div className={styles.metaItem}>
                          <span className={styles.metaLabel}>
                            Transit time
                          </span>
                          <span className={styles.metaValue}>
                            {offer.transitDays !== null
                              ? `${offer.transitDays} ${
                                  offer.transitDays === 1 ? "day" : "days"
                                }`
                              : "Not specified"}
                          </span>
                        </div>
                        <div className={styles.metaItem}>
                          <span className={styles.metaLabel}>
                            Quote valid until
                          </span>
                          <span className={styles.metaValue}>
                            {formatQuoteDate(offer.validUntil)}
                          </span>
                        </div>
                        <div className={styles.metaItem}>
                          <span className={styles.metaLabel}>Submitted</span>
                          <span className={styles.metaValue}>
                            {formatQuoteDateTime(offer.createdAt)}
                          </span>
                        </div>
                      </div>

                      {offer.details ? (
                        <p className={styles.offerDetails}>{offer.details}</p>
                      ) : null}

                      <div className={styles.offerContact}>
                        <span>Contact: {offer.contactName}</span>
                        <a href={`mailto:${offer.contactEmail}`}>
                          {offer.contactEmail}
                        </a>
                        {offer.contactPhone ? (
                          <a href={`tel:${offer.contactPhone}`}>
                            {offer.contactPhone}
                          </a>
                        ) : null}
                      </div>

                      {accepted ? (
                        <div className={styles.offerActions}>
                          <span className={styles.acceptedLabel}>
                            Accepted carrier quote
                          </span>
                        </div>
                      ) : canAccept ? (
                        <AcceptQuoteButton
                          token={token}
                          offerId={offer.id}
                          companyName={offer.companyName}
                          priceLabel={formatQuoteMoney(
                            offer.amount,
                            offer.currency,
                          )}
                          recaptchaSiteKey={getRecaptchaSiteKey()}
                        />
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className={styles.emptyState} style={{ marginTop: 24 }}>
            <h2>Need to update this shipment?</h2>
            <p>
              Quote details are managed by FirmExpo so the comparison stays
              accurate for every carrier. Contact us with your reference code
              and we will help you update or close the request.
            </p>
            <a
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                `Shipping quote request ${request.reference}`,
              )}`}
              className={styles.sideLinkButton}
            >
              Contact FirmExpo <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
