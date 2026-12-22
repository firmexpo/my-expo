"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import styles from "./builder.module.css";
import { CodeIcon } from "../components/AdminIcons";

const MIN_FRAME_HEIGHT = 520;
const MAX_FRAME_HEIGHT = 2600;

export type LiveEditKind = "text" | "link" | "image";

export type LiveElementSelection = {
  kind: LiveEditKind;
  tag: string;
  href?: string;
  src?: string;
  alt?: string;
};

export type LiveElementPatch = {
  href?: string;
  src?: string;
  alt?: string;
};

export type HtmlPagePreviewHandle = {
  flushEdits: () => string;
  updateSelected: (patch: LiveElementPatch) => void;
  clearSelection: () => void;
};

type HtmlPagePreviewProps = {
  html: string;
  title?: string;
  liveEdit?: boolean;
  onHtmlChange?: (html: string) => void;
  onSelectionChange?: (selection: LiveElementSelection | null) => void;
};

type EditableRecord = {
  element: Element;
  contentEditable: string | null;
  spellcheck: string | null;
};

type SelectedElement = {
  element: Element;
  kind: LiveEditKind;
};

const IGNORED_EDIT_TAGS = new Set([
  "AUDIO",
  "BASE",
  "BR",
  "CANVAS",
  "COL",
  "EMBED",
  "HR",
  "IFRAME",
  "IMG",
  "INPUT",
  "LINK",
  "MAP",
  "META",
  "NOSCRIPT",
  "OBJECT",
  "OPTION",
  "PICTURE",
  "SCRIPT",
  "SELECT",
  "SOURCE",
  "STYLE",
  "SVG",
  "TEMPLATE",
  "TEXTAREA",
  "TITLE",
  "TRACK",
  "VIDEO",
]);

const BLOCK_ELEMENT_SELECTOR = [
  "address",
  "article",
  "aside",
  "blockquote",
  "details",
  "dialog",
  "dd",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
].join(",");

const LIVE_EDIT_STYLE = `
[data-pb-live-text="true"] {
  cursor: text;
  border-radius: 2px;
  transition: outline-color 120ms ease, background-color 120ms ease;
}
[data-pb-live-text="true"]:hover {
  outline: 1px dashed rgba(236, 116, 10, 0.8);
  outline-offset: 3px;
}
[data-pb-live-text="true"]:focus {
  outline: 2px solid #ec740a;
  outline-offset: 3px;
  background-color: rgba(236, 116, 10, 0.08);
}
img {
  cursor: pointer;
}
img:hover,
a:hover {
  outline: 1px dashed rgba(236, 116, 10, 0.72);
  outline-offset: 3px;
}
[data-pb-live-selected="true"] {
  outline: 2px solid #ec740a !important;
  outline-offset: 3px !important;
}
* {
  -webkit-user-drag: none;
}
`;

function asElement(target: EventTarget | null): Element | null {
  if (!target || typeof target !== "object") return null;
  const node = target as Node;
  return node.nodeType === 1 ? (node as Element) : null;
}

function isFullDocument(value: string): boolean {
  return /^\s*<!doctype/i.test(value) || /<html[\s>]/i.test(value);
}

function findEditableCandidates(doc: Document): Element[] {
  const body = doc.body;
  if (!body) return [];

  const chosen = new Set<Element>();
  const candidates: Element[] = [];

  for (const element of Array.from(body.querySelectorAll("*"))) {
    if (IGNORED_EDIT_TAGS.has(element.tagName.toUpperCase())) continue;
    if (!(element.textContent ?? "").trim()) continue;
    if (element.querySelector(BLOCK_ELEMENT_SELECTOR)) continue;

    let ancestor = element.parentElement;
    let insideChosen = false;
    while (ancestor && ancestor !== body) {
      if (chosen.has(ancestor)) {
        insideChosen = true;
        break;
      }
      ancestor = ancestor.parentElement;
    }
    if (insideChosen) continue;

    chosen.add(element);
    candidates.push(element);
  }

  return candidates;
}

function selectionFor(
  element: Element,
  kind: LiveEditKind
): LiveElementSelection {
  const tag = element.tagName.toLowerCase();
  if (kind === "link") {
    return {
      kind,
      tag,
      href: element.getAttribute("href") ?? "",
    };
  }
  if (kind === "image") {
    return {
      kind,
      tag,
      src: element.getAttribute("src") ?? "",
      alt: element.getAttribute("alt") ?? "",
    };
  }
  return { kind, tag };
}

function resolveTarget(doc: Document, start: Element): SelectedElement | null {
  if (
    start === doc.body ||
    start === doc.documentElement ||
    start === doc.head
  ) {
    return null;
  }

  const image = start.closest("img");
  if (image) return { element: image, kind: "image" };

  const link = start.closest("a");
  if (link) return { element: link, kind: "link" };

  const editable = start.closest("[data-pb-live-text]");
  if (editable) return { element: editable, kind: "text" };

  return null;
}

const HtmlPagePreview = forwardRef<
  HtmlPagePreviewHandle,
  HtmlPagePreviewProps
>(function HtmlPagePreview(
  {
    html,
    title = "HTML page preview",
    liveEdit = false,
    onHtmlChange,
    onSelectionChange,
  },
  ref
) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const recordsRef = useRef<Map<string, EditableRecord>>(new Map());
  const selectedRef = useRef<SelectedElement | null>(null);
  const editingRef = useRef(false);
  const changedRef = useRef(false);
  const counterRef = useRef(0);
  const lastEmittedRef = useRef<string | null>(null);
  const fullDocumentRef = useRef(isFullDocument(html));
  const cleanupListenersRef = useRef<(() => void) | null>(null);
  const growFrameRef = useRef<number | null>(null);
  const callbacksRef = useRef({ onHtmlChange, onSelectionChange });
  const liveEditRef = useRef(liveEdit);

  const [docHtml, setDocHtml] = useState(html);
  const [frameHeight, setFrameHeight] = useState(720);
  const trimmed = html.trim();
  const hasHtml = Boolean(trimmed);

  useEffect(() => {
    callbacksRef.current = { onHtmlChange, onSelectionChange };
  }, [onHtmlChange, onSelectionChange]);

  const fitFrame = useCallback(() => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc) return;

    const previousHeight = frame.style.height;
    frame.style.height = "0px";
    const contentHeight = Math.max(
      doc.documentElement?.scrollHeight ?? 0,
      doc.body?.scrollHeight ?? 0
    );
    frame.style.height = previousHeight;

    if (contentHeight > 0) {
      setFrameHeight(
        Math.min(MAX_FRAME_HEIGHT, Math.max(MIN_FRAME_HEIGHT, contentHeight))
      );
    }
  }, []);

  const growFrame = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    const contentHeight = Math.max(
      doc.documentElement?.scrollHeight ?? 0,
      doc.body?.scrollHeight ?? 0
    );
    if (contentHeight > 0) {
      setFrameHeight((previous) =>
        Math.min(MAX_FRAME_HEIGHT, Math.max(previous, contentHeight))
      );
    }
  }, []);

  const selectElement = useCallback(
    (selection: SelectedElement | null) => {
      const doc = frameRef.current?.contentDocument;
      doc
        ?.querySelectorAll("[data-pb-live-selected]")
        .forEach((node) => node.removeAttribute("data-pb-live-selected"));

      if (!selection) {
        selectedRef.current = null;
        callbacksRef.current.onSelectionChange?.(null);
        return;
      }

      selection.element.setAttribute("data-pb-live-selected", "true");
      selectedRef.current = selection;
      callbacksRef.current.onSelectionChange?.(
        selectionFor(selection.element, selection.kind)
      );
    },
    []
  );

  const serializeDocument = useCallback((doc: Document): string => {
    const clone = doc.documentElement.cloneNode(true) as Element;

    clone.querySelectorAll("[data-pb-live-id]").forEach((node) => {
      const element = node as Element;
      const id = element.getAttribute("data-pb-live-id") ?? "";
      const record = recordsRef.current.get(id);

      if (record && record.contentEditable !== null) {
        element.setAttribute("contenteditable", record.contentEditable);
      } else {
        element.removeAttribute("contenteditable");
      }

      if (record && record.spellcheck !== null) {
        element.setAttribute("spellcheck", record.spellcheck);
      } else {
        element.removeAttribute("spellcheck");
      }

      element.removeAttribute("data-pb-live-id");
      element.removeAttribute("data-pb-live-text");
    });

    clone
      .querySelectorAll("[data-pb-live-selected]")
      .forEach((node) => node.removeAttribute("data-pb-live-selected"));
    clone
      .querySelectorAll("[data-pb-live-style]")
      .forEach((node) => node.remove());

    if (!fullDocumentRef.current) {
      const body = clone.querySelector("body");
      if (body) return body.innerHTML;
    }

    const doctype = doc.doctype
      ? `<!DOCTYPE ${doc.doctype.name}>`
      : "<!doctype html>";
    return `${doctype}\n${clone.outerHTML}`;
  }, []);

  const emitCurrentHtml = useCallback((): string | undefined => {
    const doc = frameRef.current?.contentDocument;
    if (!doc || !editingRef.current) return undefined;

    changedRef.current = true;
    const next = serializeDocument(doc);
    lastEmittedRef.current = next;
    callbacksRef.current.onHtmlChange?.(next);
    return next;
  }, [serializeDocument]);

  const teardownLiveEditing = useCallback(
    (doc?: Document | null) => {
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;

      if (growFrameRef.current !== null) {
        window.cancelAnimationFrame(growFrameRef.current);
        growFrameRef.current = null;
      }

      const activeDoc = doc ?? frameRef.current?.contentDocument ?? null;
      activeDoc
        ?.querySelectorAll("[data-pb-live-style]")
        .forEach((node) => node.remove());
      activeDoc
        ?.querySelectorAll("[data-pb-live-selected]")
        .forEach((node) => node.removeAttribute("data-pb-live-selected"));

      recordsRef.current.forEach((record) => {
        const element = record.element;
        if (record.contentEditable === null) {
          element.removeAttribute("contenteditable");
        } else {
          element.setAttribute("contenteditable", record.contentEditable);
        }
        if (record.spellcheck === null) {
          element.removeAttribute("spellcheck");
        } else {
          element.setAttribute("spellcheck", record.spellcheck);
        }
        element.removeAttribute("data-pb-live-text");
        element.removeAttribute("data-pb-live-id");
      });

      recordsRef.current.clear();
      editingRef.current = false;
      selectedRef.current = null;
      callbacksRef.current.onSelectionChange?.(null);
    },
    []
  );

  const startLiveEditing = useCallback(
    (doc: Document) => {
      teardownLiveEditing(doc);

      const body = doc.body;
      if (!body) return;

      editingRef.current = true;
      changedRef.current = false;
      counterRef.current = 0;

      const style = doc.createElement("style");
      style.setAttribute("data-pb-live-style", "");
      style.textContent = LIVE_EDIT_STYLE;
      (doc.head ?? doc.documentElement).appendChild(style);

      for (const element of findEditableCandidates(doc)) {
        const id = `pb-live-${++counterRef.current}`;
        recordsRef.current.set(id, {
          element,
          contentEditable: element.getAttribute("contenteditable"),
          spellcheck: element.getAttribute("spellcheck"),
        });
        element.setAttribute("data-pb-live-id", id);
        element.setAttribute("data-pb-live-text", "true");
        element.setAttribute("contenteditable", "plaintext-only");
        element.setAttribute("spellcheck", "false");
      }

      const onInput = () => {
        emitCurrentHtml();
        if (growFrameRef.current === null) {
          growFrameRef.current = window.requestAnimationFrame(() => {
            growFrameRef.current = null;
            growFrame();
          });
        }
      };

      const onClick = (event: Event) => {
        const mouseEvent = event as MouseEvent;
        const element = asElement(mouseEvent.target);
        if (!element) return;

        const interactive = element.closest(
          "a, button, input[type='submit'], input[type='button'], input[type='image']"
        );
        if (interactive) mouseEvent.preventDefault();
        selectElement(resolveTarget(doc, element));
      };

      const onFocusIn = (event: Event) => {
        const element = asElement(event.target);
        if (!element) return;
        selectElement(resolveTarget(doc, element));
      };

      const onKeyDown = (event: Event) => {
        const keyboardEvent = event as KeyboardEvent;
        if (keyboardEvent.key !== "Escape") return;
        keyboardEvent.preventDefault();
        const active = doc.activeElement as HTMLElement | null;
        active?.blur?.();
        selectElement(null);
      };

      const onPaste = (event: Event) => {
        const clipboardEvent = event as ClipboardEvent;
        clipboardEvent.preventDefault();
        const text = clipboardEvent.clipboardData?.getData("text/plain") ?? "";
        if (!text) return;
        try {
          doc.execCommand("insertText", false, text);
        } catch {
          // Keep the caret in place if the browser refuses the edit command.
        }
      };

      const onPrevent = (event: Event) => {
        event.preventDefault();
      };

      const onResourceLoad = () => {
        growFrame();
      };

      doc.addEventListener("input", onInput, true);
      doc.addEventListener("click", onClick, true);
      doc.addEventListener("focusin", onFocusIn, true);
      doc.addEventListener("keydown", onKeyDown, true);
      doc.addEventListener("paste", onPaste, true);
      doc.addEventListener("dragstart", onPrevent, true);
      doc.addEventListener("drop", onPrevent, true);
      doc.addEventListener("submit", onPrevent, true);
      doc.addEventListener("load", onResourceLoad, true);

      cleanupListenersRef.current = () => {
        doc.removeEventListener("input", onInput, true);
        doc.removeEventListener("click", onClick, true);
        doc.removeEventListener("focusin", onFocusIn, true);
        doc.removeEventListener("keydown", onKeyDown, true);
        doc.removeEventListener("paste", onPaste, true);
        doc.removeEventListener("dragstart", onPrevent, true);
        doc.removeEventListener("drop", onPrevent, true);
        doc.removeEventListener("submit", onPrevent, true);
        doc.removeEventListener("load", onResourceLoad, true);
      };
    },
    [emitCurrentHtml, growFrame, selectElement, teardownLiveEditing]
  );

  const updateSelected = useCallback(
    (patch: LiveElementPatch) => {
      const selected = selectedRef.current;
      if (!selected) return;

      const { element, kind } = selected;
      if (kind === "link" && patch.href !== undefined) {
        if (patch.href) element.setAttribute("href", patch.href);
        else element.removeAttribute("href");
      }

      if (kind === "image") {
        if (patch.src !== undefined) {
          if (patch.src) element.setAttribute("src", patch.src);
          else element.removeAttribute("src");
        }
        if (patch.alt !== undefined) {
          if (patch.alt) element.setAttribute("alt", patch.alt);
          else element.removeAttribute("alt");
        }
      }

      callbacksRef.current.onSelectionChange?.(
        selectionFor(element, kind)
      );
      emitCurrentHtml();
      if (growFrameRef.current === null) {
        growFrameRef.current = window.requestAnimationFrame(() => {
          growFrameRef.current = null;
          growFrame();
        });
      }
    },
    [emitCurrentHtml, growFrame]
  );

  useImperativeHandle(
    ref,
    () => ({
      flushEdits: () =>
        editingRef.current && changedRef.current
          ? (emitCurrentHtml() ?? html)
          : html,
      updateSelected,
      clearSelection: () => selectElement(null),
    }),
    [emitCurrentHtml, html, selectElement, updateSelected]
  );

  useEffect(() => {
    if (html === lastEmittedRef.current) return;
    lastEmittedRef.current = null;
    fullDocumentRef.current = isFullDocument(html);
    setDocHtml(html);
  }, [html]);

  useEffect(() => {
    liveEditRef.current = liveEdit;
    const doc = frameRef.current?.contentDocument;
    if (!hasHtml || !doc) return;

    if (liveEdit) startLiveEditing(doc);
    else teardownLiveEditing(doc);
  }, [hasHtml, liveEdit, startLiveEditing, teardownLiveEditing]);

  useEffect(() => {
    if (hasHtml) return;
    teardownLiveEditing(null);
  }, [hasHtml, teardownLiveEditing]);

  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
      if (growFrameRef.current !== null) {
        window.cancelAnimationFrame(growFrameRef.current);
        growFrameRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !hasHtml || typeof ResizeObserver === "undefined") return;

    let lastWidth = wrap.clientWidth;
    const observer = new ResizeObserver(() => {
      const width = wrap.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      fitFrame();
    });

    observer.observe(wrap);
    return () => observer.disconnect();
  }, [fitFrame, hasHtml]);

  function handleFrameLoad() {
    fitFrame();
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;

    if (liveEditRef.current) startLiveEditing(doc);
    else teardownLiveEditing(doc);
  }

  if (!hasHtml) {
    return (
      <div className={styles.htmlEmpty}>
        <span className={styles.htmlEmptyIcon} aria-hidden="true">
          <CodeIcon />
        </span>
        <strong>Paste HTML to see the live preview.</strong>
        <p>
          Add a complete HTML document or a fragment in the source editor. Turn
          on Edit in preview to change text, links, and images right inside the
          rendered page.
        </p>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={styles.htmlFrameWrap}>
      <iframe
        ref={frameRef}
        className={styles.htmlFrame}
        style={{ height: frameHeight }}
        srcDoc={docHtml}
        sandbox="allow-same-origin"
        title={title}
        onLoad={handleFrameLoad}
      />
    </div>
  );
});

export default HtmlPagePreview;
