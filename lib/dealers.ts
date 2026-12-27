export const DEALER_STATUSES = ["draft", "public"] as const;

export type DealerStatus = (typeof DEALER_STATUSES)[number];

export const DEALER_STATUS_LABELS: Record<DealerStatus, string> = {
  draft: "Draft",
  public: "Public",
};

export const DEALER_SUPPLY_RANGES = ["worldwide", "selected_region"] as const;

export type DealerSupplyRange = (typeof DEALER_SUPPLY_RANGES)[number];

export const DEALER_SUPPLY_RANGE_LABELS: Record<DealerSupplyRange, string> = {
  worldwide: "Worldwide",
  selected_region: "Selected region",
};

export const DEALER_SUPPLY_REGIONS = [
  "africa",
  "asia",
  "europe",
  "middle_east",
  "north_america",
  "central_america_caribbean",
  "south_america",
  "oceania",
] as const;

export type DealerSupplyRegion = (typeof DEALER_SUPPLY_REGIONS)[number];

export const DEALER_SUPPLY_REGION_LABELS: Record<DealerSupplyRegion, string> = {
  africa: "Africa",
  asia: "Asia",
  europe: "Europe",
  middle_east: "Middle East",
  north_america: "North America",
  central_america_caribbean: "Central America & Caribbean",
  south_america: "South America",
  oceania: "Oceania",
};

export const DEALER_VISIBILITY_FIELDS = [
  "companyName",
  "supplyRange",
  "logoUrl",
  "coverImageUrl",
  "description",
  "brands",
  "categories",
  "highlights",
  "contactName",
  "contactRole",
  "email",
  "phone",
  "website",
  "address",
] as const;

export type DealerVisibilityField =
  (typeof DEALER_VISIBILITY_FIELDS)[number];

export type DealerVisibility = Record<DealerVisibilityField, boolean>;

export const DEALER_VISIBILITY_LABELS: Record<
  DealerVisibilityField,
  string
> = {
  companyName: "Company name",
  supplyRange: "Supply range",
  logoUrl: "Logo",
  coverImageUrl: "Cover image",
  description: "Description",
  brands: "Companies represented",
  categories: "Specialties",
  highlights: "Highlights",
  contactName: "Contact person",
  contactRole: "Role / title",
  email: "Email",
  phone: "Phone / WhatsApp",
  website: "Website",
  address: "Address",
};

export const DEALER_LIMITS = {
  name: 160,
  companyName: 220,
  contactName: 160,
  contactRole: 120,
  email: 191,
  phone: 80,
  website: 2048,
  address: 500,
  description: 3000,
  logoUrl: 2048,
  coverImageUrl: 2048,
  maxBrands: 40,
  brandLength: 80,
  maxCategories: 24,
  categoryLength: 80,
  maxHighlights: 16,
  highlightLength: 220,
} as const;

export type DealerRecord = {
  id: string;
  name: string;
  companyName: string;
  status: DealerStatus;
  supplyRange: DealerSupplyRange;
  supplyRegions: DealerSupplyRegion[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  brands: string[];
  categories: string[];
  highlights: string[];
  logoUrl: string;
  coverImageUrl: string;
  visibility: DealerVisibility;
  createdAt: string;
  updatedAt: string;
};

export type DealerInput = {
  name: string;
  companyName: string;
  status: DealerStatus;
  supplyRange: DealerSupplyRange;
  supplyRegions: DealerSupplyRegion[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  brands: string[];
  categories: string[];
  highlights: string[];
  logoUrl: string;
  coverImageUrl: string;
  visibility: DealerVisibility;
};

export type PublicDealer = {
  id: string;
  name: string;
  companyName?: string;
  supplyRange?: DealerSupplyRange;
  supplyRegions?: DealerSupplyRegion[];
  contactName?: string;
  contactRole?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  description?: string;
  brands?: string[];
  categories?: string[];
  highlights?: string[];
  logoUrl?: string;
  coverImageUrl?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

export function cleanDealerText(value: unknown, maxLength?: number): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  return maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

export function cleanDealerList(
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
    const valueText = cleanDealerText(item, options.maxLength);
    if (!valueText) continue;
    const key = valueText.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(valueText);
    if (options.maxItems && items.length >= options.maxItems) break;
  }

  return items;
}

export function normalizeDealerSupplyRange(value: unknown): DealerSupplyRange {
  return typeof value === "string" &&
    DEALER_SUPPLY_RANGES.includes(value as DealerSupplyRange)
    ? (value as DealerSupplyRange)
    : "worldwide";
}

export function normalizeDealerSupplyRegions(
  value: unknown
): DealerSupplyRegion[] {
  if (!Array.isArray(value)) return [];
  const selected = new Set(
    value.filter((item): item is string => typeof item === "string")
  );
  return DEALER_SUPPLY_REGIONS.filter((region) => selected.has(region));
}

export function defaultDealerVisibility(): DealerVisibility {
  const visibility = {} as DealerVisibility;
  for (const field of DEALER_VISIBILITY_FIELDS) {
    visibility[field] = true;
  }
  return visibility;
}

export function normalizeDealerVisibility(value: unknown): DealerVisibility {
  const record = asRecord(value);
  const visibility = defaultDealerVisibility();
  if (!record) return visibility;

  for (const field of DEALER_VISIBILITY_FIELDS) {
    if (typeof record[field] === "boolean") {
      visibility[field] = record[field];
    }
  }
  return visibility;
}

export function normalizeDealerWebsite(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function isValidDealerUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/\s/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;

  try {
    const parsed = new URL(normalizeDealerWebsite(trimmed));
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export function isValidDealerEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function normalizeDealerRecordFields(
  record: Partial<Omit<DealerRecord, "supplyRegions">> & {
    id: string;
    name: string;
    supplyRegions?: unknown;
  }
): DealerRecord {
  const supplyRange = normalizeDealerSupplyRange(record.supplyRange);
  const supplyRegions =
    supplyRange === "selected_region"
      ? normalizeDealerSupplyRegions(record.supplyRegions)
      : [];

  return {
    id: record.id,
    name: cleanDealerText(record.name, DEALER_LIMITS.name),
    companyName: cleanDealerText(
      record.companyName,
      DEALER_LIMITS.companyName
    ),
    status: record.status === "public" ? "public" : "draft",
    supplyRange,
    supplyRegions,
    contactName: cleanDealerText(
      record.contactName,
      DEALER_LIMITS.contactName
    ),
    contactRole: cleanDealerText(
      record.contactRole,
      DEALER_LIMITS.contactRole
    ),
    email: cleanDealerText(record.email, DEALER_LIMITS.email).toLowerCase(),
    phone: cleanDealerText(record.phone, DEALER_LIMITS.phone),
    website: cleanDealerText(record.website, DEALER_LIMITS.website),
    address: cleanDealerText(record.address, DEALER_LIMITS.address),
    description: cleanDealerText(
      record.description,
      DEALER_LIMITS.description
    ),
    brands: cleanDealerList(record.brands, {
      maxItems: DEALER_LIMITS.maxBrands,
      maxLength: DEALER_LIMITS.brandLength,
    }),
    categories: cleanDealerList(record.categories, {
      maxItems: DEALER_LIMITS.maxCategories,
      maxLength: DEALER_LIMITS.categoryLength,
    }),
    highlights: cleanDealerList(record.highlights, {
      maxItems: DEALER_LIMITS.maxHighlights,
      maxLength: DEALER_LIMITS.highlightLength,
    }),
    logoUrl: cleanDealerText(record.logoUrl, DEALER_LIMITS.logoUrl),
    coverImageUrl: cleanDealerText(
      record.coverImageUrl,
      DEALER_LIMITS.coverImageUrl
    ),
    visibility: normalizeDealerVisibility(record.visibility),
    createdAt: record.createdAt ?? "",
    updatedAt: record.updatedAt ?? "",
  };
}

export function toPublicDealer(record: DealerRecord): PublicDealer {
  const normalized = normalizeDealerRecordFields(record);
  const visibility = normalized.visibility;
  const dealer: PublicDealer = {
    id: normalized.id,
    name: normalized.name,
  };

  if (visibility.companyName && normalized.companyName) {
    dealer.companyName = normalized.companyName;
  }
  if (visibility.supplyRange) {
    dealer.supplyRange = normalized.supplyRange;
    if (
      normalized.supplyRange === "selected_region" &&
      normalized.supplyRegions.length
    ) {
      dealer.supplyRegions = normalized.supplyRegions;
    }
  }
  if (visibility.contactName && normalized.contactName) {
    dealer.contactName = normalized.contactName;
  }
  if (visibility.contactRole && normalized.contactRole) {
    dealer.contactRole = normalized.contactRole;
  }
  if (visibility.email && normalized.email) {
    dealer.email = normalized.email;
  }
  if (visibility.phone && normalized.phone) {
    dealer.phone = normalized.phone;
  }
  if (visibility.website && normalized.website && isValidDealerUrl(normalized.website)) {
    dealer.website = normalizeDealerWebsite(normalized.website);
  }
  if (visibility.address && normalized.address) {
    dealer.address = normalized.address;
  }
  if (visibility.description && normalized.description) {
    dealer.description = normalized.description;
  }
  if (visibility.brands && normalized.brands.length) {
    dealer.brands = normalized.brands;
  }
  if (visibility.categories && normalized.categories.length) {
    dealer.categories = normalized.categories;
  }
  if (visibility.highlights && normalized.highlights.length) {
    dealer.highlights = normalized.highlights;
  }
  if (visibility.logoUrl && normalized.logoUrl && isValidDealerUrl(normalized.logoUrl)) {
    dealer.logoUrl = normalized.logoUrl;
  }
  if (
    visibility.coverImageUrl &&
    normalized.coverImageUrl &&
    isValidDealerUrl(normalized.coverImageUrl)
  ) {
    dealer.coverImageUrl = normalized.coverImageUrl;
  }

  return dealer;
}

export function dealerInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "DL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function dealerNameSlug(value: string): string {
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

export function dealerProfileSlug(
  dealer: Pick<PublicDealer, "id" | "name">
): string {
  return `${dealerNameSlug(dealer.name) || "dealer"}-${dealer.id}`;
}

export function dealerProfilePath(
  dealer: Pick<PublicDealer, "id" | "name">
): string {
  return `/dealerships/${dealerProfileSlug(dealer)}`;
}

export function dealerIdFromProfileSlug(slug: string): string {
  const trimmed = slug.trim();
  if (!trimmed || trimmed.length > 300) return "";
  const hyphen = trimmed.lastIndexOf("-");
  const candidate = hyphen >= 0 ? trimmed.slice(hyphen + 1) : trimmed;
  return /^[a-z0-9]+$/i.test(candidate) && candidate.length <= 191
    ? candidate
    : "";
}

export const DEALER_SAMPLE_INPUT: DealerInput = {
  name: "ViboCNC",
  companyName: "Kunshan Vibocnc Automation Equipment Co., Ltd.",
  status: "draft",
  supplyRange: "worldwide",
  supplyRegions: [],
  contactName: "Calara Xu",
  contactRole: "Sales",
  email: "calara@vibocnc.com",
  phone: "+86 13338015286",
  website: "https://www.vibocncspare.com",
  address: "#2517, No.291 Qianjindong Road, Kunshan, Jiangsu, China",
  description:
    "China-based supplier of industrial automation parts and CNC spares, including hard-to-find and obsolete components for manufacturing and maintenance teams.",
  brands: [
    "FANUC",
    "Mitsubishi Electric",
    "Siemens",
    "ABB",
    "KUKA",
    "Omron",
    "Kawasaki Robotics",
    "Schneider Electric",
    "Rexroth Bosch Group",
    "Yaskawa",
    "Panasonic",
    "Festo",
  ],
  categories: [
    "CNC spares",
    "Industrial automation parts",
    "Servo drives & motors",
    "PLC & controls",
    "Obsolete components",
  ],
  highlights: [
    "Wide range of brands",
    "Large stock available",
    "Fast quotation & delivery",
    "Reliable quality & service",
  ],
  logoUrl: "",
  coverImageUrl: "",
  visibility: defaultDealerVisibility(),
};
