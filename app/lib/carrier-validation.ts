import { z } from "zod";
import { resolveCountry } from "@/lib/countries";
import {
  CARRIER_COVERAGE_RANGES,
  CARRIER_COVERAGE_REGIONS,
  CARRIER_LIMITS,
  CARRIER_STATUSES,
  cleanCarrierList,
  isValidCarrierEmail,
  isValidCarrierUrl,
  normalizeCarrierCountries,
  normalizeCarrierCoverageRegions,
  normalizeCarrierVisibility,
  normalizeCarrierWebsite,
} from "@/lib/carriers";

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max.toLocaleString("en-US")} characters or fewer.`);

const optionalUrl = (label: string, max: number) =>
  optionalText(label, max)
    .refine(
      isValidCarrierUrl,
      `${label} must be an http(s) URL or a site path beginning with /.`
    )
    .transform(normalizeCarrierWebsite);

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
    .transform((items) => cleanCarrierList(items, { maxItems, maxLength }))
    .refine(
      (items) => items.length >= minItems,
      `Add at least ${minItems} entry to ${label.toLowerCase()}.`
    );
};

export const carrierInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Add a carrier name.")
      .max(
        CARRIER_LIMITS.name,
        `Carrier name must be ${CARRIER_LIMITS.name} characters or fewer.`
      ),
    status: z.enum(CARRIER_STATUSES).default("draft"),
    coverageRange: z.enum(CARRIER_COVERAGE_RANGES).default("worldwide"),
    coverageRegions: z
      .array(z.enum(CARRIER_COVERAGE_REGIONS))
      .max(
        CARRIER_COVERAGE_REGIONS.length,
        `Select up to ${CARRIER_COVERAGE_REGIONS.length} coverage regions.`
      )
      .default([])
      .transform(normalizeCarrierCoverageRegions),
    coverageCountries: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Select a valid country.")
          .refine(
            (value) => resolveCountry(value) !== null,
            "Select a valid country."
          )
      )
      .max(
        CARRIER_LIMITS.maxCountries,
        `Select up to ${CARRIER_LIMITS.maxCountries} countries.`
      )
      .default([])
      .transform(normalizeCarrierCountries),
    contactName: optionalText("Contact person", CARRIER_LIMITS.contactName),
    contactRole: optionalText("Role / title", CARRIER_LIMITS.contactRole),
    email: optionalText("Email", CARRIER_LIMITS.email)
      .refine(isValidCarrierEmail, "Enter a valid email address.")
      .transform((value) => value.toLowerCase()),
    phone: optionalText("Phone / WhatsApp", CARRIER_LIMITS.phone),
    website: optionalUrl("Website", CARRIER_LIMITS.website),
    address: optionalText("Address", CARRIER_LIMITS.address),
    description: optionalText("Description", CARRIER_LIMITS.description),
    services: listField(
      "Services",
      CARRIER_LIMITS.maxServices,
      CARRIER_LIMITS.serviceLength
    ),
    logoUrl: optionalUrl("Logo URL", CARRIER_LIMITS.logoUrl),
    coverImageUrl: optionalUrl("Cover image URL", CARRIER_LIMITS.coverImageUrl),
    visibility: z
      .record(z.string(), z.boolean())
      .default({})
      .transform(normalizeCarrierVisibility),
  })
  .superRefine((data, ctx) => {
    if (
      data.coverageRange === "selected_region" &&
      data.coverageRegions.length === 0 &&
      data.coverageCountries.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["coverageCountries"],
        message: "Select at least one region or country the carrier serves.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    coverageRegions:
      data.coverageRange === "selected_region" ? data.coverageRegions : [],
    coverageCountries:
      data.coverageRange === "selected_region" ? data.coverageCountries : [],
  }));

export type CarrierInputData = z.infer<typeof carrierInputSchema>;

export function carrierInputError(error: z.ZodError): string {
  return error.issues[0]?.message || "Check the carrier fields and try again.";
}
