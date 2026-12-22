import { z } from "zod";
import { isValidSummitSlug } from "@/lib/summits";

export const summitInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add a summit name.")
    .max(160, "Keep the summit name under 160 characters."),
  slug: z
    .string()
    .trim()
    .min(1, "Add a URL slug.")
    .max(191, "Keep the URL slug under 191 characters.")
    .refine(
      isValidSummitSlug,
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

export function summitInputError(error: z.ZodError): string {
  return error.issues[0]?.message || "Check the summit fields and try again.";
}
