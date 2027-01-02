import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Stage from "@/components/Stage";
import Footer, { FooterSize } from "@/components/generated/Footer";
import { MobileFooter } from "@/components/responsive/MobileSections";
import { site } from "@/lib/site";
import styles from "./logistics.module.css";

const title = "International Logistics Services";
const description =
  "FirmExpo Logistics specializes in the transportation of goods in international trade — customs clearance, sea, air and road freight, coastal shipping, project cargo, ship chartering, and door-to-door coordination through an extensive agent network.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "international logistics",
    "freight forwarding",
    "customs clearance",
    "sea freight",
    "air freight",
    "road freight",
    "coastal shipping",
    "ship chartering",
    "project cargo logistics",
    "asset based trucking",
    "ocean freight",
    "air transport",
    "intermodal transport",
    "3PL and brokerage",
    "freight dispatching",
    "FirmExpo logistics",
  ],
  alternates: {
    canonical: "/logistics",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${title} — FirmExpo`,
    description,
    url: "/logistics",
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

const services = [
  "Receiving and collecting at the origin and/or destination",
  "Customs clearance for the import and export of goods",
  "Quotes for sea, air, and road freight",
  "Planning and coordination of logistics for door-to-door freight transportation",
  "Air, sea and road transport",
  "Coordination of coastal shipping",
  "Logistics projects for bulk cargo, break-bulk cargo, special projects, and containers",
  "Ship chartering and brokerage",
];

type CapabilityKey =
  | "truck"
  | "ocean"
  | "air"
  | "intermodal"
  | "brokerage"
  | "dispatch";

const capabilities: Array<{
  name: string;
  description: string;
  icon: CapabilityKey;
}> = [
  {
    name: "Asset Based Trucking",
    description:
      "Road capacity and haulage coordinated around your pickup, transfer, and delivery schedule.",
    icon: "truck",
  },
  {
    name: "Ocean Freight",
    description:
      "Port-to-port and door-to-door sea freight, with bookings, documentation, and agents aligned.",
    icon: "ocean",
  },
  {
    name: "Air Transport",
    description:
      "Time-sensitive air cargo routed with pickup, customs, and final-mile handoffs covered.",
    icon: "air",
  },
  {
    name: "Intermodal",
    description:
      "Road, rail, and sea legs planned as one shipment, with every transfer coordinated end to end.",
    icon: "intermodal",
  },
  {
    name: "3PL & Brokerage",
    description:
      "Flexible freight capacity and third-party logistics support tailored to your trade lane.",
    icon: "brokerage",
  },
  {
    name: "Dispatching",
    description:
      "Day-to-day carrier dispatch, load coordination, and shipment updates that keep cargo moving.",
    icon: "dispatch",
  },
];

const processSteps = [
  {
    title: "Share your shipment",
    description:
      "Tell us where the goods are moving from and to, plus the cargo details and timing.",
  },
  {
    title: "Get your quote",
    description:
      "We review sea, air, and road options and shape a logistics plan around your freight.",
  },
  {
    title: "We coordinate",
    description:
      "Our agents line up collection, customs clearance, transport, and every handoff along the route.",
  },
  {
    title: "Cargo delivered",
    description:
      "The shipment is received and collected at the origin and/or destination with support at every stage.",
  },
];

function CapabilityIcon({ name }: { name: CapabilityKey }) {
  const shared = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "truck") {
    return (
      <svg {...shared}>
        <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17.5" cy="18" r="2" />
      </svg>
    );
  }

  if (name === "ocean") {
    return (
      <svg {...shared}>
        <path d="M4 16c2 2 4 2 6 0s4-2 6 0 4 2 6 0" />
        <path d="M6 15 7 8h10l1 7M12 8V4M9 11h6" />
      </svg>
    );
  }

  if (name === "air") {
    return (
      <svg {...shared}>
        <path d="M21 16v-2l-8-5V3.5a1 1 0 0 0-2 0V9l-8 5v2l8-2.5V18l-2.5 2v1.5L12 20l4.5 1.5V20L14 18v-4.5L21 16Z" />
      </svg>
    );
  }

  if (name === "intermodal") {
    return (
      <svg {...shared}>
        <path d="M3 8 12 4l9 4-9 4-9-4Z" />
        <path d="m3 12 9 4 9-4M3 16l9 4 9-4" />
      </svg>
    );
  }

  if (name === "brokerage") {
    return (
      <svg {...shared}>
        <circle cx="12" cy="5" r="2" />
        <circle cx="5" cy="18" r="2" />
        <circle cx="19" cy="18" r="2" />
        <path d="M12 7v4l-5 5M12 11l5 5" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <path d="M4 12a8 8 0 0 1 16 0" />
      <rect x="3" y="12" width="4" height="6" rx="1" />
      <rect x="17" y="12" width="4" height="6" rx="1" />
      <path d="M19 18a3 3 0 0 1-3 3h-3" />
    </svg>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${site.url}/logistics#service`,
  name: "FirmExpo Logistics",
  serviceType: "International freight and logistics services",
  description,
  url: `${site.url}/logistics`,
  provider: { "@id": `${site.url}/#organization` },
  areaServed: { "@type": "Place", name: "Worldwide" },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Logistics services and capabilities",
    itemListElement: [
      ...services.map((service) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: service },
      })),
      ...capabilities.map((capability) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: capability.name,
          description: capability.description,
        },
      })),
    ],
  },
};

function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function LogisticsPage() {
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
            <Link href="/carriers">Carriers</Link>
            <Link
              href="/logistics"
              className={styles.active}
              aria-current="page"
            >
              Logistics
            </Link>
            <Link href="/dealerships">Dealerships</Link>
            <Link href="/about">About</Link>
          </nav>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                FirmExpo / International logistics
              </p>
              <h1>
                Your freight,
                <br />
                <span>across every border.</span>
              </h1>
              <p className={styles.lead}>
                FirmExpo Logistics specializes in the transportation of goods
                in international trade. We facilitate transactions between
                companies from different countries and, through our extensive
                network of agents, offer reliable and high-quality services at
                every stage of the process.
              </p>
              <div className={styles.actions}>
                <Link
                  href="/shipping-quotes#request"
                  className={styles.primaryButton}
                >
                  Get Your Custom Quote <span aria-hidden="true">→</span>
                </Link>
                <a href="#services" className={styles.secondaryButton}>
                  Explore services <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>

            <aside
              className={styles.snapshot}
              aria-label="FirmExpo logistics at a glance"
            >
              <div className={styles.snapshotTop}>
                <span>Global freight desk</span>
                <span>Door-to-door</span>
              </div>

              <div className={styles.snapshotNext}>
                <p className={styles.snapshotLabel}>
                  International trade logistics
                </p>
                <h2 className={styles.snapshotName}>
                  From origin collection to final delivery.
                </h2>
                <p className={styles.snapshotText}>
                  Sea, air, and road freight coordinated by one team and an
                  extensive network of agents.
                </p>
              </div>

              <ol className={styles.snapshotSteps}>
                <li>
                  <span className={styles.snapshotStepNum}>01</span>
                  <div>
                    <strong>Origin</strong>
                    <span>Receiving and collecting your cargo</span>
                  </div>
                </li>
                <li>
                  <span className={styles.snapshotStepNum}>02</span>
                  <div>
                    <strong>In transit</strong>
                    <span>Transport, customs, and coastal coordination</span>
                  </div>
                </li>
                <li>
                  <span className={styles.snapshotStepNum}>03</span>
                  <div>
                    <strong>Destination</strong>
                    <span>Delivery and project cargo support</span>
                  </div>
                </li>
              </ol>

              <Link
                href="/shipping-quotes#request"
                className={styles.snapshotLink}
              >
                Get Your Custom Quote <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </div>
        </section>

        <section
          id="services"
          className={`${styles.section} ${styles.sectionMist}`}
        >
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>What we handle</p>
                <h2 className={styles.h2}>
                  Logistics services <span>at every stage.</span>
                </h2>
              </div>
              <p className={styles.sectionIntro}>
                Every shipment is different. Our team and agent network
                coordinate the details from first collection to final delivery,
                so your goods keep moving across borders.
              </p>
            </div>

            <ol className={styles.servicesGrid}>
              {services.map((service, index) => (
                <li key={service} className={styles.serviceCard}>
                  <span className={styles.serviceNum}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className={styles.serviceText}>{service}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="capabilities" className={styles.section}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>Core capabilities</p>
                <h2 className={styles.h2}>
                  Six services, <span>one connected route.</span>
                </h2>
              </div>
              <p className={styles.sectionIntro}>
                From road haulage and ocean freight to air transport and
                brokerage, each capability is coordinated to keep international
                freight moving.
              </p>
            </div>

            <div className={styles.capabilityGrid}>
              {capabilities.map((capability) => (
                <article key={capability.name} className={styles.capabilityCard}>
                  <span className={styles.capabilityIcon}>
                    <CapabilityIcon name={capability.icon} />
                  </span>
                  <h3>{capability.name}</h3>
                  <p>{capability.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="process"
          className={`${styles.section} ${styles.sectionMist}`}
        >
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>How it works</p>
                <h2 className={styles.h2}>
                  From enquiry <span>to delivery.</span>
                </h2>
              </div>
              <p className={styles.sectionIntro}>
                A clear, coordinated process that keeps your shipment and your
                team aligned at every stage of the journey.
              </p>
            </div>

            <ol className={styles.processGrid}>
              {processSteps.map((step, index) => (
                <li key={step.title} className={styles.processCard}>
                  <span className={styles.processNum}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.cta}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaCopy}>
              <p className={styles.sectionKicker}>Start a shipment</p>
              <h2>Get Your Custom Quote.</h2>
              <p>
                Tell us what you&apos;re moving and where it needs to go.
                We&apos;ll coordinate a reliable logistics plan across sea, air,
                and road.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <Link
                href="/shipping-quotes#request"
                className={styles.primaryButton}
              >
                Get Your Custom Quote <span aria-hidden="true">→</span>
              </Link>
              <a
                href={`mailto:${site.communityEmail}?subject=${encodeURIComponent(
                  "Logistics enquiry on FirmExpo",
                )}`}
                className={styles.secondaryButton}
              >
                Talk to FirmExpo <span aria-hidden="true">↗</span>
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
