import { z } from "zod";
import { isValidLaunchSlug } from "@/lib/launches";

export const launchInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add a launch name.")
    .max(160, "Keep the launch name under 160 characters."),
  slug: z
    .string()
    .trim()
    .min(1, "Add a URL slug.")
    .max(191, "Keep the URL slug under 191 characters.")
    .refine(
      isValidLaunchSlug,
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

export function launchInputError(error: z.ZodError): string {
  return error.issues[0]?.message || "Check the launch fields and try again.";
}
