import { NextResponse } from "next/server";
import { getAdminSession } from "@/app/lib/auth";
import {
  StorageError,
  deleteUploadedFile,
  isFileStorageConfigured,
  listStoredFiles,
} from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    return {
      user: null,
      response: NextResponse.json({ ok: false, error: "Please sign in to continue." }, { status: 401, headers: NO_STORE }),
    };
  }
  const user = session.user;
  if (user.role !== "ADMIN") {
    return {
      user: null,
      response: NextResponse.json(
        { ok: false, error: "Only administrators can manage the file library." },
        { status: 403, headers: NO_STORE },
      ),
    };
  }
  return { user, response: null };
}

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isFileStorageConfigured()) {
    return NextResponse.json(
      { ok: false, error: "File storage is not configured on this server." },
      { status: 503, headers: NO_STORE },
    );
  }

  try {
    const files = await listStoredFiles();
    return NextResponse.json({ ok: true, files }, { headers: NO_STORE });
  } catch (error) {
    const message =
      error instanceof StorageError ? error.message : "The file library could not be loaded right now. Please try again.";
    return NextResponse.json({ ok: false, error: message }, { status: 502, headers: NO_STORE });
  }
}

export async function DELETE(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isFileStorageConfigured()) {
    return NextResponse.json(
      { ok: false, error: "File storage is not configured on this server." },
      { status: 503, headers: NO_STORE },
    );
  }

  let key = new URL(request.url).searchParams.get("key") ?? "";
  if (!key) {
    try {
      const body = (await request.json()) as { key?: unknown };
      if (typeof body?.key === "string") key = body.key;
    } catch {
      key = "";
    }
  }
  key = key.trim();
  if (!key) {
    return NextResponse.json({ ok: false, error: "A file key is required." }, { status: 400, headers: NO_STORE });
  }

  try {
    await deleteUploadedFile(key);
    return NextResponse.json({ ok: true, deleted: key }, { headers: NO_STORE });
  } catch (error) {
    const message =
      error instanceof StorageError ? error.message : "The file could not be deleted right now. Please try again.";
    return NextResponse.json({ ok: false, error: message }, { status: 400, headers: NO_STORE });
  }
}
