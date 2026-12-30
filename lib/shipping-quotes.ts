export const SHIPPING_QUOTE_STATUSES = ["OPEN", "AWARDED", "CLOSED"] as const;

export type ShippingQuoteStatus = (typeof SHIPPING_QUOTE_STATUSES)[number];

export const SHIPPING_QUOTE_STATUS_LABELS: Record<ShippingQuoteStatus, string> =
  {
    OPEN: "Open for quotes",
    AWARDED: "Awarded",
    CLOSED: "Closed",
  };

export const SHIPPING_QUOTE_OFFER_STATUSES = [
  "PENDING",
  "APPROVED",
  "DECLINED",
  "ACCEPTED",
] as const;

export type ShippingQuoteOfferStatus =
  (typeof SHIPPING_QUOTE_OFFER_STATUSES)[number];

export const SHIPPING_QUOTE_OFFER_STATUS_LABELS: Record<
  ShippingQuoteOfferStatus,
  string
> = {
  PENDING: "Pending review",
  APPROVED: "Approved",
  DECLINED: "Declined",
  ACCEPTED: "Accepted",
};

export const SHIPPING_QUOTE_MODES = [
  "OCEAN",
  "AIR",
  "ROAD",
  "RAIL",
  "MULTIMODAL",
  "OTHER",
] as const;

export type ShippingQuoteMode = (typeof SHIPPING_QUOTE_MODES)[number];

export const SHIPPING_QUOTE_MODE_LABELS: Record<ShippingQuoteMode, string> = {
  OCEAN: "Ocean freight",
  AIR: "Air freight",
  ROAD: "Road freight",
  RAIL: "Rail freight",
  MULTIMODAL: "Multimodal",
  OTHER: "Other / not sure",
};

export const SHIPPING_QUOTE_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SAR",
  "INR",
  "CAD",
  "AUD",
  "CNY",
  "JPY",
  "ZAR",
  "KES",
  "NGN",
  "EGP",
  "TRY",
  "BRL",
  "MXN",
  "SGD",
  "HKD",
] as const;

export type ShippingQuoteCurrency = (typeof SHIPPING_QUOTE_CURRENCIES)[number];

export const SHIPPING_QUOTE_LIMITS = {
  contactName: 160,
  companyName: 200,
  email: 191,
  phone: 80,
  city: 160,
  postalCode: 40,
  country: 120,
  cargoDescription: 4000,
  incoterms: 40,
  notes: 3000,
  details: 3000,
  reference: 24,
  trackingToken: 64,
} as const;

export function isShippingQuoteCurrency(
  value: unknown,
): value is ShippingQuoteCurrency {
  return (
    typeof value === "string" &&
    (SHIPPING_QUOTE_CURRENCIES as readonly string[]).includes(value)
  );
}

export function isShippingQuoteMode(value: unknown): value is ShippingQuoteMode {
  return (
    typeof value === "string" &&
    (SHIPPING_QUOTE_MODES as readonly string[]).includes(value)
  );
}

export function normalizeShippingQuoteMode(value: unknown): ShippingQuoteMode {
  return isShippingQuoteMode(value) ? value : "OTHER";
}

export function normalizeShippingQuoteCurrency(
  value: unknown,
): ShippingQuoteCurrency {
  const normalized = typeof value === "string" ? value.trim().toUpperCase() : "";
  return isShippingQuoteCurrency(normalized) ? normalized : "USD";
}

export function isValidShippingQuoteEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > SHIPPING_QUOTE_LIMITS.email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function shippingQuoteTrackingPath(token: string): string {
  return `/shipping-quotes/request/${encodeURIComponent(token)}`;
}

export function shippingQuoteCarrierPath(reference: string): string {
  return `/shipping-quotes/carriers/${encodeURIComponent(reference)}`;
}

export function formatQuoteMoney(
  amount: number | string,
  currency: string,
): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) return `${currency} —`;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.length === 3 ? currency : "USD",
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch {
    return `${currency} ${numeric.toFixed(2)}`;
  }
}

export function formatQuoteDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatQuoteDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export type PublicCarrierOption = {
  id: string;
  name: string;
};

export type ShippingQuoteOfferRecord = {
  id: string;
  requestId: string;
  carrierId: string | null;
  carrierName: string | null;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  amount: number;
  currency: string;
  transitDays: number | null;
  validUntil: string | null;
  details: string;
  status: ShippingQuoteOfferStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type CustomerShippingQuoteOffer = Omit<
  ShippingQuoteOfferRecord,
  "adminNotes"
>;

export type CarrierBoardRequest = {
  id: string;
  reference: string;
  mode: ShippingQuoteMode;
  preferredCarrierId: string | null;
  preferredCarrierName: string | null;
  originCountry: string;
  originCity: string;
  originPostalCode: string;
  destinationCountry: string;
  destinationCity: string;
  destinationPostalCode: string;
  cargoDescription: string;
  weightKg: number | null;
  volumeCbm: number | null;
  palletCount: number | null;
  incoterms: string;
  readyDate: string | null;
  targetDeliveryDate: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminShippingQuoteRequest = CarrierBoardRequest & {
  status: ShippingQuoteStatus;
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  adminNotes: string;
  trackingPath: string;
  offers: ShippingQuoteOfferRecord[];
};

export type CustomerShippingQuoteRequest = Omit<
  AdminShippingQuoteRequest,
  "adminNotes" | "offers" | "trackingPath"
> & {
  offers: CustomerShippingQuoteOffer[];
};

export type CarrierShippingQuoteDetail = CarrierBoardRequest & {
  status: ShippingQuoteStatus;
  acceptingOffers: boolean;
};

export type ShippingQuoteRequestInput = {
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  mode: ShippingQuoteMode;
  preferredCarrierId: string | null;
  originCountry: string;
  originCity: string;
  originPostalCode: string;
  destinationCountry: string;
  destinationCity: string;
  destinationPostalCode: string;
  cargoDescription: string;
  weightKg: number | null;
  volumeCbm: number | null;
  palletCount: number | null;
  incoterms: string;
  readyDate: Date | null;
  targetDeliveryDate: Date | null;
  notes: string;
};

export type ShippingQuoteOfferInput = {
  carrierId: string | null;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  amount: number;
  currency: ShippingQuoteCurrency;
  transitDays: number | null;
  validUntil: Date | null;
  details: string;
};

export type AdminShippingQuoteOfferInput = ShippingQuoteOfferInput & {
  status: "PENDING" | "APPROVED";
  adminNotes: string;
};

export type AdminShippingQuoteUpdateInput = {
  status?: "OPEN" | "CLOSED";
  adminNotes?: string;
  preferredCarrierId?: string | null;
};
