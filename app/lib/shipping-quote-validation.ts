import { z } from "zod";
import { resolveCountry } from "@/lib/countries";
import {
  SHIPPING_QUOTE_CURRENCIES,
  SHIPPING_QUOTE_LIMITS,
  SHIPPING_QUOTE_MODES,
  isValidShippingQuoteEmail,
  type AdminShippingQuoteOfferInput,
  type AdminShippingQuoteUpdateInput,
  type ShippingQuoteOfferInput,
  type ShippingQuoteRequestInput,
} from "@/lib/shipping-quotes";

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max.toLocaleString("en-US")} characters or fewer.`)
    .default("");

const optionalId = z.preprocess(
  (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    }
    return value;
  },
  z
    .string()
    .max(191, "Select a valid carrier.")
    .nullable()
    .optional(),
);

const optionalNumber = (
  label: string,
  options: { integer?: boolean; max: number; min?: number } = { max: 999 },
) => {
  let numberSchema = z.coerce
    .number({
      error: `Enter a valid ${label.toLowerCase()}.`,
    })
    .finite(`Enter a valid ${label.toLowerCase()}.`)
    .max(options.max, `${label} is too large.`);

  if (options.integer) {
    numberSchema = numberSchema.int(`${label} must be a whole number.`);
  }
  if (options.min !== undefined) {
    numberSchema = numberSchema.min(
      options.min,
      `${label} must be at least ${options.min}.`,
    );
  }

  return z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : value),
    numberSchema.optional(),
  );
};

function parseDateValue(value: string): Date {
  const trimmed = value.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T00:00:00.000Z`
    : trimmed;
  return new Date(normalized);
}

const optionalDate = (label: string) =>
  z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined ? undefined : value,
    z
      .string()
      .trim()
      .refine(
        (value) => !Number.isNaN(parseDateValue(value).getTime()),
        `${label} must be a valid date.`,
      )
      .transform((value) => parseDateValue(value))
      .optional(),
  );

const requiredCountry = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Select a ${label.toLowerCase()}.`)
    .max(
      SHIPPING_QUOTE_LIMITS.country,
      `${label} must be ${SHIPPING_QUOTE_LIMITS.country} characters or fewer.`,
    )
    .refine((value) => resolveCountry(value) !== null, `Select a valid ${label.toLowerCase()}.`)
    .transform((value) => resolveCountry(value)?.name ?? value);

const requiredText = (label: string, max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min, min === 1 ? `Enter the ${label.toLowerCase()}.` : `${label} is too short.`)
    .max(max, `${label} must be ${max.toLocaleString("en-US")} characters or fewer.`);

const honeypotField = z
  .string()
  .max(300)
  .optional()
  .default("")
  .refine((value) => value.trim() === "", "Submission could not be processed.");

export const shippingQuoteRequestSchema = z
  .object({
    contactName: requiredText("Contact name", SHIPPING_QUOTE_LIMITS.contactName),
    companyName: optionalText("Company name", SHIPPING_QUOTE_LIMITS.companyName),
    email: requiredText("Email address", SHIPPING_QUOTE_LIMITS.email).refine(
      isValidShippingQuoteEmail,
      "Enter a valid email address.",
    ),
    phone: optionalText("Phone number", SHIPPING_QUOTE_LIMITS.phone),
    mode: z.enum(SHIPPING_QUOTE_MODES).default("OCEAN"),
    preferredCarrierId: optionalId,
    originCountry: requiredCountry("Origin country"),
    originCity: requiredText("Origin city", SHIPPING_QUOTE_LIMITS.city),
    originPostalCode: optionalText(
      "Origin postal code",
      SHIPPING_QUOTE_LIMITS.postalCode,
    ),
    destinationCountry: requiredCountry("Destination country"),
    destinationCity: requiredText(
      "Destination city",
      SHIPPING_QUOTE_LIMITS.city,
    ),
    destinationPostalCode: optionalText(
      "Destination postal code",
      SHIPPING_QUOTE_LIMITS.postalCode,
    ),
    cargoDescription: requiredText(
      "Cargo description",
      SHIPPING_QUOTE_LIMITS.cargoDescription,
      5,
    ),
    weightKg: optionalNumber("Weight (kg)", {
      max: 100_000_000,
      min: 0.01,
    }),
    volumeCbm: optionalNumber("Volume (CBM)", {
      max: 10_000_000,
      min: 0.01,
    }),
    palletCount: optionalNumber("Pallet count", {
      integer: true,
      max: 1_000_000,
      min: 0,
    }),
    incoterms: optionalText("Incoterms", SHIPPING_QUOTE_LIMITS.incoterms),
    readyDate: optionalDate("Ready date"),
    targetDeliveryDate: optionalDate("Target delivery date"),
    notes: optionalText("Additional notes", SHIPPING_QUOTE_LIMITS.notes),
    website: honeypotField,
  })
  .superRefine((data, ctx) => {
    if (
      data.readyDate &&
      data.targetDeliveryDate &&
      data.targetDeliveryDate.getTime() < data.readyDate.getTime()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["targetDeliveryDate"],
        message: "Target delivery must be on or after the ready date.",
      });
    }
  })
  .transform(
    (data): ShippingQuoteRequestInput => ({
      contactName: data.contactName,
      companyName: data.companyName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      mode: data.mode,
      preferredCarrierId: data.preferredCarrierId ?? null,
      originCountry: data.originCountry,
      originCity: data.originCity,
      originPostalCode: data.originPostalCode,
      destinationCountry: data.destinationCountry,
      destinationCity: data.destinationCity,
      destinationPostalCode: data.destinationPostalCode,
      cargoDescription: data.cargoDescription,
      weightKg: data.weightKg ?? null,
      volumeCbm: data.volumeCbm ?? null,
      palletCount: data.palletCount ?? null,
      incoterms: data.incoterms,
      readyDate: data.readyDate ?? null,
      targetDeliveryDate: data.targetDeliveryDate ?? null,
      notes: data.notes,
    }),
  );

export type ShippingQuoteRequestData = z.infer<typeof shippingQuoteRequestSchema>;

const offerBaseShape = {
  carrierId: optionalId,
  companyName: optionalText("Company name", SHIPPING_QUOTE_LIMITS.companyName),
  contactName: requiredText("Contact name", SHIPPING_QUOTE_LIMITS.contactName),
  contactEmail: requiredText("Email address", SHIPPING_QUOTE_LIMITS.email).refine(
    isValidShippingQuoteEmail,
    "Enter a valid email address.",
  ),
  contactPhone: optionalText("Phone number", SHIPPING_QUOTE_LIMITS.phone),
  amount: z.coerce
    .number({
      error: "Enter a valid quote amount.",
    })
    .finite("Enter a valid quote amount.")
    .positive("Quote amount must be greater than zero.")
    .max(9_999_999_999.99, "Quote amount is too large.")
    .transform((value) => Math.round(value * 100) / 100),
  currency: z.enum(SHIPPING_QUOTE_CURRENCIES).default("USD"),
  transitDays: optionalNumber("Transit days", {
    integer: true,
    max: 3650,
    min: 0,
  }),
  validUntil: optionalDate("Valid until"),
  details: optionalText("Quote details", SHIPPING_QUOTE_LIMITS.details),
};

function validateOffer(
  data: {
    carrierId?: string | null;
    companyName: string;
    validUntil?: Date;
  },
  ctx: z.RefinementCtx,
) {
  if (!data.carrierId && !data.companyName.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["companyName"],
      message: "Enter the carrier company name or select a listed carrier.",
    });
  }
  if (data.validUntil) {
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    if (data.validUntil.getTime() < todayStart.getTime()) {
      ctx.addIssue({
        code: "custom",
        path: ["validUntil"],
        message: "Valid until cannot be in the past.",
      });
    }
  }
}

function normalizeOfferInput(data: {
  carrierId?: string | null;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  amount: number;
  currency: (typeof SHIPPING_QUOTE_CURRENCIES)[number];
  transitDays?: number;
  validUntil?: Date;
  details: string;
}): ShippingQuoteOfferInput {
  return {
    carrierId: data.carrierId ?? null,
    companyName: data.companyName,
    contactName: data.contactName,
    contactEmail: data.contactEmail.toLowerCase(),
    contactPhone: data.contactPhone,
    amount: data.amount,
    currency: data.currency,
    transitDays: data.transitDays ?? null,
    validUntil: data.validUntil ?? null,
    details: data.details,
  };
}

export const shippingQuoteOfferSchema = z
  .object({
    ...offerBaseShape,
    website: honeypotField,
  })
  .superRefine(validateOffer)
  .transform(normalizeOfferInput);

export type ShippingQuoteOfferData = z.infer<typeof shippingQuoteOfferSchema>;

export const adminShippingQuoteOfferSchema = z
  .object({
    ...offerBaseShape,
    status: z.enum(["PENDING", "APPROVED"]).default("APPROVED"),
    adminNotes: optionalText(
      "Admin notes",
      SHIPPING_QUOTE_LIMITS.details,
    ),
  })
  .superRefine(validateOffer)
  .transform(
    (data): AdminShippingQuoteOfferInput => ({
      ...normalizeOfferInput(data),
      status: data.status,
      adminNotes: data.adminNotes,
    }),
  );

export const adminShippingQuoteUpdateSchema = z
  .object({
    status: z.enum(["OPEN", "CLOSED"]).optional(),
    adminNotes: optionalText("Admin notes", SHIPPING_QUOTE_LIMITS.notes).optional(),
    preferredCarrierId: optionalId,
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.adminNotes !== undefined ||
      data.preferredCarrierId !== undefined,
    "No changes were provided.",
  );

export const adminShippingQuoteOfferUpdateSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "DECLINED", "ACCEPTED"]).optional(),
  adminNotes: optionalText("Admin notes", SHIPPING_QUOTE_LIMITS.details).optional(),
}).refine(
  (data) => data.status !== undefined || data.adminNotes !== undefined,
  "No changes were provided.",
);

export const shippingQuoteOfferAcceptSchema = z.object({
  offerId: z.string().trim().min(1, "Select a quote to accept.").max(191),
});

export type AdminShippingQuoteUpdateData = AdminShippingQuoteUpdateInput;
export type AdminShippingQuoteOfferUpdateData = {
  status?: "PENDING" | "APPROVED" | "DECLINED" | "ACCEPTED";
  adminNotes?: string;
};

export function shippingQuoteInputError(error: z.ZodError): string {
  return (
    error.issues[0]?.message ||
    "Check the shipping quote fields and try again."
  );
}
