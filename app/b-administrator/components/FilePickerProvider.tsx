"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import FilePicker from "./FilePicker";
import { FILE_PICKED_EVENT } from "@/lib/file-drag";
import type { StoredFile } from "@/lib/storage";
import type { UploadFolder } from "@/lib/upload-rules";

export type FilePickerRequest = {
  onPick: (file: StoredFile) => void;
  imagesOnly?: boolean;
  title?: string;
  uploadFolder?: UploadFolder;
};

type FilePickerContextValue = {
  openPicker: (request: FilePickerRequest) => void;
};

const FilePickerContext = createContext<FilePickerContextValue | null>(null);

export function useFilePicker(): FilePickerContextValue | null {
  return useContext(FilePickerContext);
}

export default function FilePickerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<FilePickerRequest | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setRequest(null);
  }, []);

  const openPicker = useCallback((next: FilePickerRequest) => {
    setRequest(next);
    setOpen(true);
  }, []);

  const handlePick = useCallback(
    (file: StoredFile) => {
      const current = request;
      setOpen(false);
      setRequest(null);
      current?.onPick(file);
    },
    [request]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
        return;
      if (event.key.toLowerCase() !== "o") return;
      event.preventDefault();
      setRequest(null);
      setOpen(true);
    };
    const handlePicked = () => {
      setOpen(false);
      setRequest(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener(FILE_PICKED_EVENT, handlePicked);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener(FILE_PICKED_EVENT, handlePicked);
    };
  }, []);

  const contextValue = useMemo(() => ({ openPicker }), [openPicker]);

  return (
    <FilePickerContext.Provider value={contextValue}>
      {children}
      <FilePicker
        open={open}
        onClose={close}
        onPick={request ? handlePick : undefined}
        imagesOnly={request?.imagesOnly}
        title={request?.title}
        uploadFolder={request?.uploadFolder}
      />
    </FilePickerContext.Provider>
  );
}
