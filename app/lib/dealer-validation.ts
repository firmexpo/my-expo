import { z } from "zod";
import {
  DEALER_LIMITS,
  DEALER_STATUSES,
  DEALER_SUPPLY_RANGES,
  DEALER_SUPPLY_REGIONS,
  cleanDealerList,
  isValidDealerEmail,
  isValidDealerUrl,
  normalizeDealerSupplyRegions,
  normalizeDealerVisibility,
  normalizeDealerWebsite,
} from "@/lib/dealers";

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max.toLocaleString("en-US")} characters or fewer.`);

const optionalUrl = (label: string, max: number) =>
  optionalText(label, max)
    .refine(
      isValidDealerUrl,
      `${label} must be an http(s) URL or a site path beginning with /.`
    )
    .transform(normalizeDealerWebsite);

const listField = (
  label: string,
  maxItems: number,
  maxLength: number,
  minItems = 0
) => {
  const base = z
    .array(
      z
        .string()
        .trim()
        .min(1, `${label} cannot contain empty entries.`)
        .max(
          maxLength,
          `Each entry in ${label.toLowerCase()} must be ${maxLength} characters or fewer.`
        )
    )
    .max(maxItems, `Keep ${label.toLowerCase()} to ${maxItems} entries or fewer.`);

  const withMinimum = minItems
    ? base.min(minItems, `Add at least ${minItems} entry to ${label.toLowerCase()}.`)
    : base;

  return withMinimum
    .transform((items) => cleanDealerList(items, { maxItems, maxLength }))
    .refine(
      (items) => items.length >= minItems,
      `Add at least ${minItems} entry to ${label.toLowerCase()}.`
    );
};

export const dealerInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Add a dealer name.")
      .max(
        DEALER_LIMITS.name,
        `Dealer name must be ${DEALER_LIMITS.name} characters or fewer.`
      ),
    companyName: optionalText("Company name", DEALER_LIMITS.companyName),
    status: z.enum(DEALER_STATUSES).default("draft"),
    supplyRange: z.enum(DEALER_SUPPLY_RANGES).default("worldwide"),
    supplyRegions: z
      .array(z.enum(DEALER_SUPPLY_REGIONS))
      .max(
        DEALER_SUPPLY_REGIONS.length,
        `Select up to ${DEALER_SUPPLY_REGIONS.length} operating regions.`
      )
      .default([])
      .transform(normalizeDealerSupplyRegions),
    contactName: optionalText("Contact person", DEALER_LIMITS.contactName),
    contactRole: optionalText("Role / title", DEALER_LIMITS.contactRole),
    email: optionalText("Email", DEALER_LIMITS.email)
      .refine(isValidDealerEmail, "Enter a valid email address.")
      .transform((value) => value.toLowerCase()),
    phone: optionalText("Phone / WhatsApp", DEALER_LIMITS.phone),
    website: optionalUrl("Website", DEALER_LIMITS.website),
    address: optionalText("Address", DEALER_LIMITS.address),
    description: optionalText("Description", DEALER_LIMITS.description),
    brands: listField(
      "Companies represented",
      DEALER_LIMITS.maxBrands,
      DEALER_LIMITS.brandLength,
      1
    ),
    categories: listField(
      "Specialties",
      DEALER_LIMITS.maxCategories,
      DEALER_LIMITS.categoryLength
    ),
    highlights: listField(
      "Highlights",
      DEALER_LIMITS.maxHighlights,
      DEALER_LIMITS.highlightLength
    ),
    logoUrl: optionalUrl("Logo URL", DEALER_LIMITS.logoUrl),
    coverImageUrl: optionalUrl("Cover image URL", DEALER_LIMITS.coverImageUrl),
    visibility: z
      .record(z.string(), z.boolean())
      .default({})
      .transform(normalizeDealerVisibility),
  })
  .superRefine((data, ctx) => {
    if (
      data.supplyRange === "selected_region" &&
      data.supplyRegions.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["supplyRegions"],
        message: "Select at least one region the dealer operates in.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    supplyRegions:
      data.supplyRange === "selected_region" ? data.supplyRegions : [],
  }));

export type DealerInputData = z.infer<typeof dealerInputSchema>;

export function dealerInputError(error: z.ZodError): string {
  return error.issues[0]?.message || "Check the dealership fields and try again.";
}
