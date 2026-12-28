"use client";

import {
  useEffect,
  useState,
  type DragEvent as ReactDragEvent,
  type ReactNode,
} from "react";
import styles from "./FileManager.module.css";
import { useFilePicker } from "./FilePickerProvider";
import {
  hasDraggedLibraryFile,
  notifyLibraryFilePicked,
  readDraggedLibraryFile,
} from "@/lib/file-drag";
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  IMAGE_FORMAT_HINT,
  type UploadFolder,
} from "@/lib/upload-rules";

type ImageUploaderProps = {
  name: string;
  id?: string;
  defaultValue?: string;
  value?: string;
  label?: ReactNode;
  hint?: string;
  placeholder?: string;
  folder?: UploadFolder;
  aspect?: "square" | "wide";
  maxLength?: number;
  disabled?: boolean;
  onChange?: (url: string) => void;
};

type UploadResponse = {
  ok?: boolean;
  error?: string;
  file?: { url?: string };
};

function isPreviewableUrl(value: string) {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/") || trimmed.startsWith("data:image/");
}

export default function ImageUploader({
  name,
  id,
  defaultValue = "",
  value,
  label,
  hint,
  placeholder = "Paste an image URL (https://… or /path)",
  folder = "uploads",
  aspect = "wide",
  maxLength = 2048,
  disabled = false,
  onChange,
}: ImageUploaderProps) {
  const filePicker = useFilePicker();
  const acceptLocalFiles = !filePicker;
  const [innerUrl, setInnerUrl] = useState(value ?? defaultValue);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [dropActive, setDropActive] = useState(false);

  const url = value !== undefined ? value : innerUrl;
  const inputId = id ?? `${name}-field`;
  const fileInputId = `${inputId}-file`;
  const previewBoxClass =
    aspect === "square" ? styles.previewBoxSquare : "";

  useEffect(() => {
    if (value === undefined) {
      setInnerUrl(defaultValue);
    }
  }, [defaultValue, value]);

  useEffect(() => {
    setPreviewBroken(false);
  }, [url]);

  useEffect(() => {
    if (!dropActive) return;
    const clear = () => setDropActive(false);
    window.addEventListener("dragend", clear);
    window.addEventListener("drop", clear);
    return () => {
      window.removeEventListener("dragend", clear);
      window.removeEventListener("drop", clear);
    };
  }, [dropActive]);

  function updateUrl(next: string) {
    if (value === undefined) setInnerUrl(next);
    setPreviewBroken(false);
    onChange?.(next);
  }

  async function handleFile(file: File) {
    setError(null);
    if (file.size === 0) {
      setError("The file is empty.");
      return;
    }
    if (file.type && !file.type.startsWith("image/")) {
      setError(
        `Only image files can be used here. Supported formats: ${IMAGE_FORMAT_HINT}.`
      );
      return;
    }
    setPending(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const response = await fetch("/api/uploads", { method: "POST", body });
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
        setError(payload?.error || "The image could not be uploaded. Please try again.");
        return;
      }
      updateUrl(uploadedUrl);
    } catch {
      setError(
        "The image could not be uploaded. Check your connection and try again."
      );
    } finally {
      setPending(false);
    }
  }

  function canAcceptDrop(dataTransfer: DataTransfer | null): boolean {
    if (disabled || !dataTransfer) return false;
    if (hasDraggedLibraryFile(dataTransfer)) return true;
    return acceptLocalFiles && Array.from(dataTransfer.types).includes("Files");
  }

  function handleDragOver(event: ReactDragEvent<HTMLDivElement>) {
    if (!canAcceptDrop(event.dataTransfer)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setDropActive(true);
  }

  function handleDragLeave(event: ReactDragEvent<HTMLDivElement>) {
    if (
      !event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      setDropActive(false);
    }
  }

  function handleDrop(event: ReactDragEvent<HTMLDivElement>) {
    if (!canAcceptDrop(event.dataTransfer)) return;
    event.preventDefault();
    setDropActive(false);
    const dragged = readDraggedLibraryFile(event.dataTransfer);
    if (dragged) {
      if (dragged.kind !== "image") {
        setError(
          "Only image files can be used here. Choose an image from the library."
        );
        return;
      }
      setError(null);
      updateUrl(dragged.url);
      notifyLibraryFilePicked();
      return;
    }
    const file = event.dataTransfer?.files?.[0] ?? null;
    if (file && acceptLocalFiles) void handleFile(file);
  }

  const showPreview =
    Boolean(url.trim()) && isPreviewableUrl(url) && !previewBroken;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`${styles.uploader} ${
        dropActive ? styles.uploaderDropActive : ""
      }`}
    >
      {label ? (
        <label className={styles.uploaderLabel} htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <div className={styles.uploaderRow}>
        <div
          className={`${styles.previewBox} ${previewBoxClass} ${
            dropActive ? styles.previewBoxDropActive : ""
          }`}
        >
          {showPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url.trim()}
              alt=""
              className={styles.previewImg}
              onError={() => setPreviewBroken(true)}
            />
          ) : (
            <span className={styles.previewEmpty}>
              {url.trim() && !previewBroken ? "Selected file" : "No image"}
            </span>
          )}
        </div>
        <div className={styles.fieldBody}>
          <input
            id={inputId}
            name={name}
            type="text"
            inputMode="url"
            maxLength={maxLength}
            value={url}
            onChange={(event) => updateUrl(event.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            className={styles.fieldInput}
          />
          <div className={styles.uploaderActions}>
            {filePicker ? (
              <button
                type="button"
                className={styles.actionButton}
                aria-haspopup="dialog"
                disabled={disabled}
                onClick={() =>
                  filePicker.openPicker({
                    imagesOnly: true,
                    uploadFolder: folder,
                    onPick: (file) => {
                      setError(null);
                      updateUrl(file.url);
                    },
                  })
                }
              >
                Choose from library
              </button>
            ) : (
              <>
                <label
                  htmlFor={fileInputId}
                  className={`${styles.actionButton} ${
                    pending || disabled ? styles.actionButtonDisabled : ""
                  }`}
                  aria-disabled={pending || disabled}
                >
                  {pending
                    ? "Uploading…"
                    : url.trim()
                      ? "Replace image"
                      : "Upload image"}
                </label>
                <input
                  id={fileInputId}
                  type="file"
                  accept={IMAGE_ACCEPT_ATTRIBUTE}
                  className={styles.srOnly}
                  disabled={pending || disabled}
                  onChange={(event) => {
                    const input = event.currentTarget;
                    const file = input.files?.[0];
                    input.value = "";
                    if (file) void handleFile(file);
                  }}
                />
              </>
            )}
            {url.trim() && !pending ? (
              <button
                type="button"
                className={`${styles.actionButton} ${styles.ghostButton}`}
                disabled={disabled}
                onClick={() => updateUrl("")}
              >
                Remove
              </button>
            ) : null}
            <span className={styles.srOnly} role="status">
              {pending ? "Uploading image…" : ""}
            </span>
          </div>
          {dropActive ? (
            <p className={styles.dropHint}>Drop the image here to use it.</p>
          ) : error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : (
            <p className={styles.hint}>
              {hint ?? `${IMAGE_FORMAT_HINT} · up to 5 MB · Ctrl+O opens the library`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
