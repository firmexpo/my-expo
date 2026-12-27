import {
  DEALER_SUPPLY_REGION_LABELS,
  dealerProfilePath,
  type PublicDealer,
} from "@/lib/dealers";
import { site } from "@/lib/site";

export const DEALERSHIPS_SEO_TITLE =
  "Industrial Dealers & Suppliers Directory";

export const DEALERSHIPS_SEO_DESCRIPTION =
  "Find industrial dealers and manufacturing suppliers on FirmExpo. Compare brands, specialties, supply regions and contact details, then connect directly.";

export type DealershipFaq = {
  question: string;
  answer: string;
};

export const DEALERSHIP_FAQS: DealershipFaq[] = [
  {
    question: "What is the FirmExpo dealership directory?",
    answer:
      "The FirmExpo dealership directory is a searchable listing of manufacturing dealers and industrial suppliers. Each public listing shows only the details that dealer chooses to share, such as represented brands, specialties, supply regions, and contact options.",
  },
  {
    question: "How do I find an industrial dealer or supplier?",
    answer:
      "Use the search box and filters to narrow dealers by company, brand, specialty, city, or supply region. Open a dealer's profile to compare highlights and contact the dealer directly.",
  },
  {
    question: "Can a dealership list the regions it serves?",
    answer:
      "Yes. Listings can show worldwide supply coverage or name the specific regions a dealer operates in: Africa, Asia, Europe, the Middle East, North America, Central America & Caribbean, South America, and Oceania.",
  },
  {
    question: "How can I list my dealership on FirmExpo?",
    answer:
      "Email community@firmexpo.com with your dealership name, the companies or brands you represent, your product specialties, supply coverage, and preferred contact details. The FirmExpo team will help publish your listing in the directory.",
  },
  {
    question: "Can I choose what information appears publicly?",
    answer:
      "Yes. Dealers control the visibility of optional details such as company name, description, brands, specialties, supply range, logo, address, phone, email, and website. Only information marked public is displayed on the dealership page.",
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

function dealerSupplyRegionLabels(dealer: PublicDealer): string[] {
  if (dealer.supplyRange !== "selected_region") return [];
  return (dealer.supplyRegions ?? [])
    .map((region) => DEALER_SUPPLY_REGION_LABELS[region])
    .filter((label): label is string => Boolean(label));
}

function dealerAreaServed(dealer: PublicDealer): unknown {
  if (dealer.supplyRange === "worldwide") {
    return { "@type": "Place", name: "Worldwide" };
  }

  const labels = dealerSupplyRegionLabels(dealer);
  if (labels.length === 0) return undefined;

  return labels.map((name) => ({ "@type": "Place", name }));
}

export function dealerProfileAbsoluteUrl(dealer: PublicDealer): string {
  return `${site.url}${dealerProfilePath(dealer)}`;
}

function buildDealerOrganization(dealer: PublicDealer): Record<string, unknown> {
  const url = dealerProfileAbsoluteUrl(dealer);
  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: dealer.name,
    url,
  };

  if (dealer.companyName) organization.alternateName = dealer.companyName;
  if (dealer.description) organization.description = dealer.description;
  if (dealer.email) organization.email = dealer.email;
  if (dealer.phone) organization.telephone = dealer.phone;
  if (dealer.address) organization.address = dealer.address;

  const logo = dealer.logoUrl ? absoluteHttpUrl(dealer.logoUrl) : null;
  if (logo) organization.logo = logo;

  const image = dealer.coverImageUrl
    ? absoluteHttpUrl(dealer.coverImageUrl)
    : null;
  if (image) organization.image = image;

  const website = dealer.website ? absoluteHttpUrl(dealer.website) : null;
  if (website) organization.sameAs = [website];

  const knowsAbout = [
    ...(dealer.categories ?? []),
    ...(dealer.brands ?? []),
  ].filter(Boolean);
  if (knowsAbout.length > 0) organization.knowsAbout = knowsAbout;

  const areaServed = dealerAreaServed(dealer);
  if (areaServed) organization.areaServed = areaServed;

  return organization;
}

export function buildDealerProfileTitle(dealer: PublicDealer): string {
  const suffix = " — Industrial Dealer | FirmExpo";
  const maxNameLength = Math.max(20, 60 - suffix.length);
  const name =
    dealer.name.length > maxNameLength
      ? `${dealer.name.slice(0, maxNameLength - 1).trimEnd()}…`
      : dealer.name;
  return `${name}${suffix}`;
}

export function buildDealerProfileDescription(dealer: PublicDealer): string {
  const fallback = `${dealer.name} is an industrial dealer listed on FirmExpo. Compare represented brands, specialties, supply coverage and contact details.`;
  const source = (dealer.description || fallback).replace(/\s+/g, " ").trim();

  if (source.length <= 155) {
    if (source.length >= 95) return source;
    const padded = `${source.replace(/[.!?]+$/g, "")}. Supplier profile on FirmExpo.`;
    return padded.length <= 160 ? padded : source;
  }

  const cut = source.slice(0, 157);
  const lastSpace = cut.lastIndexOf(" ");
  const clipped = lastSpace > 110 ? cut.slice(0, lastSpace) : cut;
  return `${clipped.replace(/[.,;:!?-]+$/g, "")}...`;
}

export function buildDealerProfileKeywords(dealer: PublicDealer): string[] {
  const candidates = [
    dealer.name,
    dealer.companyName ?? "",
    ...(dealer.brands ?? []),
    ...(dealer.categories ?? []),
    ...dealerSupplyRegionLabels(dealer),
    "industrial dealer",
    "industrial supplier",
    `${dealer.name} dealership`,
    `${dealer.name} supplier`,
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

export function buildDealerProfileJsonLd(
  dealer: PublicDealer,
  updatedAt?: string,
): Record<string, unknown> {
  const pageUrl = dealerProfileAbsoluteUrl(dealer);
  const webpageId = `${pageUrl}#webpage`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const organization = buildDealerOrganization(dealer);
  const organizationId = `${pageUrl}#organization`;

  const profilePage: Record<string, unknown> = {
    "@type": "ProfilePage",
    "@id": webpageId,
    url: pageUrl,
    name: `${dealer.name} — Industrial Dealer & Supplier`,
    description: buildDealerProfileDescription(dealer),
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
            name: "Dealerships",
            item: `${site.url}/dealerships`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: dealer.name,
            item: pageUrl,
          },
        ],
      },
      organization,
    ],
  };
}

export function buildDealershipsJsonLd(
  dealers: PublicDealer[],
  updatedAt?: string,
): Record<string, unknown> {
  const pageUrl = `${site.url}/dealerships`;
  const webpageId = `${pageUrl}#webpage`;
  const listId = `${pageUrl}#dealer-list`;
  const faqId = `${pageUrl}#faq`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;

  const collectionPage: Record<string, unknown> = {
    "@type": "CollectionPage",
    "@id": webpageId,
    url: pageUrl,
    name: DEALERSHIPS_SEO_TITLE,
    description: DEALERSHIPS_SEO_DESCRIPTION,
    isPartOf: { "@id": `${site.url}/#website` },
    about: {
      "@type": "Thing",
      name: "Industrial dealers and manufacturing suppliers",
    },
    publisher: { "@id": `${site.url}/#organization` },
    audience: {
      "@type": "BusinessAudience",
      audienceType:
        "Manufacturing buyers, OEMs, maintenance teams, and industrial distributors",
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
            name: "Dealerships",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name: "FirmExpo dealership and industrial supplier listings",
        numberOfItems: dealers.length,
        itemListOrder: "https://schema.org/ItemListUnordered",
        itemListElement: dealers.map((dealer, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: dealerProfileAbsoluteUrl(dealer),
          name: dealer.name,
          item: buildDealerOrganization(dealer),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": faqId,
        mainEntity: DEALERSHIP_FAQS.map((faq) => ({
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
