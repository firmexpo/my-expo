import {
  DEFAULT_PAGE_BUILDER_CATEGORY,
  type PageBuilderCategory,
} from "@/lib/page-builder-categories";

export type TemplateDocument = {
  id: string;
  name: string;
  category: PageBuilderCategory;
  html: string;
  updatedAt: string;
};

export type PageStatus = "draft" | "disabled" | "enabled";

export type PageBuilderRecord = TemplateDocument & {
  status: PageStatus;
  linkedSummitCount?: number;
  linkedLaunchCount?: number;
  linkedBusinessEventCount?: number;
};

export const SAMPLE_HTML_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>FirmExpo — HTML page example</title>
    <style>
      :root {
        --ink: #17222e;
        --paper: #fffdf8;
        --surface: #f4eee4;
        --accent: #ec740a;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: var(--paper);
        color: var(--ink);
        font-family: Georgia, "Times New Roman", serif;
      }
      main { overflow: hidden; }
      .hero {
        padding: clamp(56px, 9vw, 112px) 24px;
        background:
          radial-gradient(circle at 86% 12%, rgba(236, 116, 10, 0.28), transparent 34%),
          var(--ink);
        color: var(--paper);
      }
      .wrap { width: min(1040px, 100%); margin: 0 auto; }
      .eyebrow {
        margin: 0 0 16px;
        color: #ffb36b;
        font: 600 11px/1.2 Inter, system-ui, sans-serif;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }
      h1 {
        max-width: 780px;
        margin: 0;
        font-size: clamp(2.5rem, 7vw, 5rem);
        line-height: 0.98;
        letter-spacing: -0.035em;
      }
      .lead {
        max-width: 620px;
        margin: 24px 0 0;
        color: #c9d3dc;
        font: 400 1.05rem/1.7 Inter, system-ui, sans-serif;
      }
      .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
      .actions a {
        padding: 12px 18px;
        border: 1px solid transparent;
        border-radius: 8px;
        color: inherit;
        font: 600 0.85rem/1 Inter, system-ui, sans-serif;
        text-decoration: none;
      }
      .primary { background: var(--accent); color: #fff; }
      .secondary { border-color: rgba(255, 255, 255, 0.28) !important; }
      .cards { padding: clamp(48px, 7vw, 84px) 24px; background: var(--surface); }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
        margin-top: 32px;
      }
      .card {
        padding: 22px;
        border: 1px solid rgba(23, 34, 46, 0.1);
        border-radius: 12px;
        background: var(--paper);
      }
      .card span {
        color: var(--accent);
        font: 600 11px/1 Inter, system-ui, sans-serif;
        letter-spacing: 0.14em;
      }
      .card h2 { margin: 14px 0 8px; font-size: 1.35rem; }
      .card p { margin: 0; color: #5f6b77; font: 400 0.92rem/1.6 Inter, system-ui, sans-serif; }
      @media (max-width: 700px) {
        .grid { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <div class="wrap">
          <p class="eyebrow">FirmExpo / HTML page</p>
          <h1>Your markup, live in the browser.</h1>
          <p class="lead">Paste any HTML page or fragment into the source editor, or turn on Edit in preview to click text, links, and images and change them directly.</p>
          <div class="actions">
            <a class="primary" href="#details">Explore the example</a>
            <a class="secondary" href="#details">Read more</a>
          </div>
        </div>
      </section>
      <section id="details" class="cards">
        <div class="wrap">
          <p class="eyebrow">Three details</p>
          <div class="grid">
            <article class="card">
              <span>01</span>
              <h2>Paste or live edit</h2>
              <p>Drop in a complete document or a fragment, then type straight into the preview or refine the HTML source.</p>
            </article>
            <article class="card">
              <span>02</span>
              <h2>Preview safely</h2>
              <p>Scripts are paused in the sandboxed preview, while styles and images render normally.</p>
            </article>
            <article class="card">
              <span>03</span>
              <h2>Export cleanly</h2>
              <p>Save the page to the database and download the exact HTML as a single file.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  </body>
</html>`;

export const DEFAULT_TEMPLATE: TemplateDocument = {
  id: "html-starter",
  name: "Untitled HTML page",
  category: DEFAULT_PAGE_BUILDER_CATEGORY,
  html: SAMPLE_HTML_PAGE,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

export function createBlankTemplate(): TemplateDocument {
  return {
    id: `html-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: "",
    category: DEFAULT_PAGE_BUILDER_CATEGORY,
    html: "",
    updatedAt: new Date().toISOString(),
  };
}

export function cloneTemplate(template: TemplateDocument): TemplateDocument {
  return {
    id: template.id,
    name: template.name,
    category: template.category,
    html: template.html,
    updatedAt: template.updatedAt,
  };
}

export function htmlLineCount(html: string): number {
  const trimmed = html.trim();
  return trimmed ? trimmed.split(/\r?\n/).length : 0;
}

export function htmlFileName(name: string): string {
  const safe = name
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return `${safe || "index"}.html`;
}
