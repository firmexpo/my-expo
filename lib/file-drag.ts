import type { DragEvent as ReactDragEvent } from "react";

export const FILE_DRAG_MIME = "application/x-firmexpo-file";

export const FILE_PICKED_EVENT = "firmexpo:file-picked";

export type DraggedLibraryFile = {
  key: string;
  url: string;
  name: string;
  kind: "image" | "document" | "other";
  format: string;
};

export function startLibraryFileDrag(event: ReactDragEvent<HTMLElement>, file: DraggedLibraryFile): void {
  if (!event.dataTransfer) return;
  event.dataTransfer.effectAllowed = "copy";
  event.dataTransfer.setData(FILE_DRAG_MIME, JSON.stringify(file));
  event.dataTransfer.setData("text/uri-list", file.url);
  event.dataTransfer.setData("text/plain", file.url);
}

export function hasDraggedLibraryFile(dataTransfer: DataTransfer | null): boolean {
  if (!dataTransfer) return false;
  return Array.from(dataTransfer.types).includes(FILE_DRAG_MIME);
}

export function readDraggedLibraryFile(dataTransfer: DataTransfer | null): DraggedLibraryFile | null {
  if (!dataTransfer) return null;
  const raw = dataTransfer.getData(FILE_DRAG_MIME);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<DraggedLibraryFile>;
    if (typeof parsed.url !== "string" || !parsed.url) return null;
    const kind = parsed.kind === "image" || parsed.kind === "document" ? parsed.kind : "other";
    return {
      key: typeof parsed.key === "string" ? parsed.key : "",
      url: parsed.url,
      name: typeof parsed.name === "string" ? parsed.name : "file",
      kind,
      format: typeof parsed.format === "string" ? parsed.format : "",
    };
  } catch {
    return null;
  }
}

export function notifyLibraryFilePicked(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FILE_PICKED_EVENT));
}
