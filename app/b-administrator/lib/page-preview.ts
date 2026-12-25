import type { TemplateDocument } from "./templates";

export const PREVIEW_COMPAT_STYLE = `
[data-aos] {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
  transition: none !important;
}
.wow {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
  animation: none !important;
}
.trust2-section .trust2-cell,
.news2 .news2-main-wrap,
.news2 .news2-thumb,
.news2 .news2-content > * {
  opacity: 1 !important;
  transform: none !important;
  animation: none !important;
}
.reveal {
  opacity: 1 !important;
  transform: none !important;
  transition: none !important;
}
.gv-preview-mobile-search,
.gv-preview-menu-shim {
  display: none;
}
[data-feather] {
  --pb-feather-icon: linear-gradient(transparent, transparent);
  display: inline-block;
  width: 24px;
  height: 24px;
  vertical-align: middle;
  background-color: currentColor;
  -webkit-mask-image: var(--pb-feather-icon);
  mask-image: var(--pb-feather-icon);
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: contain;
  mask-size: contain;
}
.startp-nav nav .navbar-nav .nav-item a [data-feather] {
  width: 14px;
}
.single-footer-widget ul.footer-contact-info li [data-feather] {
  position: absolute;
  left: 0;
  top: 0;
  width: 15px;
}
.single-footer-widget ul.social-links li a [data-feather] {
  width: 15px;
}
[data-feather="chevron-down"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpolyline%20points%3D'6%209%2012%2015%2018%209'%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E");
}
[data-feather="file-text"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M14%202H6a2%202%200%200%200-2%202v16a2%202%200%200%200%202%202h12a2%202%200%200%200%202-2V8z'%3E%3C%2Fpath%3E%3Cpolyline%20points%3D'14%202%2014%208%2020%208'%3E%3C%2Fpolyline%3E%3Cline%20x1%3D'16'%20y1%3D'13'%20x2%3D'8'%20y2%3D'13'%3E%3C%2Fline%3E%3Cline%20x1%3D'16'%20y1%3D'17'%20x2%3D'8'%20y2%3D'17'%3E%3C%2Fline%3E%3Cpolyline%20points%3D'10%209%209%209%208%209'%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E");
}
[data-feather="phone"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M22%2016.92v3a2%202%200%200%201-2.18%202%2019.79%2019.79%200%200%201-8.63-3.07%2019.5%2019.5%200%200%201-6-6%2019.79%2019.79%200%200%201-3.07-8.67A2%202%200%200%201%204.11%202h3a2%202%200%200%201%202%201.72%2012.84%2012.84%200%200%200%20.7%202.81%202%202%200%200%201-.45%202.11L8.09%209.91a16%2016%200%200%200%206%206l1.27-1.27a2%202%200%200%201%202.11-.45%2012.84%2012.84%200%200%200%202.81.7A2%202%200%200%201%2022%2016.92z'%3E%3C%2Fpath%3E%3C%2Fsvg%3E");
}
[data-feather="trending-up"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpolyline%20points%3D'23%206%2013.5%2015.5%208.5%2010.5%201%2018'%3E%3C%2Fpolyline%3E%3Cpolyline%20points%3D'17%206%2023%206%2023%2012'%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E");
}
[data-feather="user-plus"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M16%2021v-2a4%204%200%200%200-4-4H5a4%204%200%200%200-4%204v2'%3E%3C%2Fpath%3E%3Ccircle%20cx%3D'8.5'%20cy%3D'7'%20r%3D'4'%3E%3C%2Fcircle%3E%3Cline%20x1%3D'20'%20y1%3D'8'%20x2%3D'20'%20y2%3D'14'%3E%3C%2Fline%3E%3Cline%20x1%3D'23'%20y1%3D'11'%20x2%3D'17'%20y2%3D'11'%3E%3C%2Fline%3E%3C%2Fsvg%3E");
}
[data-feather="map-pin"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M21%2010c0%207-9%2013-9%2013s-9-6-9-13a9%209%200%200%201%2018%200z'%3E%3C%2Fpath%3E%3Ccircle%20cx%3D'12'%20cy%3D'10'%20r%3D'3'%3E%3C%2Fcircle%3E%3C%2Fsvg%3E");
}
[data-feather="mail"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M4%204h16c1.1%200%202%20.9%202%202v12c0%201.1-.9%202-2%202H4c-1.1%200-2-.9-2-2V6c0-1.1.9-2%202-2z'%3E%3C%2Fpath%3E%3Cpolyline%20points%3D'22%2C6%2012%2C13%202%2C6'%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E");
}
[data-feather="phone-call"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M15.05%205A5%205%200%200%201%2019%208.95M15.05%201A9%209%200%200%201%2023%208.94m-1%207.98v3a2%202%200%200%201-2.18%202%2019.79%2019.79%200%200%201-8.63-3.07%2019.5%2019.5%200%200%201-6-6%2019.79%2019.79%200%200%201-3.07-8.67A2%202%200%200%201%204.11%202h3a2%202%200%200%201%202%201.72%2012.84%2012.84%200%200%200%20.7%202.81%202%202%200%200%201-.45%202.11L8.09%209.91a16%2016%200%200%200%206%206l1.27-1.27a2%202%200%200%201%202.11-.45%2012.84%2012.84%200%200%200%202.81.7A2%202%200%200%201%2022%2016.92z'%3E%3C%2Fpath%3E%3C%2Fsvg%3E");
}
[data-feather="facebook"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M18%202h-3a5%205%200%200%200-5%205v3H7v4h3v8h4v-8h3l1-4h-4V7a1%201%200%200%201%201-1h3z'%3E%3C%2Fpath%3E%3C%2Fsvg%3E");
}
[data-feather="twitter"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M23%203a10.9%2010.9%200%200%201-3.14%201.53%204.48%204.48%200%200%200-7.86%203v1A10.66%2010.66%200%200%201%203%204s-4%209%205%2013a11.64%2011.64%200%200%201-7%202c9%205%2020%200%2020-11.5a4.5%204.5%200%200%200-.08-.83A7.72%207.72%200%200%200%2023%203z'%3E%3C%2Fpath%3E%3C%2Fsvg%3E");
}
[data-feather="instagram"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Crect%20x%3D'2'%20y%3D'2'%20width%3D'20'%20height%3D'20'%20rx%3D'5'%20ry%3D'5'%3E%3C%2Frect%3E%3Cpath%20d%3D'M16%2011.37A4%204%200%201%201%2012.63%208%204%204%200%200%201%2016%2011.37z'%3E%3C%2Fpath%3E%3Cline%20x1%3D'17.5'%20y1%3D'6.5'%20x2%3D'17.51'%20y2%3D'6.5'%3E%3C%2Fline%3E%3C%2Fsvg%3E");
}
[data-feather="linkedin"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M16%208a6%206%200%200%201%206%206v7h-4v-7a2%202%200%200%200-2-2%202%202%200%200%200-2%202v7h-4v-7a6%206%200%200%201%206-6z'%3E%3C%2Fpath%3E%3Crect%20x%3D'2'%20y%3D'9'%20width%3D'4'%20height%3D'12'%3E%3C%2Frect%3E%3Ccircle%20cx%3D'4'%20cy%3D'4'%20r%3D'2'%3E%3C%2Fcircle%3E%3C%2Fsvg%3E");
}
[data-feather="youtube"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M22.54%206.42a2.78%202.78%200%200%200-1.94-2C18.88%204%2012%204%2012%204s-6.88%200-8.6.46a2.78%202.78%200%200%200-1.94%202A29%2029%200%200%200%201%2011.75a29%2029%200%200%200%20.46%205.33A2.78%202.78%200%200%200%203.4%2019c1.72.46%208.6.46%208.6.46s6.88%200%208.6-.46a2.78%202.78%200%200%200%201.94-2%2029%2029%200%200%200%20.46-5.25%2029%2029%200%200%200-.46-5.33z'%3E%3C%2Fpath%3E%3Cpolygon%20points%3D'9.75%2015.02%2015.5%2011.75%209.75%208.48%209.75%2015.02'%3E%3C%2Fpolygon%3E%3C%2Fsvg%3E");
}
[data-feather="message-square"] {
  --pb-feather-icon: url("data:image/svg+xml,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%2024%2024'%20fill%3D'none'%20stroke%3D'black'%20stroke-width%3D'2'%20stroke-linecap%3D'round'%20stroke-linejoin%3D'round'%3E%3Cpath%20d%3D'M21%2015a2%202%200%200%201-2%202H7l-4%204V5a2%202%200%200%201%202-2h14a2%202%200%200%201%202%202z'%3E%3C%2Fpath%3E%3C%2Fsvg%3E");
}
@media (max-width: 1199px) {
  .gv-preview-menu-shim {
    position: absolute;
    top: 10px;
    right: 16px;
    z-index: 1000;
    display: block !important;
    width: 23px;
    height: 15px;
    background:
      linear-gradient(#0f1f3d, #0f1f3d) left top / 100% 2px no-repeat,
      linear-gradient(#0f1f3d, #0f1f3d) left center / 100% 2px no-repeat,
      linear-gradient(#0f1f3d, #0f1f3d) left bottom / 100% 2px no-repeat !important;
  }
}
@media (max-width: 991px) {
  html.gv-preview-givni .gv-hero > .container > .gv-search-wrap {
    display: none !important;
  }
  html.gv-preview-givni .gv-slide > .gv-preview-mobile-search {
    display: block;
  }
  html.gv-preview-givni .gv-slide:not(.is-active) .gv-slide-content {
    margin-top: 30px;
  }
  html.gv-preview-givni .tech-strip {
    padding-top: 22px !important;
  }
}
`;

const TAILWIND_BROWSER_RUNTIME =
  /<script\b[^>]*\bsrc\s*=\s*["'][^"']*cdn\.tailwindcss\.com[^"']*["']/i;

function previewStyleMarkup(extraCss: string): string {
  const safeExtraCss = extraCss.replace(/<\/style/gi, "<\\/style");
  const css = safeExtraCss
    ? `${PREVIEW_COMPAT_STYLE}\n${safeExtraCss}`
    : PREVIEW_COMPAT_STYLE;

  return `<style data-pb-preview-style>${css}</style>`;
}

function findDivEnd(html: string, start: number): number {
  const tag = /<div\b|<\/div\s*>/gi;
  tag.lastIndex = start;
  let depth = 0;

  for (let match = tag.exec(html); match; match = tag.exec(html)) {
    if (match[0][1] === "/") depth -= 1;
    else depth += 1;
    if (depth === 0) return match.index + match[0].length;
  }

  return -1;
}

function injectGivniMobileShims(html: string): string {
  if (html.includes("gv-preview-givni")) return html;
  if (!/<html\b/i.test(html)) return html;

  const activeMatch = /<div\b[^>]*\bclass\s*=\s*["'][^"']*\bgv-slide\b[^"']*\bis-active\b[^"']*["'][^>]*>/i.exec(
    html
  );
  if (!activeMatch) return html;

  const contentIndex = html.indexOf(
    '<div class="gv-slide-content">',
    activeMatch.index + activeMatch[0].length
  );
  if (contentIndex < 0) return html;

  const nextSlide = html.indexOf(
    '<div class="gv-slide',
    activeMatch.index + activeMatch[0].length
  );
  if (nextSlide !== -1 && contentIndex > nextSlide) return html;

  const searchMatch = /<div\b[^>]*\bclass\s*=\s*["'][^"']*\bgv-search-wrap\b[^"']*["'][^>]*>/i.exec(
    html
  );
  if (!searchMatch) return html;

  const searchEnd = findDivEnd(html, searchMatch.index);
  if (searchEnd < 0) return html;

  const searchMarkup = html.slice(searchMatch.index, searchEnd);
  const searchOpening = searchMarkup.match(/^<div\b[^>]*>/i)?.[0];
  if (!searchOpening) return html;

  const mobileOpening = searchOpening
    .replace(
      /\bclass\s*=\s*(["'])([^"']*)\1/i,
      (_, quote: string, value: string) =>
        `class=${quote}${value} gv-preview-mobile-search${quote}`
    )
    .replace(/\sid\s*=\s*(["'])[^"']*\1/gi, "")
    .replace(/>$/, ' data-pb-preview-shim="givni-mobile-search">');
  const mobileSearch = searchMarkup
    .replace(searchOpening, mobileOpening)
    .replace(/\sid\s*=\s*(["'])[^"']*\1/gi, "")
    .replace(/\splaceholder\s*=\s*(["'])[^"']*\1/i, ' placeholder="Search a service…"');

  let result =
    html.slice(0, contentIndex) +
    mobileSearch +
    html.slice(contentIndex);

  const menuMatch = /<div\b[^>]*\bclass\s*=\s*["'][^"']*\bstartp-responsive-menu\b[^"']*["'][^>]*>/i.exec(
    result
  );
  if (menuMatch) {
    const menuEnd = menuMatch.index + menuMatch[0].length;
    result =
      result.slice(0, menuEnd) +
      '<span class="gv-preview-menu-shim" data-pb-preview-shim="givni-menu" aria-hidden="true"></span>' +
      result.slice(menuEnd);
  }

  result = result.replace(/<html\b([^>]*)>/i, (match, attrs: string) => {
    const classMatch = /\bclass\s*=\s*(["'])([^"']*)\1/i.exec(attrs);
    if (classMatch) {
      return match.replace(
        classMatch[0],
        `class=${classMatch[1]}${classMatch[2]} gv-preview-givni${classMatch[1]}`
      );
    }
    return `<html${attrs} class="gv-preview-givni">`;
  });

  return result;
}

export function injectPreviewCompatibilityStyles(
  html: string,
  extraCss = ""
): string {
  if (!html.trim()) return html;

  const prepared = injectGivniMobileShims(html);
  const styleTag = previewStyleMarkup(extraCss);
  const insert = (match: string) => `${styleTag}\n${match}`;

  if (/<\/body\s*>/i.test(prepared)) {
    return prepared.replace(/<\/body\s*>/i, insert);
  }

  if (/<\/html\s*>/i.test(prepared)) {
    return prepared.replace(/<\/html\s*>/i, insert);
  }

  return `${prepared}\n${styleTag}`;
}

function previewClassTokens(html: string): string[] {
  const tokens = new Set<string>();

  for (const match of html.matchAll(
    /\bclass(?:Name)?\s*=\s*["']([^"']*)["']/gi
  )) {
    for (const token of match[1].split(/\s+/)) {
      if (token) tokens.add(token);
    }
  }

  for (const match of html.matchAll(
    /classList\.(?:add|remove|toggle)\(([^)]*)\)/g
  )) {
    for (const quoted of match[1].matchAll(/["']([^"']+)["']/g)) {
      if (quoted[1]) tokens.add(quoted[1]);
    }
  }

  return [...tokens].sort();
}

export function tailwindPreviewKey(html: string): string {
  if (!TAILWIND_BROWSER_RUNTIME.test(html)) return "";

  const configIndex = html.search(/tailwind\.config\s*=/);
  const configPart =
    configIndex >= 0 ? html.slice(configIndex, configIndex + 12000) : "";

  return `${previewClassTokens(html).join(" ")}\n${configPart}`;
}

export function buildIsolatedPreviewHtml(page: TemplateDocument): string {
  if (page.html.trim()) return injectPreviewCompatibilityStyles(page.html);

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
