export type UploadFolder = "products" | "dealers" | "carriers" | "categories" | "summits" | "launches" | "events" | "uploads";

export const UPLOAD_FOLDERS: UploadFolder[] = [
  "products",
  "dealers",
  "carriers",
  "categories",
  "summits",
  "launches",
  "events",
  "uploads",
];

export const IMAGE_ONLY_UPLOAD_FOLDERS: UploadFolder[] = [
  "products",
  "dealers",
  "carriers",
  "categories",
  "summits",
  "launches",
  "events",
];

export function isImageOnlyUploadFolder(folder: UploadFolder): boolean {
  return IMAGE_ONLY_UPLOAD_FOLDERS.includes(folder);
}

export const IMAGE_ACCEPT_ATTRIBUTE = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,.svg";

export const UPLOAD_ACCEPT_ATTRIBUTE = `${IMAGE_ACCEPT_ATTRIBUTE},application/pdf,.zip,.docx,.xlsx,.pptx,.csv,.txt`;

export const IMAGE_FORMAT_HINT = "JPG, PNG, WebP, GIF, AVIF or SVG";

export const FILE_FORMAT_HINT = "Images (JPG, PNG, WebP, GIF, AVIF, SVG) · Documents (PDF, ZIP, DOCX, XLSX, PPTX, CSV, TXT)";

export const DEFAULT_MAX_IMAGE_UPLOAD_MB = 5;

export const DOCUMENT_EXTENSIONS = ["pdf", "zip", "docx", "xlsx", "pptx", "csv", "txt"] as const;

export type DocumentExtension = (typeof DOCUMENT_EXTENSIONS)[number];

export type UploadFileKind = "image" | "document";

export function normalizeUploadFolder(folder: unknown): UploadFolder {
  return typeof folder === "string" && (UPLOAD_FOLDERS as string[]).includes(folder)
    ? (folder as UploadFolder)
    : "uploads";
}
