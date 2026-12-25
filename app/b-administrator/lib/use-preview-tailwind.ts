"use client";

import { useEffect, useRef, useState } from "react";
import { tailwindPreviewKey } from "./page-preview";

export function usePreviewTailwindCss(html: string): string {
  const [css, setCss] = useState("");
  const loadedKeyRef = useRef("");
  const failedKeyRef = useRef("");

  useEffect(() => {
    const key = tailwindPreviewKey(html);
    if (!key) {
      loadedKeyRef.current = "";
      failedKeyRef.current = "";
      setCss("");
      return;
    }

    if (key === loadedKeyRef.current || key === failedKeyRef.current) return;

    setCss("");
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/b-administrator/preview/tailwind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ html }),
        });
        const payload = (await response.json()) as {
          ok?: boolean;
          data?: { css?: string };
        };
        if (!response.ok || !payload.ok || typeof payload.data?.css !== "string") {
          throw new Error("Tailwind preview compilation failed.");
        }
        if (cancelled) return;
        loadedKeyRef.current = key;
        failedKeyRef.current = "";
        setCss(payload.data.css);
      } catch {
        if (!cancelled) failedKeyRef.current = key;
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [html]);

  return css;
}
