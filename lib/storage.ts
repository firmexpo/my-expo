import { randomBytes } from "node:crypto";
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  DEFAULT_MAX_IMAGE_UPLOAD_MB,
  FILE_FORMAT_HINT,
  IMAGE_FORMAT_HINT,
  normalizeUploadFolder,
  type UploadFileKind,
  type UploadFolder,
} from "@/lib/upload-rules";

export type { UploadFileKind, UploadFolder };

export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageError";
  }
}

export type UploadImageInput = {
  data: Buffer | Uint8Array;
  name?: string;
  type?: string;
};

export type UploadedFile = {
  key: string;
  url: string;
  name: string;
  contentType: string;
  size: number;
  kind: UploadFileKind;
  format: string;
};

export type StoredFile = {
  key: string;
  url: string;
  name: string;
  folder: string;
  kind: UploadFileKind | "other";
  format: string;
  contentType: string;
  size: number;
  uploadedAt: string;
};

type FileSignature = {
  kind: UploadFileKind;
  format: string;
  mime: string;
  inline: boolean;
  matches: (buffer: Buffer, extension: string) => boolean;
};

function isSvgDocument(buffer: Buffer): boolean {
  if (buffer.length < 5 || buffer.includes(0)) return false;
  const source = buffer.toString("utf8").replace(/^\uFEFF/, "");
  let content = source.trimStart();
  for (let index = 0; index < 8; index += 1) {
    if (/^<\?xml[\s\S]*?\?>/i.test(content)) {
      content = content.replace(/^<\?xml[\s\S]*?\?>/i, "").trimStart();
      continue;
    }
    if (content.startsWith("<!--")) {
      const end = content.indexOf("-->", 4);
      if (end === -1) return false;
      content = content.slice(end + 3).trimStart();
      continue;
    }
    if (/^<!DOCTYPE\b/i.test(content)) {
      const end = content.indexOf(">");
      if (end === -1) return false;
      content = content.slice(end + 1).trimStart();
      continue;
    }
    break;
  }
  if (!/^<svg(?:\s|>)/i.test(content)) return false;
  return !(
    /<\s*(?:script|foreignObject|iframe|object|embed)\b/i.test(source) ||
    /\son[a-z]+\s*=/i.test(source) ||
    /javascript\s*:/i.test(source) ||
    /<!ENTITY\b/i.test(source)
  );
}

const IMAGE_SIGNATURES: FileSignature[] = [
  {
    kind: "image",
    format: "jpg",
    mime: "image/jpeg",
    inline: true,
    matches: (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  },
  {
    kind: "image",
    format: "png",
    mime: "image/png",
    inline: true,
    matches: (buffer) =>
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer.subarray(1, 4).toString("ascii") === "PNG" &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a,
  },
  {
    kind: "image",
    format: "gif",
    mime: "image/gif",
    inline: true,
    matches: (buffer) => buffer.length >= 6 && ["GIF87a", "GIF89a"].includes(buffer.subarray(0, 6).toString("ascii")),
  },
  {
    kind: "image",
    format: "webp",
    mime: "image/webp",
    inline: true,
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP",
  },
  {
    kind: "image",
    format: "svg",
    mime: "image/svg+xml",
    inline: true,
    matches: (buffer) => isSvgDocument(buffer),
  },
  {
    kind: "image",
    format: "avif",
    mime: "image/avif",
    inline: true,
    matches: (buffer) =>
      buffer.length >= 12 &&
      buffer.subarray(4, 8).toString("ascii") === "ftyp" &&
      ["avif", "avis"].includes(buffer.subarray(8, 12).toString("ascii")),
  },
];

const DOCUMENT_SIGNATURES: FileSignature[] = [
  {
    kind: "document",
    format: "pdf",
    mime: "application/pdf",
    inline: true,
    matches: (buffer) => buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-",
  },
  {
    kind: "document",
    format: "zip",
    mime: "application/zip",
    inline: false,
    matches: (buffer, extension) => {
      const isZip =
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);
      return isZip && ["zip", "docx", "xlsx", "pptx"].includes(extension);
    },
  },
  {
    kind: "document",
    format: "csv",
    mime: "text/csv",
    inline: false,
    matches: (_buffer, extension) => extension === "csv",
  },
  {
    kind: "document",
    format: "txt",
    mime: "text/plain; charset=utf-8",
    inline: false,
    matches: (_buffer, extension) => extension === "txt",
  },
];

const OFFICE_MIME: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
};

const EXTENSION_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  ...OFFICE_MIME,
  csv: "text/csv",
  txt: "text/plain; charset=utf-8",
};

function extensionFromName(name: string): string {
  const match = /\.([a-z0-9]{1,8})$/i.exec(name.trim());
  return match ? match[1].toLowerCase() : "";
}

function storageConfig() {
  const endpoint = (process.env.AWS_ENDPOINT_URL_S3 ?? "").trim().replace(/\/+$/, "");
  const bucket = (process.env.S3_BUCKET ?? "").trim();
  const region = (process.env.AWS_REGION ?? "").trim() || "us-east-1";
  const accessKeyId = (process.env.AWS_ACCESS_KEY_ID ?? "").trim();
  const secretAccessKey = (process.env.AWS_SECRET_ACCESS_KEY ?? "").trim();
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  const publicBaseUrl =
    (process.env.S3_PUBLIC_URL_BASE ?? "").trim().replace(/\/+$/, "") ||
    (process.env.NEXT_PUBLIC_S3_BASE_URL ?? "").trim().replace(/\/+$/, "") ||
    `${endpoint}/${encodeURIComponent(bucket)}`;
  return { endpoint, bucket, region, accessKeyId, secretAccessKey, publicBaseUrl };
}

export function isFileStorageConfigured(): boolean {
  return storageConfig() !== null;
}

export function maxUploadBytes(): number {
  const configured = Number(process.env.S3_MAX_UPLOAD_MB);
  const megabytes =
    Number.isFinite(configured) && configured > 0 ? Math.min(configured, 50) : DEFAULT_MAX_IMAGE_UPLOAD_MB;
  return Math.round(megabytes * 1024 * 1024);
}

export function maxUploadLabel(): string {
  return `${Math.round((maxUploadBytes() / (1024 * 1024)) * 10) / 10} MB`;
}

export function publicFileUrl(key: string): string {
  const config = storageConfig();
  if (!config) return "";
  return `${config.publicBaseUrl}/${key.replace(/^\/+/, "")}`;
}

let cachedClient: { key: string; client: S3Client } | null = null;

function getClient(config: NonNullable<ReturnType<typeof storageConfig>>): S3Client {
  const key = `${config.endpoint}|${config.region}|${config.accessKeyId}`;
  if (!cachedClient || cachedClient.key !== key) {
    cachedClient = {
      key,
      client: new S3Client({
        endpoint: config.endpoint,
        region: config.region,
        forcePathStyle: true,
        credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
      }),
    };
  }
  return cachedClient.client;
}

type DetectedFile = { kind: UploadFileKind; format: string; mime: string; inline: boolean };

function detectFile(buffer: Buffer, originalName: string, imagesOnly: boolean): DetectedFile | null {
  const extension = extensionFromName(originalName);

  for (const signature of IMAGE_SIGNATURES) {
    if (signature.matches(buffer, extension)) {
      return { kind: signature.kind, format: signature.format, mime: signature.mime, inline: signature.inline };
    }
  }
  if (imagesOnly) return null;

  for (const signature of DOCUMENT_SIGNATURES) {
    if (!signature.matches(buffer, extension)) continue;
    if (signature.format === "pdf") {
      return { kind: "document", format: "pdf", mime: "application/pdf", inline: true };
    }
    if (signature.format === "zip") {
      const format = ["docx", "xlsx", "pptx", "zip"].includes(extension) ? extension : "zip";
      return { kind: "document", format, mime: OFFICE_MIME[format] ?? "application/zip", inline: false };
    }
    return { kind: "document", format: signature.format, mime: signature.mime, inline: signature.inline };
  }
  return null;
}

function slugifyFileName(name: string): string {
  const withoutExtension = name.replace(/\\/g, "/").split("/").pop()?.replace(/\.[a-z0-9]{1,8}$/i, "") ?? "";
  const slug = withoutExtension
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return slug;
}

function safeDisplayName(name: string): string {
  return (
    (name ?? "")
      .replace(/[\\/\r\n"]/g, "")
      .trim()
      .slice(0, 140) || "file"
  );
}

function displayFormat(extension: string): string {
  const lower = extension.toLowerCase();
  return lower === "jpeg" ? "JPG" : lower.toUpperCase();
}

function describeKey(key: string, size: number, uploadedAt: Date): StoredFile {
  const cleanKey = key.replace(/^\/+/, "");
  const segments = cleanKey.split("/");
  const rawName = segments[segments.length - 1] || cleanKey;
  const name = rawName.replace(/^[a-f0-9]{20}-/, "") || rawName;
  const folder = segments.length > 1 ? segments[0] : "uploads";
  const extension = extensionFromName(name);
  const format = displayFormat(extension);
  const isImage = ["jpg", "jpeg", "png", "gif", "webp", "avif", "svg"].includes(extension);
  const isDocument = ["pdf", "zip", "docx", "xlsx", "pptx", "csv", "txt"].includes(extension);
  return {
    key: cleanKey,
    url: publicFileUrl(cleanKey),
    name,
    folder,
    kind: isImage ? "image" : isDocument ? "document" : "other",
    format,
    contentType: EXTENSION_MIME[extension] ?? "application/octet-stream",
    size,
    uploadedAt: uploadedAt.toISOString(),
  };
}

export async function uploadFile(
  input: UploadImageInput,
  options: { folder?: UploadFolder | string; imagesOnly?: boolean } = {},
): Promise<UploadedFile> {
  const config = storageConfig();
  if (!config) {
    throw new StorageError(
      "File storage is not configured. Set AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and S3_BUCKET.",
    );
  }

  const buffer = Buffer.isBuffer(input.data) ? input.data : Buffer.from(input.data);
  const maxBytes = maxUploadBytes();
  if (buffer.length === 0) throw new StorageError("The file is empty.");
  if (buffer.length > maxBytes) {
    throw new StorageError(`File is too large. Maximum size is ${maxUploadLabel()}.`);
  }

  const originalName = safeDisplayName(input.name ?? "");
  const imagesOnly = Boolean(options.imagesOnly);
  const detected = detectFile(buffer, originalName, imagesOnly);
  if (!detected) {
    throw new StorageError(
      imagesOnly
        ? `Unsupported image format. Upload a ${IMAGE_FORMAT_HINT} image.`
        : `Unsupported file type. Upload ${FILE_FORMAT_HINT}.`,
    );
  }

  const slug = slugifyFileName(originalName);
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const random = randomBytes(10).toString("hex");
  const folder = normalizeUploadFolder(options.folder);
  const key = `${folder}/${year}/${month}/${random}${slug ? `-${slug}` : ""}.${detected.format}`;
  const headerFileName = originalName.replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "").trim() || "file";

  try {
    await getClient(config).send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: buffer,
        ContentType: detected.mime,
        CacheControl: "public, max-age=31536000, immutable",
        ...(detected.inline ? {} : { ContentDisposition: `attachment; filename="${headerFileName}"` }),
      }),
    );
  } catch (error) {
    console.error("File storage upload failed:", error);
    throw new StorageError("The file could not be uploaded right now. Please try again.");
  }

  return {
    key,
    url: `${config.publicBaseUrl}/${key}`,
    name: originalName,
    contentType: detected.mime,
    size: buffer.length,
    kind: detected.kind,
    format: detected.format,
  };
}

export async function uploadImage(
  input: UploadImageInput,
  options: { folder?: UploadFolder | string } = {},
): Promise<UploadedFile> {
  return uploadFile(input, { ...options, imagesOnly: true });
}

export async function listStoredFiles(): Promise<StoredFile[]> {
  const config = storageConfig();
  if (!config) throw new StorageError("File storage is not configured.");

  const files: StoredFile[] = [];
  let continuationToken: string | undefined;
  try {
    do {
      const response = await getClient(config).send(
        new ListObjectsV2Command({
          Bucket: config.bucket,
          ContinuationToken: continuationToken,
          MaxKeys: 1000,
        }),
      );
      for (const item of response.Contents ?? []) {
        if (!item.Key || item.Key.endsWith("/")) continue;
        files.push(describeKey(item.Key, item.Size ?? 0, item.LastModified ?? new Date(0)));
      }
      continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
      if (files.length >= 5000) break;
    } while (continuationToken);
  } catch (error) {
    console.error("File storage listing failed:", error);
    throw new StorageError("The file library could not be loaded right now. Please try again.");
  }

  return files.sort((left, right) => right.uploadedAt.localeCompare(left.uploadedAt) || left.key.localeCompare(right.key));
}

export async function deleteUploadedFile(key: string): Promise<void> {
  const config = storageConfig();
  if (!config) {
    throw new StorageError("File storage is not configured.");
  }
  const cleanKey = key.trim().replace(/^\/+/, "");
  if (!cleanKey || cleanKey.includes("..") || cleanKey.endsWith("/")) {
    throw new StorageError("A valid storage key is required.");
  }
  try {
    await getClient(config).send(new DeleteObjectCommand({ Bucket: config.bucket, Key: cleanKey }));
  } catch (error) {
    console.error("File storage delete failed:", error);
    throw new StorageError("The file could not be deleted right now. Please try again.");
  }
}
