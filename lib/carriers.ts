import {
  listCountries,
  resolveCountry,
  resolveCountryDisplayName,
} from "./countries";

export const CARRIER_STATUSES = ["draft", "public"] as const;

export type CarrierStatus = (typeof CARRIER_STATUSES)[number];

export const CARRIER_STATUS_LABELS: Record<CarrierStatus, string> = {
  draft: "Draft",
  public: "Public",
};

export const CARRIER_COVERAGE_RANGES = [
  "worldwide",
  "selected_region",
] as const;

export type CarrierCoverageRange = (typeof CARRIER_COVERAGE_RANGES)[number];

export const CARRIER_COVERAGE_RANGE_LABELS: Record<
  CarrierCoverageRange,
  string
> = {
  worldwide: "Worldwide",
  selected_region: "Selected regions & countries",
};

export const CARRIER_COVERAGE_REGIONS = [
  "africa",
  "asia",
  "europe",
  "middle_east",
  "north_america",
  "central_america_caribbean",
  "south_america",
  "oceania",
] as const;

export type CarrierCoverageRegion = (typeof CARRIER_COVERAGE_REGIONS)[number];

export const CARRIER_COVERAGE_REGION_LABELS: Record<
  CarrierCoverageRegion,
  string
> = {
  africa: "Africa",
  asia: "Asia",
  europe: "Europe",
  middle_east: "Middle East",
  north_america: "North America",
  central_america_caribbean: "Central America & Caribbean",
  south_america: "South America",
  oceania: "Oceania",
};

export const CARRIER_VISIBILITY_FIELDS = [
  "coverageRange",
  "logoUrl",
  "coverImageUrl",
  "description",
  "services",
  "contactName",
  "contactRole",
  "email",
  "phone",
  "website",
  "address",
] as const;

export type CarrierVisibilityField =
  (typeof CARRIER_VISIBILITY_FIELDS)[number];

export type CarrierVisibility = Record<CarrierVisibilityField, boolean>;

export const CARRIER_VISIBILITY_LABELS: Record<
  CarrierVisibilityField,
  string
> = {
  coverageRange: "Coverage / regions & countries",
  logoUrl: "Logo",
  coverImageUrl: "Cover image",
  description: "Description",
  services: "Services",
  contactName: "Contact person",
  contactRole: "Role / title",
  email: "Email",
  phone: "Phone / WhatsApp",
  website: "Website",
  address: "Address",
};

export const CARRIER_LIMITS = {
  name: 200,
  contactName: 160,
  contactRole: 120,
  email: 191,
  phone: 80,
  website: 2048,
  address: 500,
  description: 3000,
  logoUrl: 2048,
  coverImageUrl: 2048,
  maxServices: 30,
  maxCountries: 250,
  serviceLength: 100,
} as const;

export type CarrierRecord = {
  id: string;
  name: string;
  status: CarrierStatus;
  coverageRange: CarrierCoverageRange;
  coverageRegions: CarrierCoverageRegion[];
  coverageCountries: string[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  services: string[];
  logoUrl: string;
  coverImageUrl: string;
  visibility: CarrierVisibility;
  createdAt: string;
  updatedAt: string;
};

export type CarrierInput = {
  name: string;
  status: CarrierStatus;
  coverageRange: CarrierCoverageRange;
  coverageRegions: CarrierCoverageRegion[];
  coverageCountries: string[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  services: string[];
  logoUrl: string;
  coverImageUrl: string;
  visibility: CarrierVisibility;
};

export type PublicCarrier = {
  id: string;
  name: string;
  coverageRange?: CarrierCoverageRange;
  coverageRegions?: CarrierCoverageRegion[];
  coverageCountries?: string[];
  contactName?: string;
  contactRole?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  description?: string;
  services?: string[];
  logoUrl?: string;
  coverImageUrl?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

export function cleanCarrierText(value: unknown, maxLength?: number): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

export function cleanCarrierList(
  value: unknown,
  options: { maxItems?: number; maxLength?: number } = {}
): string[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,\n]/)
      : [];
  const seen = new Set<string>();
  const items: string[] = [];

  for (const item of raw) {
    const valueText = cleanCarrierText(item, options.maxLength);
    if (!valueText) continue;
    const key = valueText.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(valueText);
    if (options.maxItems && items.length >= options.maxItems) break;
  }

  return items;
}

export function normalizeCarrierCoverageRange(
  value: unknown
): CarrierCoverageRange {
  return typeof value === "string" &&
    CARRIER_COVERAGE_RANGES.includes(value as CarrierCoverageRange)
    ? (value as CarrierCoverageRange)
    : "worldwide";
}

export function normalizeCarrierCoverageRegions(
  value: unknown
): CarrierCoverageRegion[] {
  if (!Array.isArray(value)) return [];
  const selected = new Set(
    value.filter((item): item is string => typeof item === "string")
  );
  return CARRIER_COVERAGE_REGIONS.filter((region) => selected.has(region));
}

const COUNTRY_ORDER = new Map(
  listCountries().map((country, index) => [country.code, index])
);

export function normalizeCarrierCountries(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const selected = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") continue;
    const resolved = resolveCountry(item);
    if (resolved) selected.add(resolved.code);
  }

  return Array.from(selected).sort((a, b) => {
    const orderA = COUNTRY_ORDER.get(a) ?? Number.MAX_SAFE_INTEGER;
    const orderB = COUNTRY_ORDER.get(b) ?? Number.MAX_SAFE_INTEGER;
    return orderA - orderB || a.localeCompare(b);
  });
}

export function carrierCoverageCountryLabels(
  countries: string[] | undefined
): string[] {
  return normalizeCarrierCountries(countries).map(resolveCountryDisplayName);
}

export function carrierCoverageAreaLabels(
  carrier: Pick<
    PublicCarrier,
    "coverageRange" | "coverageRegions" | "coverageCountries"
  >
): string[] {
  if (carrier.coverageRange !== "selected_region") return [];

  const labels = [
    ...(carrier.coverageRegions ?? []).map(
      (region) => CARRIER_COVERAGE_REGION_LABELS[region]
    ),
    ...carrierCoverageCountryLabels(carrier.coverageCountries),
  ].filter((label): label is string => Boolean(label));

  return Array.from(new Set(labels));
}

export function defaultCarrierVisibility(): CarrierVisibility {
  const visibility = {} as CarrierVisibility;
  for (const field of CARRIER_VISIBILITY_FIELDS) {
    visibility[field] = true;
  }
  return visibility;
}

export function normalizeCarrierVisibility(
  value: unknown
): CarrierVisibility {
  const record = asRecord(value);
  const visibility = defaultCarrierVisibility();
  if (!record) return visibility;

  for (const field of CARRIER_VISIBILITY_FIELDS) {
    if (typeof record[field] === "boolean") {
      visibility[field] = record[field];
    }
  }
  return visibility;
}

export function normalizeCarrierWebsite(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function isValidCarrierUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/\s/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;

  try {
    const parsed = new URL(normalizeCarrierWebsite(trimmed));
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export function isValidCarrierEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function normalizeCarrierRecordFields(
  record: Partial<Omit<CarrierRecord, "coverageRegions" | "coverageCountries">> & {
    id: string;
    name: string;
    coverageRegions?: unknown;
    coverageCountries?: unknown;
  }
): CarrierRecord {
  const coverageRange = normalizeCarrierCoverageRange(record.coverageRange);
  const coverageRegions =
    coverageRange === "selected_region"
      ? normalizeCarrierCoverageRegions(record.coverageRegions)
      : [];
  const coverageCountries =
    coverageRange === "selected_region"
      ? normalizeCarrierCountries(record.coverageCountries)
      : [];

  return {
    id: record.id,
    name: cleanCarrierText(record.name, CARRIER_LIMITS.name),
    status: record.status === "public" ? "public" : "draft",
    coverageRange,
    coverageRegions,
    coverageCountries,
    contactName: cleanCarrierText(
      record.contactName,
      CARRIER_LIMITS.contactName
    ),
    contactRole: cleanCarrierText(
      record.contactRole,
      CARRIER_LIMITS.contactRole
    ),
    email: cleanCarrierText(record.email, CARRIER_LIMITS.email).toLowerCase(),
    phone: cleanCarrierText(record.phone, CARRIER_LIMITS.phone),
    website: cleanCarrierText(record.website, CARRIER_LIMITS.website),
    address: cleanCarrierText(record.address, CARRIER_LIMITS.address),
    description: cleanCarrierText(
      record.description,
      CARRIER_LIMITS.description
    ),
    services: cleanCarrierList(record.services, {
      maxItems: CARRIER_LIMITS.maxServices,
      maxLength: CARRIER_LIMITS.serviceLength,
    }),
    logoUrl: cleanCarrierText(record.logoUrl, CARRIER_LIMITS.logoUrl),
    coverImageUrl: cleanCarrierText(
      record.coverImageUrl,
      CARRIER_LIMITS.coverImageUrl
    ),
    visibility: normalizeCarrierVisibility(record.visibility),
    createdAt: record.createdAt ?? "",
    updatedAt: record.updatedAt ?? "",
  };
}

export function toPublicCarrier(record: CarrierRecord): PublicCarrier {
  const normalized = normalizeCarrierRecordFields(record);
  const visibility = normalized.visibility;
  const carrier: PublicCarrier = {
    id: normalized.id,
    name: normalized.name,
  };

  if (visibility.coverageRange) {
    carrier.coverageRange = normalized.coverageRange;
    if (normalized.coverageRange === "selected_region") {
      if (normalized.coverageRegions.length) {
        carrier.coverageRegions = normalized.coverageRegions;
      }
      if (normalized.coverageCountries.length) {
        carrier.coverageCountries = normalized.coverageCountries;
      }
    }
  }
  if (visibility.contactName && normalized.contactName) {
    carrier.contactName = normalized.contactName;
  }
  if (visibility.contactRole && normalized.contactRole) {
    carrier.contactRole = normalized.contactRole;
  }
  if (visibility.email && normalized.email) {
    carrier.email = normalized.email;
  }
  if (visibility.phone && normalized.phone) {
    carrier.phone = normalized.phone;
  }
  if (
    visibility.website &&
    normalized.website &&
    isValidCarrierUrl(normalized.website)
  ) {
    carrier.website = normalizeCarrierWebsite(normalized.website);
  }
  if (visibility.address && normalized.address) {
    carrier.address = normalized.address;
  }
  if (visibility.description && normalized.description) {
    carrier.description = normalized.description;
  }
  if (visibility.services && normalized.services.length) {
    carrier.services = normalized.services;
  }
  if (
    visibility.logoUrl &&
    normalized.logoUrl &&
    isValidCarrierUrl(normalized.logoUrl)
  ) {
    carrier.logoUrl = normalized.logoUrl;
  }
  if (
    visibility.coverImageUrl &&
    normalized.coverImageUrl &&
    isValidCarrierUrl(normalized.coverImageUrl)
  ) {
    carrier.coverImageUrl = normalized.coverImageUrl;
  }

  return carrier;
}

export function carrierInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function carrierNameSlug(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function carrierProfileSlug(
  carrier: Pick<PublicCarrier, "id" | "name">
): string {
  return `${carrierNameSlug(carrier.name) || "carrier"}-${carrier.id}`;
}

export function carrierProfilePath(
  carrier: Pick<PublicCarrier, "id" | "name">
): string {
  return `/carriers/${carrierProfileSlug(carrier)}`;
}

export function carrierIdFromProfileSlug(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed || trimmed.length > 300) return "";
  const hyphen = trimmed.lastIndexOf("-");
  const candidate = hyphen >= 0 ? trimmed.slice(hyphen + 1) : trimmed;
  return /^[a-z0-9]+$/i.test(candidate) && candidate.length <= 191
    ? candidate
    : "";
}

export const CARRIER_SAMPLE_INPUT: CarrierInput = {
  name: "Meridian Freight Group",
  status: "draft",
  coverageRange: "selected_region",
  coverageRegions: ["europe"],
  coverageCountries: ["US", "CA", "MX"],
  contactName: "Jordan Ellis",
  contactRole: "Commercial Manager",
  email: "operations@meridianfreight.example",
  phone: "+1 555 0142",
  website: "https://www.meridianfreight.example",
  address: "1200 Harbor Way, Rotterdam, Netherlands",
  description:
    "International freight forwarder coordinating ocean, air, and road shipments across Europe and North America, with customs support and door-to-door delivery.",
  services: [
    "Ocean freight",
    "Air freight",
    "Road freight",
    "Customs brokerage",
    "Warehousing & distribution",
    "Project cargo",
  ],
  logoUrl: "",
  coverImageUrl: "",
  visibility: defaultCarrierVisibility(),
};
