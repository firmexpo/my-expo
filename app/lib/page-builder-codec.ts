import { z } from "zod";
import type { TemplateDocument } from "@/app/b-administrator/lib/templates";

export const PAGE_BUILDER_HTML_LIMIT = 1_500_000;

const templateFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add a page name before saving.")
    .max(160, "Keep the page name under 160 characters."),
  html: z
    .string()
    .max(PAGE_BUILDER_HTML_LIMIT, "The HTML page is too large to save."),
});

export const pageTemplateInputSchema = templateFieldsSchema.superRefine(
  (value, context) => {
    if (!value.html.trim()) {
      context.addIssue({
        code: "custom",
        path: ["html"],
        message: "Paste HTML before saving.",
      });
    }
  }
);

export const pageStatusSchema = z.enum(["draft", "disabled", "enabled"]);

const storedTemplateSchema = z.object({
  id: z.string().min(1).max(191),
  name: z.string().min(1).max(160),
  html: z.string().max(PAGE_BUILDER_HTML_LIMIT),
  updatedAt: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
});

export type PageTemplateInput = z.output<typeof pageTemplateInputSchema>;

export function pageTemplateError(error: z.ZodError): string {
  return error.issues[0]?.message || "Check the page fields and try again.";
}

export function encodeBase64Utf8(value: string): string {
  return Buffer.from(value, "utf8").toString("base64");
}

export function decodeBase64Utf8(value: string): string {
  return Buffer.from(value, "base64").toString("utf8");
}

export function encodePageCode(template: TemplateDocument): string {
  return encodeBase64Utf8(template.html);
}

export function encodeTemplateState(template: TemplateDocument): string {
  return encodeBase64Utf8(
    JSON.stringify({
      id: template.id,
      name: template.name,
      html: template.html,
      updatedAt: template.updatedAt,
    })
  );
}

export function decodeTemplateState(encoded: string): TemplateDocument | null {
  try {
    const parsed: unknown = JSON.parse(decodeBase64Utf8(encoded));
    const result = storedTemplateSchema.safeParse(parsed);
    if (!result.success) return null;
    return result.data;
  } catch {
    return null;
  }
}
