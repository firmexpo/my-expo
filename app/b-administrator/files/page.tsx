import type { Metadata } from "next";
import adminStyles from "../admin.module.css";
import FileLibrary from "../components/FileLibrary";
import {
  StorageError,
  isFileStorageConfigured,
  listStoredFiles,
  type StoredFile,
} from "@/lib/storage";

export const metadata: Metadata = {
  title: "File library",
  description:
    "Upload and manage images and documents for summit thumbnails, dealer logos, cover banners and other FirmExpo content.",
};

export const dynamic = "force-dynamic";

export default async function AdminFilesPage() {
  const configured = isFileStorageConfigured();
  let files: StoredFile[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      files = await listStoredFiles();
    } catch (error) {
      loadError =
        error instanceof StorageError
          ? error.message
          : "The file library could not be loaded right now. Please try again.";
    }
  }

  return (
    <div className={adminStyles.page}>
      <header className={adminStyles.pageHeader}>
        <div className={adminStyles.headerCopy}>
          <p className={adminStyles.eyebrow}>Workspace library</p>
          <h1 className={adminStyles.pageTitle}>File library</h1>
          <p className={adminStyles.pageLead}>
            Upload images and documents once, then copy the public URL wherever
            you need it — summit thumbnails, dealer logos, cover banners, emails
            or external pages.
          </p>
        </div>
      </header>

      {!configured ? (
        <div className={adminStyles.workspaceError} role="alert">
          <p>
            File storage is not configured. Set AWS_ENDPOINT_URL_S3,
            AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and S3_BUCKET in the
            environment to enable uploads.
          </p>
        </div>
      ) : (
        <FileLibrary initialFiles={files} initialError={loadError} />
      )}
    </div>
  );
}
