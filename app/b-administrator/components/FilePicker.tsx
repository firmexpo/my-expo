"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
} from "react";
import styles from "./FileManager.module.css";
import { copyTextToClipboard } from "@/lib/clipboard";
import { hasDraggedLibraryFile, startLibraryFileDrag } from "@/lib/file-drag";
import { formatBytes, formatDate } from "@/lib/format";
import type { StoredFile } from "@/lib/storage";
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  IMAGE_FORMAT_HINT,
  UPLOAD_ACCEPT_ATTRIBUTE,
  type UploadFolder,
} from "@/lib/upload-rules";

type UploadResponse = {
  ok?: boolean;
  error?: string;
  file?: { url?: string };
};

type UploadItem = {
  id: string;
  name: string;
  status: "uploading" | "done" | "error";
  error?: string;
};

function canAcceptLocalDrop(dataTransfer: DataTransfer | null): boolean {
  if (!dataTransfer) return false;
  if (hasDraggedLibraryFile(dataTransfer)) return false;
  return Array.from(dataTransfer.types).includes("Files");
}

export type FilePickerProps = {
  open: boolean;
  onClose: () => void;
  onPick?: (file: StoredFile) => void;
  imagesOnly?: boolean;
  title?: string;
  uploadFolder?: UploadFolder;
};

export default function FilePicker({
  open,
  onClose,
  onPick,
  imagesOnly = false,
  title,
  uploadFolder = "uploads",
}: FilePickerProps) {
  const selecting = Boolean(onPick);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [draggingCard, setDraggingCard] = useState(false);
  const [uploadOver, setUploadOver] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uploadId = useRef(0);

  const uploading = uploads.some((item) => item.status === "uploading");

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/files", { cache: "no-store" });
      let payload: {
        ok?: boolean;
        error?: string;
        files?: StoredFile[];
      } | null = null;
      try {
        payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
          files?: StoredFile[];
        };
      } catch {
        payload = null;
      }
      if (!response.ok || !payload?.ok || !Array.isArray(payload.files)) {
        throw new Error(
          payload?.error ||
            "The file library could not be loaded. Please try again."
        );
      }
      setFiles(payload.files);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "The file library could not be loaded. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    previousFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setQuery("");
    setCopiedKey(null);
    setCopyError(null);
    setDraggingCard(false);
    setUploadOver(false);
    setUploads([]);
    setUploadError(null);
    void loadFiles();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      const target = previousFocus.current;
      if (target && document.contains(target)) {
        target.focus({ preventScroll: true });
      }
    };
  }, [open, loadFiles]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, onClose]);

  useEffect(() => {
    if (!draggingCard) return;
    const preventDrop = (event: DragEvent) => {
      const dataTransfer = event.dataTransfer;
      if (!dataTransfer) return;
      const isLibraryDrag =
        Array.from(dataTransfer.types).includes("application/x-firmexpo-file") ||
        hasDraggedLibraryFile(dataTransfer);
      if (!isLibraryDrag) return;
      event.preventDefault();
      if (event.type === "dragover") dataTransfer.dropEffect = "copy";
    };
    window.addEventListener("dragover", preventDrop);
    window.addEventListener("drop", preventDrop);
    return () => {
      window.removeEventListener("dragover", preventDrop);
      window.removeEventListener("drop", preventDrop);
    };
  }, [draggingCard]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  async function handleUpload(selected: File[]) {
    if (selected.length === 0 || uploading) return;
    setUploadError(null);
    if (imagesOnly) {
      const nonImage = selected.find(
        (file) => file.type && !file.type.startsWith("image/")
      );
      if (nonImage) {
        setUploadError(
          `Only image files can be uploaded here. Supported formats: ${IMAGE_FORMAT_HINT}.`
        );
        return;
      }
    }
    const items = selected.map((file) => {
      uploadId.current += 1;
      return {
        id: `picker-upload-${uploadId.current}`,
        file,
        name: file.name || "file",
      };
    });
    setUploads(
      items.map((item) => ({
        id: item.id,
        name: item.name,
        status: "uploading" as const,
      }))
    );
    let succeeded = 0;
    let lastError = "";
    for (const item of items) {
      try {
        const body = new FormData();
        body.append("file", item.file);
        body.append("folder", uploadFolder);
        const response = await fetch("/api/uploads", {
          method: "POST",
          body,
        });
        let payload: UploadResponse | null = null;
        try {
          payload = (await response.json()) as UploadResponse;
        } catch {
          payload = null;
        }
        const uploadedUrl = payload?.file?.url;
        if (
          !response.ok ||
          !payload?.ok ||
          typeof uploadedUrl !== "string" ||
          !uploadedUrl
        ) {
          throw new Error(payload?.error || "Upload failed. Please try again.");
        }
        succeeded += 1;
        setUploads((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? { ...entry, status: "done" as const }
              : entry
          )
        );
      } catch (error) {
        lastError =
          error instanceof Error
            ? error.message
            : "Upload failed. Please try again.";
        setUploads((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? { ...entry, status: "error" as const, error: lastError }
              : entry
          )
        );
      }
    }
    if (succeeded > 0) await loadFiles();
    if (lastError) {
      setUploadError(
        succeeded > 0
          ? `${succeeded} of ${items.length} files uploaded — ${lastError}`
          : lastError
      );
    }
  }

  function handleCardDragStart(
    event: ReactDragEvent<HTMLDivElement>,
    file: StoredFile
  ) {
    startLibraryFileDrag(event, {
      key: file.key,
      url: file.url,
      name: file.name,
      kind: file.kind,
      format: file.format,
    });
    setDraggingCard(true);
  }

  async function handleCopy(file: StoredFile) {
    setCopyError(null);
    const copied = await copyTextToClipboard(file.url);
    if (!copied) {
      setCopyError(
        `Could not copy automatically — copy this URL manually: ${file.url}`
      );
      return;
    }
    setCopiedKey(file.key);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => {
      setCopiedKey((current) => (current === file.key ? null : current));
    }, 1800);
  }

  function handleSelect(file: StoredFile) {
    if (!onPick) return;
    if (imagesOnly && file.kind !== "image") return;
    onPick(file);
  }

  if (!open) return null;

  const needle = query.trim().toLowerCase();
  const available = imagesOnly
    ? files.filter((file) => file.kind === "image")
    : files;
  const filtered = needle
    ? available.filter(
        (file) =>
          file.name.toLowerCase().includes(needle) ||
          file.key.toLowerCase().includes(needle)
      )
    : available;
  const dialogTitle =
    title ??
    (selecting
      ? imagesOnly
        ? "Choose an image"
        : "Choose a file"
      : "File library");

  return (
    <>
      <div
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !draggingCard) onClose();
        }}
        className={`${styles.overlay} ${
          draggingCard ? styles.overlayDragging : ""
        }`}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dialogTitle}
          className={`${styles.dialog} ${
            draggingCard ? styles.dialogDragging : ""
          }`}
        >
          <div className={styles.dialogHeader}>
            <div className={styles.dialogHeaderCopy}>
              <h2 className={styles.dialogTitle}>{dialogTitle}</h2>
              <p className={styles.dialogSub}>
                {selecting
                  ? `Click ${
                      imagesOnly ? "an image" : "a file"
                    } to use it in this field, or upload a new one on the right.`
                  : "Drag a file onto an image field to use it, or click a file to copy its URL."}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={styles.closeButton}
              aria-label={`Close ${dialogTitle.toLowerCase()}`}
            >
              Close (Esc)
            </button>
          </div>

          <div className={styles.dialogBody}>
            <div className={styles.mainPane}>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search files…"
                aria-label="Search files"
                className={styles.searchInput}
              />
              {copyError ? (
                <p className={styles.copyError} role="alert">
                  {copyError}
                </p>
              ) : null}
              <div className={styles.listScroll}>
                {loading ? (
                  <div className={styles.stateBox}>Loading files…</div>
                ) : loadError ? (
                  <div className={`${styles.stateBox} ${styles.stateError}`}>
                    <span role="alert">{loadError}</span>
                    <button
                      type="button"
                      onClick={() => void loadFiles()}
                      className={styles.retryButton}
                    >
                      Try again
                    </button>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className={styles.stateBox}>
                    {available.length === 0 && !needle
                      ? imagesOnly
                        ? "No images yet — upload one in the upload box on the right."
                        : "No files yet — drag files into the upload box on the right to add them."
                      : needle
                        ? `No files match “${query.trim()}”.`
                        : "No files yet — drag files into the upload box on the right to add them."}
                  </div>
                ) : (
                  <ul className={styles.grid}>
                    {filtered.map((file) => {
                      const copied = copiedKey === file.key;
                      return (
                        <li key={file.key}>
                          <div
                            draggable
                            role="button"
                            tabIndex={0}
                            onDragStart={(event) =>
                              handleCardDragStart(event, file)
                            }
                            onDragEnd={() => setDraggingCard(false)}
                            onClick={() =>
                              selecting
                                ? handleSelect(file)
                                : void handleCopy(file)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                if (selecting) handleSelect(file);
                                else void handleCopy(file);
                              }
                            }}
                            title={
                              selecting
                                ? `${file.name} · ${formatBytes(
                                    file.size
                                  )} · ${formatDate(
                                    file.uploadedAt
                                  )} — click to use ${
                                    imagesOnly ? "this image" : "this file"
                                  }`
                                : `${file.name} · ${formatBytes(
                                    file.size
                                  )} · ${formatDate(
                                    file.uploadedAt
                                  )} — drag onto a field, or click to copy URL`
                            }
                            className={styles.card}
                          >
                            <div className={styles.cardMedia}>
                              {file.kind === "image" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={file.url}
                                  alt=""
                                  loading="lazy"
                                  draggable={false}
                                  className={styles.cardMediaImg}
                                />
                              ) : (
                                <span className={styles.cardFormat}>
                                  {file.format || "FILE"}
                                </span>
                              )}
                              {selecting ? (
                                <span className={styles.cardOverlay}>
                                  Use {imagesOnly ? "this image" : "this file"}
                                </span>
                              ) : copied ? (
                                <span className={styles.cardCopied}>
                                  Copied!
                                </span>
                              ) : null}
                            </div>
                            <div className={styles.cardBody}>
                              <p className={styles.cardName}>{file.name}</p>
                              <p className={styles.cardMeta}>
                                {formatBytes(file.size)} ·{" "}
                                {formatDate(file.uploadedAt)}
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div className={styles.uploadPane}>
              <p className={styles.uploadPaneTitle}>Upload</p>
              <label
                htmlFor="picker-upload-input"
                onDragOver={(event) => {
                  if (!canAcceptLocalDrop(event.dataTransfer)) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "copy";
                  setUploadOver(true);
                }}
                onDragLeave={(event) => {
                  if (
                    !event.currentTarget.contains(
                      event.relatedTarget as Node | null
                    )
                  ) {
                    setUploadOver(false);
                  }
                }}
                onDrop={(event) => {
                  if (!canAcceptLocalDrop(event.dataTransfer)) return;
                  event.preventDefault();
                  event.stopPropagation();
                  setUploadOver(false);
                  const dropped = event.dataTransfer?.files
                    ? Array.from(event.dataTransfer.files)
                    : [];
                  if (dropped.length > 0) void handleUpload(dropped);
                }}
                className={`${styles.uploadBox} ${
                  uploadOver ? styles.uploadBoxActive : ""
                } ${uploading ? styles.uploadBoxDisabled : ""}`}
              >
                <span className={styles.uploadBoxTitle}>Drag &amp; upload</span>
                <span className={styles.uploadBoxText}>
                  {uploading
                    ? "Uploading…"
                    : "Drop files here or click to browse"}
                </span>
                <span className={styles.uploadBoxHint}>
                  {imagesOnly ? (
                    <>
                      Images: JPG, PNG, WebP, GIF, AVIF, SVG
                      <br />
                    </>
                  ) : (
                    <>
                      Images: JPG, PNG, WebP, GIF, AVIF, SVG
                      <br />
                      Docs: PDF, ZIP, DOCX, XLSX, PPTX, CSV, TXT
                      <br />
                    </>
                  )}
                  Up to 5 MB each
                </span>
              </label>
              <input
                id="picker-upload-input"
                type="file"
                multiple
                accept={
                  imagesOnly ? IMAGE_ACCEPT_ATTRIBUTE : UPLOAD_ACCEPT_ATTRIBUTE
                }
                className={styles.srOnly}
                disabled={uploading}
                onChange={(event) => {
                  const input = event.currentTarget;
                  const selected = input.files
                    ? Array.from(input.files)
                    : [];
                  input.value = "";
                  if (selected.length > 0) void handleUpload(selected);
                }}
              />
              {uploads.length > 0 ? (
                <ul className={styles.uploadList}>
                  {uploads.map((item) => (
                    <li key={item.id} className={styles.uploadRow}>
                      <span className={styles.uploadName}>{item.name}</span>
                      <span
                        className={`${styles.uploadStatus} ${
                          item.status === "error"
                            ? styles.uploadStatusError
                            : item.status === "done"
                              ? styles.uploadStatusDone
                              : ""
                        }`}
                      >
                        {item.status === "uploading"
                          ? "Uploading…"
                          : item.status === "done"
                            ? "Uploaded"
                            : item.error || "Failed"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {uploadError ? (
                <p className={styles.uploadError} role="alert">
                  {uploadError}
                </p>
              ) : null}
            </div>
          </div>

          <div className={styles.pickerFooter}>
            <span>
              {selecting
                ? `Click ${
                    imagesOnly ? "an image" : "a file"
                  } to use it · Drag onto a field to use it`
                : "Click a file to copy its URL · Drag a file onto an image field to use it"}
            </span>
            <span>
              {available.length} {imagesOnly ? "image" : "file"}
              {available.length === 1 ? "" : "s"} · Ctrl+O opens · Esc closes
            </span>
          </div>
        </div>
      </div>
      {draggingCard ? (
        <div className={styles.dragToast}>
          Drop the file on a field to use it · release elsewhere to cancel
        </div>
      ) : null}
    </>
  );
}
