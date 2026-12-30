import type { Metadata } from "next";
import Link from "next/link";
import { getPublicCarrierOptions } from "@/app/lib/shipping-quote-service";
import { getRecaptchaSiteKey } from "@/lib/recaptcha";
import { site } from "@/lib/site";
import ShippingQuoteForm from "./ShippingQuoteForm";
import styles from "./shipping-quotes.module.css";

export const dynamic = "force-dynamic";

const title = "Shipping Quotes — Compare Carrier Rates";
const description =
  "Request shipping quotes from carriers, compare freight rates and transit times, and accept the offer that fits your shipment. Free for shippers on FirmExpo.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "shipping quotes",
    "freight quotes",
    "carrier quotes",
    "compare freight rates",
    "ocean freight quote",
    "air freight quote",
    "logistics marketplace",
    "FirmExpo shipping quotes",
  ],
  alternates: {
    canonical: "/shipping-quotes",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${title} — FirmExpo`,
    description,
    url: "/shipping-quotes",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — FirmExpo`,
    description,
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

export default async function ShippingQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ carrier?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialCarrierId =
    typeof params.carrier === "string" ? params.carrier : "";

  let carriers = [] as Awaited<ReturnType<typeof getPublicCarrierOptions>>;
  try {
    carriers = await getPublicCarrierOptions();
  } catch (error) {
    console.error("Failed to load carriers for shipping quote form:", error);
  }

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>FirmExpo / Shipping quotes</p>
            <h1>
              One shipment.
              <br />
              <span>Multiple carrier quotes.</span>
            </h1>
            <p className={styles.lead}>
              Tell us where your freight needs to go and what it includes.
              FirmExpo opens your shipment to carriers, reviews every offer,
              and gives you a private page to compare rates, transit times, and
              terms before you choose.
            </p>
            <div className={styles.actions}>
              <a href="#request" className={styles.primaryButton}>
                Request a quote <span aria-hidden="true">↓</span>
              </a>
              <Link
                href="/shipping-quotes/carriers"
                className={styles.secondaryButton}
              >
                Carrier quote desk
              </Link>
            </div>
          </div>

          <aside
            className={styles.snapshot}
            aria-label="How FirmExpo shipping quotes work"
          >
            <div className={styles.snapshotTop}>
              <span>Shipping quote desk</span>
              <span>No account needed</span>
            </div>
            <div className={styles.snapshotNext}>
              <p className={styles.snapshotLabel}>The simple flow</p>
              <h2 className={styles.snapshotName}>
                Post your shipment. Compare reviewed quotes. Accept with
                confidence.
              </h2>
              <p className={styles.snapshotText}>
                Built for shippers who want competitive freight options without
                chasing inboxes or sharing contact details with every carrier.
              </p>
            </div>
            <ol className={styles.snapshotSteps}>
              <li>
                <span className={styles.snapshotStepNum}>01</span>
                <div>
                  <strong>Share the shipment</strong>
                  <span>
                    Route, cargo, timing, and optional preferred carrier.
                  </span>
                </div>
              </li>
              <li>
                <span className={styles.snapshotStepNum}>02</span>
                <div>
                  <strong>Carriers submit quotes</strong>
                  <span>
                    Open shipments appear on the carrier quote desk for rates.
                  </span>
                </div>
              </li>
              <li>
                <span className={styles.snapshotStepNum}>03</span>
                <div>
                  <strong>Review and accept</strong>
                  <span>
                    Approved quotes appear on your private comparison link.
                  </span>
                </div>
              </li>
            </ol>
          </aside>
        </div>
      </section>

      <section
        id="request"
        className={`${styles.section} ${styles.sectionMist}`}
      >
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>Request a shipping quote</p>
              <h2 className={styles.sectionTitle}>
                Tell us about <span>your freight.</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>
              Fields without “optional” are required. You will receive a
              reference code and a private comparison link as soon as your
              request is posted to carriers.
            </p>
          </div>

          <div className={styles.requestLayout}>
            <ShippingQuoteForm
              carriers={carriers}
              initialCarrierId={initialCarrierId}
              recaptchaSiteKey={getRecaptchaSiteKey()}
            />

            <aside className={styles.sideStack}>
              <div className={`${styles.sideCard} ${styles.sideCardDark}`}>
                <p className={styles.sideKicker}>What happens next</p>
                <h3 className={styles.sideTitle}>
                  Your private quote hub
                </h3>
                <p className={styles.sideText}>
                  Save the comparison link after submitting. It is the only
                  place where approved carrier quotes and contact details are
                  shared with you.
                </p>
                <ul className={styles.sideList}>
                  <li>Carrier offers are reviewed before they appear.</li>
                  <li>Compare price, transit time, validity, and terms.</li>
                  <li>Accepting an offer closes the other open quotes.</li>
                </ul>
              </div>

              <div className={styles.sideCard}>
                <p className={styles.sideKicker}>Are you a carrier?</p>
                <h3 className={styles.sideTitle}>
                  Quote open shipments
                </h3>
                <p className={styles.sideText}>
                  Browse shipments currently accepting offers, pick the ones
                  that match your lanes, and submit rates from your team.
                </p>
                <div className={styles.sideActions}>
                  <Link
                    href="/shipping-quotes/carriers"
                    className={styles.sideLinkButton}
                  >
                    Open the carrier quote desk <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/carriers" className={styles.sideLinkButton}>
                    Browse the carrier directory <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionKicker}>A clearer way to book</p>
              <h2 className={styles.sectionTitle}>
                Quotes without the <span>back-and-forth.</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>
              FirmExpo keeps the shipment details, carrier offers, and final
              decision in one structured flow so shippers and carriers can
              move faster.
            </p>
          </div>
          <div className={styles.steps}>
            <article className={styles.stepCard}>
              <span className={styles.stepNumber}>Step 01</span>
              <h3>Describe the shipment once</h3>
              <p>
                Share the origin, destination, cargo, weight or volume, and
                timing. Pick a preferred carrier from the directory or leave it
                open to every carrier on the desk.
              </p>
            </article>
            <article className={styles.stepCard}>
              <span className={styles.stepNumber}>Step 02</span>
              <h3>Carriers send comparable offers</h3>
              <p>
                Each carrier provides a price, currency, transit time, validity
                window, and service notes. FirmExpo reviews the quote before it
                is released to your comparison page.
              </p>
            </article>
            <article className={styles.stepCard}>
              <span className={styles.stepNumber}>Step 03</span>
              <h3>Choose the best fit</h3>
              <p>
                Compare approved quotes side by side, accept your preferred
                offer, and receive the carrier contact details to arrange the
                shipment.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <div className={styles.ctaCopy}>
            <p className={styles.sectionKicker}>For carriers &amp; forwarders</p>
            <h2>Turn open shipments into booked freight.</h2>
            <p>
              Watch the quote desk for lanes that fit your services, submit
              clear offers, and get in front of shippers looking for a reliable
              carrier. List your company in the directory if you are not there
              yet.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <Link
              href="/shipping-quotes/carriers"
              className={styles.primaryButton}
            >
              View open shipments
            </Link>
            <Link href="/carriers" className={styles.secondaryButton}>
              Carrier directory
            </Link>
            <a
              href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                "Carrier listing on FirmExpo",
              )}`}
              className={styles.ghostButton}
            >
              List your company <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
