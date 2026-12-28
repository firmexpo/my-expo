import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  StorageError,
  isFileStorageConfigured,
  maxUploadBytes,
  maxUploadLabel,
  uploadFile,
} from "@/lib/storage";
import {
  isImageOnlyUploadFolder,
  normalizeUploadFolder,
} from "@/lib/upload-rules";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Please sign in to upload files." }, { status: 401 });
  }

  if (!isFileStorageConfigured()) {
    return NextResponse.json(
      { ok: false, error: "File storage is not configured on this server." },
      { status: 503 },
    );
  }

  const maxBytes = maxUploadBytes();
  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes + 64 * 1024) {
    return NextResponse.json(
      { ok: false, error: `File is too large. Maximum size is ${maxUploadLabel()}.` },
      { status: 413 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Upload the file as multipart/form-data with a file field." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!file || typeof file === "string" || typeof (file as Blob).arrayBuffer !== "function") {
    return NextResponse.json({ ok: false, error: "Choose a file to upload." }, { status: 400 });
  }
  const upload = file as File;
  const folder = normalizeUploadFolder(formData.get("folder"));
  const imagesOnly = isImageOnlyUploadFolder(folder);

  try {
    const data = Buffer.from(await upload.arrayBuffer());
    const uploaded = await uploadFile(
      { data, name: upload.name || "file", type: upload.type },
      { folder, imagesOnly },
    );
    return NextResponse.json({ ok: true, file: uploaded });
  } catch (error) {
    if (error instanceof StorageError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    console.error("Upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "The file could not be uploaded right now. Please try again." },
      { status: 500 },
    );
  }
}
