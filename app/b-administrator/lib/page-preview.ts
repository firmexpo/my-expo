import type { TemplateDocument } from "./templates";

export function buildIsolatedPreviewHtml(page: TemplateDocument): string {
  if (page.html.trim()) return page.html;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${page.name.replace(/[&<>"']/g, (character) => {
      switch (character) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    })}</title>
  </head>
  <body>
    <p>This HTML page is empty.</p>
  </body>
</html>`;
}
