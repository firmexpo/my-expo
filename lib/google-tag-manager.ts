export const GOOGLE_TAG_MANAGER_ID = "G-N8TZP040KX";
export const GOOGLE_TAG_MANAGER_SCRIPT_URL = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_MANAGER_ID}`;

export function isGoogleTagManagerEnabled(): boolean {
  return process.env.SHOW_GOOGLE_TAG_MANAGER === "true";
}

export function injectGoogleTagManagerHtml(html: string): string {
  if (!isGoogleTagManagerEnabled()) return html;

  const tagHtml = `<script async src="${GOOGLE_TAG_MANAGER_SCRIPT_URL}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GOOGLE_TAG_MANAGER_ID}');
</script>`
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n");

  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${tagHtml}\n</head>`);
  }

  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, (match) => `${match}\n${tagHtml}`);
  }

  return `${tagHtml}\n${html}`;
}
