import {
  carrierCoverageAreaLabels,
  carrierProfilePath,
  type PublicCarrier,
} from "@/lib/carriers";
import { site } from "@/lib/site";

export const CARRIERS_SEO_TITLE = "Shipping Carriers & Freight Logistics Directory";

export const CARRIERS_SEO_DESCRIPTION =
  "Find shipping carriers, freight forwarders and logistics companies on FirmExpo. Compare services, coverage regions and countries, and contact details, then connect directly.";

export type CarrierFaq = {
  question: string;
  answer: string;
};

export const CARRIER_FAQS: CarrierFaq[] = [
  {
    question: "What is the FirmExpo shipping carrier directory?",
    answer:
      "The FirmExpo shipping carrier directory is a searchable listing of freight carriers, forwarders, brokers, and logistics companies. Each public profile shows only the details that company chooses to share, such as services, coverage regions and countries, and contact options.",
  },
  {
    question: "How do I find a shipping carrier or freight company?",
    answer:
      "Use the search box and filters to narrow carriers by company, service, city, region, or country. Open a carrier's profile to review services and contact the company directly.",
  },
  {
    question: "Can a carrier list the countries and regions it serves?",
    answer:
      "Yes. Listings can show worldwide coverage, broad regions such as North America, Europe, or Asia, or individual countries such as the United States, Canada, and Mexico. Shippers can filter the directory by any coverage area a listing names.",
  },
  {
    question: "How can I list my shipping company on FirmExpo?",
    answer:
      "Email community@firmexpo.com with your company name, services, coverage regions or countries, and preferred contact details. The FirmExpo team will help publish your listing in the carrier directory.",
  },
  {
    question: "Can I choose what information appears publicly?",
    answer:
      "Yes. Companies control the visibility of optional details such as description, services, coverage regions or countries, logo, address, phone, email, and website. Only information marked public is displayed on the carrier page.",
  },
];

function absoluteHttpUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed, site.url);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function isoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString();
}

function carrierAreaServed(carrier: PublicCarrier): unknown {
  if (carrier.coverageRange === "worldwide") {
    return { "@type": "Place", name: "Worldwide" };
  }

  const labels = carrierCoverageAreaLabels(carrier);
  if (labels.length === 0) return undefined;

  return labels.map((name) => ({ "@type": "Place", name }));
}

export function carrierProfileAbsoluteUrl(carrier: PublicCarrier): string {
  return `${site.url}${carrierProfilePath(carrier)}`;
}

function buildCarrierOrganization(
  carrier: PublicCarrier
): Record<string, unknown> {
  const url = carrierProfileAbsoluteUrl(carrier);
  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: carrier.name,
    url,
  };

  if (carrier.description) organization.description = carrier.description;
  if (carrier.email) organization.email = carrier.email;
  if (carrier.phone) organization.telephone = carrier.phone;
  if (carrier.address) organization.address = carrier.address;

  const logo = carrier.logoUrl ? absoluteHttpUrl(carrier.logoUrl) : null;
  if (logo) organization.logo = logo;

  const image = carrier.coverImageUrl
    ? absoluteHttpUrl(carrier.coverImageUrl)
    : null;
  if (image) organization.image = image;

  const website = carrier.website ? absoluteHttpUrl(carrier.website) : null;
  if (website) organization.sameAs = [website];

  const knowsAbout = (carrier.services ?? []).filter(Boolean);
  if (knowsAbout.length > 0) organization.knowsAbout = knowsAbout;

  const areaServed = carrierAreaServed(carrier);
  if (areaServed) organization.areaServed = areaServed;

  return organization;
}

export function buildCarrierProfileTitle(carrier: PublicCarrier): string {
  const suffix = " — Shipping Carrier | FirmExpo";
  const maxNameLength = Math.max(20, 60 - suffix.length);
  const name =
    carrier.name.length > maxNameLength
      ? `${carrier.name.slice(0, maxNameLength - 1).trimEnd()}…`
      : carrier.name;
  return `${name}${suffix}`;
}

export function buildCarrierProfileDescription(carrier: PublicCarrier): string {
  const fallback = `${carrier.name} is a shipping and logistics company listed on FirmExpo. Compare freight services, coverage regions and countries, and contact details.`;
  const source = (carrier.description || fallback).replace(/\s+/g, " ").trim();

  if (source.length <= 155) {
    if (source.length >= 95) return source;
    const padded = `${source.replace(/[.!?]+$/g, "")}. Carrier profile on FirmExpo.`;
    return padded.length <= 160 ? padded : source;
  }

  const cut = source.slice(0, 157);
  const lastSpace = cut.lastIndexOf(" ");
  const clipped = lastSpace > 110 ? cut.slice(0, lastSpace) : cut;
  return `${clipped.replace(/[.,;:!?-]+$/g, "")}...`;
}

export function buildCarrierProfileKeywords(carrier: PublicCarrier): string[] {
  const candidates = [
    carrier.name,
    ...(carrier.services ?? []),
    ...carrierCoverageAreaLabels(carrier),
    "shipping carrier",
    "freight company",
    "logistics provider",
    `${carrier.name} shipping`,
  ]
    .map((value) => value.trim())
    .filter(Boolean);

  const unique = new Map<string, string>();
  for (const value of candidates) {
    const key = value.toLowerCase();
    if (!unique.has(key)) unique.set(key, value);
  }
  return Array.from(unique.values()).slice(0, 18);
}

export function buildCarrierProfileJsonLd(
  carrier: PublicCarrier,
  updatedAt?: string
): Record<string, unknown> {
  const pageUrl = carrierProfileAbsoluteUrl(carrier);
  const webpageId = `${pageUrl}#webpage`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const organization = buildCarrierOrganization(carrier);
  const organizationId = `${pageUrl}#organization`;

  const profilePage: Record<string, unknown> = {
    "@type": "ProfilePage",
    "@id": webpageId,
    url: pageUrl,
    name: `${carrier.name} — Shipping Carrier & Freight Company`,
    description: buildCarrierProfileDescription(carrier),
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": organizationId },
    mainEntity: { "@id": organizationId },
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: site.language,
    breadcrumb: { "@id": breadcrumbId },
  };

  const modified = isoDate(updatedAt);
  if (modified) profilePage.dateModified = modified;

  return {
    "@context": "https://schema.org",
    "@graph": [
      profilePage,
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${site.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Carriers",
            item: `${site.url}/carriers`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: carrier.name,
            item: pageUrl,
          },
        ],
      },
      organization,
    ],
  };
}

export function buildCarriersJsonLd(
  carriers: PublicCarrier[],
  updatedAt?: string
): Record<string, unknown> {
  const pageUrl = `${site.url}/carriers`;
  const webpageId = `${pageUrl}#webpage`;
  const listId = `${pageUrl}#carrier-list`;
  const faqId = `${pageUrl}#faq`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;

  const collectionPage: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": webpageId,
    url: pageUrl,
    name: CARRIERS_SEO_TITLE,
    description: CARRIERS_SEO_DESCRIPTION,
    isPartOf: { "@id": `${site.url}/#website` },
    about: {
      "@type": "Thing",
      name: "Shipping carriers and freight logistics companies",
    },
    publisher: { "@id": `${site.url}/#organization` },
    audience: {
      "@type": "BusinessAudience",
      audienceType:
        "Manufacturing buyers, supply chain managers, exporters, and importers",
    },
    inLanguage: site.language,
    breadcrumb: { "@id": breadcrumbId },
    mainEntity: { "@id": listId },
    hasPart: { "@id": faqId },
  };

  const modified = isoDate(updatedAt);
  if (modified) collectionPage.dateModified = modified;

  return {
    "@context": "https://schema.org",
    "@graph": [
      collectionPage,
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${site.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Carriers",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name: "FirmExpo shipping carrier listings",
        numberOfItems: carriers.length,
        itemListOrder: "https://schema.org/ItemListUnordered",
        itemListElement: carriers.map((carrier, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: carrierProfileAbsoluteUrl(carrier),
          name: carrier.name,
          item: buildCarrierOrganization(carrier),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": faqId,
        mainEntity: CARRIER_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
