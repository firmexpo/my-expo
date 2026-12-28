import { z } from "zod";
import { isValidBusinessEventSlug } from "@/lib/business-events";

export const businessEventInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add a business event name.")
    .max(160, "Keep the business event name under 160 characters."),
  slug: z
    .string()
    .trim()
    .min(1, "Add a URL slug.")
    .max(191, "Keep the URL slug under 191 characters.")
    .refine(
      isValidBusinessEventSlug,
      "Use lowercase letters, numbers, and single hyphens for the URL slug."
    ),
  pageId: z
    .string()
    .trim()
    .min(1, "Choose a builder page.")
    .max(191, "The selected page id is too long."),
  status: z.enum(["draft", "pending", "review", "public"]),
  metadata: z.record(z.string(), z.unknown()).default({}),
});

export function businessEventInputError(error: z.ZodError): string {
  return (
    error.issues[0]?.message || "Check the business event fields and try again."
  );
}
