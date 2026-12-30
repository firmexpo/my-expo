import { marketingPartner, site } from "./site";

const SUMMIT_CHROME_STYLE = `
@font-face {
  font-family: "Laila";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("/fonts/laila/laila-latin-400-normal.woff2") format("woff2");
}
@font-face {
  font-family: "Laila";
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url("/fonts/laila/laila-latin-500-normal.woff2") format("woff2");
}
@font-face {
  font-family: "Laila";
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url("/fonts/laila/laila-latin-600-normal.woff2") format("woff2");
}
@font-face {
  font-family: "Laila";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url("/fonts/laila/laila-latin-700-normal.woff2") format("woff2");
}
#firmexpo-summit-header,
#firmexpo-summit-header *,
#firmexpo-summit-header *::before,
#firmexpo-summit-header *::after,
#firmexpo-summit-footer,
#firmexpo-summit-footer *,
#firmexpo-summit-footer *::before,
#firmexpo-summit-footer *::after {
  box-sizing: border-box;
}
#firmexpo-summit-header,
#firmexpo-summit-header *,
#firmexpo-summit-footer,
#firmexpo-summit-footer * {
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif !important;
}
body > header,
body > footer {
  display: none !important;
}
#firmexpo-summit-header {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  width: 100%;
  min-height: 0;
  margin: 0;
  padding: 14px max(clamp(18px, 4vw, 56px), calc((100vw - 1240px) / 2));
  border: 0;
  border-top: 5px solid #ec740a;
  border-bottom: 1px solid #e4e4e4;
  background: rgba(255, 255, 255, 0.94);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  color: #17222e;
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
  font-size: 16px;
  font-weight: 400;
  font-style: normal;
  letter-spacing: normal;
  line-height: 1.5;
  text-align: left;
  text-transform: none;
  box-shadow: none;
  overflow: visible;
}
#firmexpo-summit-header .fx-header-brand {
  display: block;
  flex: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: 0;
  text-decoration: none;
}
#firmexpo-summit-header .fx-header-logo {
  display: block;
  width: auto;
  height: 44px;
  max-width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  object-fit: contain;
}
#firmexpo-summit-header .fx-header-nav {
  position: static;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  height: auto;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  background: transparent;
  border: 0;
  scrollbar-width: none;
}
#firmexpo-summit-header .fx-header-nav::-webkit-scrollbar {
  display: none;
}
#firmexpo-summit-header .fx-header-nav a {
  display: block;
  flex: none;
  margin: 0;
  padding: 10px 12px 8px;
  border: 0;
  border-bottom: 4px solid transparent;
  border-radius: 0;
  background: transparent;
  color: #17222e;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: inherit;
  text-decoration: none;
  text-transform: none;
  white-space: nowrap;
  box-shadow: none;
  transition: color 0.2s, border-color 0.2s;
}
#firmexpo-summit-header .fx-header-nav a:hover,
#firmexpo-summit-header .fx-header-nav a.fx-active {
  background: transparent;
  color: #ec740a;
  border-bottom-color: #ec740a;
}
#firmexpo-summit-header .fx-header-nav a:focus-visible {
  outline: 2px solid #ec740a;
  outline-offset: 2px;
}
#firmexpo-summit-footer {
  position: relative;
  z-index: 2;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: #17222e;
  color: #ffffff;
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
  font-size: 16px;
  font-weight: 400;
  font-style: normal;
  letter-spacing: normal;
  line-height: 1.5;
  text-align: left;
  text-transform: none;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-footer-desktop {
  display: none;
  background: #17222e;
}
#firmexpo-summit-footer .fx-footer-stage {
  display: flex;
  justify-content: center;
  width: 100%;
  background: #17222e;
}
#firmexpo-summit-footer .fx-footer-artboard {
  container-type: inline-size;
  position: relative;
  width: min(92%, 1520px);
  aspect-ratio: 1520 / 344;
  overflow: hidden;
  background: #17222e;
  color: #ffffff;
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
}
#firmexpo-summit-footer .fx-footer-artboard img {
  display: block;
  max-width: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-gen-brand-band {
  position: absolute;
  left: calc(100cqw * 30 / 1520);
  top: 0;
  width: calc(100cqw * 1460 / 1520);
  height: calc(100cqw * 130.86 / 1520);
}
#firmexpo-summit-footer .fx-gen-logo {
  position: absolute;
  left: 0;
  top: calc(100cqw * 28.43 / 1520);
  width: calc(100cqw * 329.64 / 1520);
  height: calc(100cqw * 74 / 1520);
}
#firmexpo-summit-footer .fx-gen-email {
  position: absolute;
  left: calc(100cqw * 1164 / 1520);
  top: calc(100cqw * 46.93 / 1520);
  display: block;
  width: calc(100cqw * 296 / 1520);
  height: calc(100cqw * 37 / 1520);
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #ffffff;
  text-decoration: none;
}
#firmexpo-summit-footer .fx-gen-email-icon {
  position: absolute;
  left: 0;
  top: calc(100cqw * 1 / 1520);
  width: calc(100cqw * 36 / 1520);
  height: calc(100cqw * 36 / 1520);
}
#firmexpo-summit-footer .fx-gen-email-line {
  position: absolute;
  left: calc(100cqw * 46 / 1520);
  top: 0;
  display: block;
  width: calc(100cqw * 250 / 1520);
  margin: 0;
  padding: 0;
  color: #ffffff;
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
  font-weight: 400;
  line-height: calc(100cqw * 37.2 / 1520);
  text-align: left;
  white-space: nowrap;
}
#firmexpo-summit-footer .fx-gen-email-text {
  display: block;
  font-size: calc(100cqw * 24 / 1520);
  font-weight: 400;
  letter-spacing: 0.08em;
}
#firmexpo-summit-footer .fx-gen-rule-band {
  position: absolute;
  left: calc(100cqw * 30 / 1520);
  top: calc(100cqw * 130.86 / 1520);
  width: calc(100cqw * 1460 / 1520);
  height: calc(100cqw * 36 / 1520);
}
#firmexpo-summit-footer .fx-gen-rule {
  position: absolute;
  left: calc(100cqw * 91.5 / 1520);
  top: calc(100cqw * 13.5 / 1520);
  width: calc(100cqw * 1059 / 1520);
  height: 0;
  border-top: calc(100cqw * 9 / 1520) solid #ec740a;
  box-sizing: content-box;
}
#firmexpo-summit-footer .fx-gen-socials {
  position: absolute;
  left: calc(100cqw * 1180.5 / 1520);
  top: 0;
  width: calc(100cqw * 188 / 1520);
  height: calc(100cqw * 36 / 1520);
}
#firmexpo-summit-footer .fx-gen-socials-img {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}
#firmexpo-summit-footer .fx-gen-social-link {
  position: absolute;
  top: 0;
  display: block;
  width: calc(100cqw * 36 / 1520);
  height: calc(100cqw * 36 / 1520);
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  text-decoration: none;
}
#firmexpo-summit-footer .fx-gen-wordmark {
  position: absolute;
  left: calc(100cqw * 30 / 1520);
  top: calc(100cqw * 166.86 / 1520);
  width: calc(100cqw * 1460 / 1520);
  height: calc(100cqw * 123.07 / 1520);
}
#firmexpo-summit-footer .fx-gen-bottom {
  position: absolute;
  left: calc(100cqw * 30 / 1520);
  top: calc(100cqw * 304 / 1520);
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100cqw * 1460 / 1520);
  margin: 0;
  padding: 0;
  color: rgba(255, 255, 255, 0.7);
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
  font-size: calc(100cqw * 16 / 1520);
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: calc(100cqw * 24 / 1520);
}
#firmexpo-summit-footer .fx-gen-bottom-links {
  display: flex;
  gap: calc(100cqw * 24 / 1520);
}
#firmexpo-summit-footer .fx-gen-bottom-links a {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  line-height: inherit;
  text-decoration: none;
}
#firmexpo-summit-footer .fx-footer-mobile {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: #17222e;
  color: #ffffff;
}
#firmexpo-summit-footer .fx-mobile-inner {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
  max-width: 1024px;
  margin: 0 auto;
  padding: 40px 20px;
  background: transparent;
}
#firmexpo-summit-footer .fx-mobile-top {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
#firmexpo-summit-footer .fx-mobile-logo {
  display: block;
  width: 220px;
  max-width: none;
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-mobile-email {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #ffffff;
  font-family: inherit;
  font-size: 18px;
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-decoration: none;
}
#firmexpo-summit-footer .fx-mobile-email-icon {
  display: block;
  flex: none;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-mobile-socials {
  display: flex;
  align-items: center;
  gap: 20px;
  width: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}
#firmexpo-summit-footer .fx-mobile-socials li {
  margin: 0;
  padding: 0;
  list-style: none;
}
#firmexpo-summit-footer .fx-mobile-socials a {
  display: inline;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: inherit;
  text-decoration: none;
}
#firmexpo-summit-footer .fx-mobile-socials img {
  display: block;
  width: 36px;
  height: 36px;
  margin: 0;
  padding: 0;
  border: 0;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-mobile-wordmark {
  display: block;
  align-self: center;
  width: 100%;
  max-width: none;
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-mobile-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
}
#firmexpo-summit-footer .fx-mobile-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 24px;
  width: auto;
  margin: 0;
  padding: 0;
  background: transparent;
  border: 0;
  color: rgba(255, 255, 255, 0.8);
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.5;
}
#firmexpo-summit-footer .fx-mobile-links a {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-decoration: none;
  transition: color 0.15s;
}
#firmexpo-summit-footer .fx-mobile-links a:hover {
  color: #ffffff;
}
#firmexpo-summit-footer .fx-mobile-copy {
  margin: 0;
  padding: 0;
  color: rgba(255, 255, 255, 0.7);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.625;
  text-align: center;
}
#firmexpo-summit-footer .fx-credit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: fit-content;
  max-width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: "Laila", ui-serif, Georgia, "Times New Roman", serif;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1;
  text-align: left;
  text-decoration: none;
  text-transform: none;
  transition: opacity 0.2s ease;
}
#firmexpo-summit-footer .fx-credit:hover {
  opacity: 0.88;
}
#firmexpo-summit-footer .fx-credit-label {
  display: block;
  white-space: nowrap;
}
#firmexpo-summit-footer .fx-credit-plate {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: 24px;
  margin: 0;
  padding: 0 8px;
  border: 0;
  border-radius: 4px;
  background: #ffffff;
  box-shadow: none;
  line-height: 0;
}
#firmexpo-summit-footer .fx-credit-logo {
  display: block;
  width: auto;
  height: 24px;
  max-width: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
#firmexpo-summit-footer .fx-footer-artboard .fx-credit {
  gap: calc(100cqw * 10 / 1520);
  font-size: calc(100cqw * 12 / 1520);
}
#firmexpo-summit-footer .fx-footer-artboard .fx-credit-plate {
  height: calc(100cqw * 24 / 1520);
  padding: 0 calc(100cqw * 8 / 1520);
  border-radius: calc(100cqw * 4 / 1520);
}
#firmexpo-summit-footer .fx-footer-artboard .fx-credit-logo {
  width: auto;
  height: calc(100cqw * 24 / 1520);
}
@media (min-width: 640px) {
  #firmexpo-summit-footer .fx-mobile-inner {
    padding-right: 32px;
    padding-left: 32px;
  }
  #firmexpo-summit-footer .fx-mobile-top {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  #firmexpo-summit-footer .fx-mobile-logo {
    width: 280px;
  }
  #firmexpo-summit-footer .fx-mobile-email {
    font-size: 22px;
  }
  #firmexpo-summit-footer .fx-mobile-links {
    font-size: 15px;
  }
  #firmexpo-summit-footer .fx-mobile-copy {
    font-size: 14px;
  }
}
@media (max-width: 1023.98px) {
  #firmexpo-summit-footer {
    border-top: 9px solid #ec740a;
  }
}
@media (min-width: 1024px) {
  #firmexpo-summit-footer .fx-footer-desktop {
    display: block;
  }
  #firmexpo-summit-footer .fx-footer-mobile {
    display: none;
  }
}
@media (max-width: 640px) {
  #firmexpo-summit-header {
    gap: 14px;
    padding-top: 12px;
    padding-bottom: 12px;
  }
  #firmexpo-summit-header .fx-header-logo {
    height: 36px;
  }
  #firmexpo-summit-header .fx-header-nav a {
    padding: 8px 9px 6px;
    font-size: 13.5px;
  }
}
#firmexpo-review-banner {
  position: relative;
  z-index: 60;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 12px;
  width: 100%;
  margin: 0;
  padding: 10px 18px;
  border: 0;
  border-bottom: 3px solid #ec740a;
  background: #17222e;
  color: #fffdf9;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.45;
  text-align: center;
  box-sizing: border-box;
}
#firmexpo-review-banner strong {
  color: #f79445;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}
`;

const socials = [
  { name: "LinkedIn", href: site.linkedin, mobileSrc: "/svg/icon-linkedin.svg" },
  { name: "Facebook", href: site.facebook, mobileSrc: "/svg/icon-facebook.svg" },
  { name: "Instagram", href: site.instagram, mobileSrc: "/svg/icon-instagram.svg" },
  { name: "X", href: site.twitter, mobileSrc: "/svg/icon-x.svg" },
];

export type SiteChromeSection = "summits" | "launches" | "events" | "carriers";

function headerLink(
  href: string,
  label: string,
  section: SiteChromeSection,
  active: SiteChromeSection
): string {
  return active === section
    ? `<a href="${href}" class="fx-active" aria-current="page">${label}</a>`
    : `<a href="${href}">${label}</a>`;
}

function buildSummitHeaderHtml(
  active: SiteChromeSection = "summits"
): string {
  return `<div id="firmexpo-summit-header" role="banner">
  <a href="/" class="fx-header-brand" aria-label="FirmExpo home">
    <img src="/svg/logo.svg" alt="FirmExpo — your business on display" width="139" height="78" class="fx-header-logo" />
  </a>
  <nav class="fx-header-nav" aria-label="Primary">
    <a href="/">Home</a>
    ${headerLink("/summits", "Summits", "summits", active)}
    ${headerLink("/launches", "Launches", "launches", active)}
    ${headerLink("/events", "Events", "events", active)}
    ${headerLink("/carriers", "Carriers", "carriers", active)}
    <a href="/shipping-quotes">Quotes</a>
    <a href="/dealerships">Dealerships</a>
    <a href="/about">About</a>
    <!--a href="mailto:${site.email}">Contact</a -->
  </nav>
</div>`;
}

function buildMarketingCreditHtml(): string {
  return `<a href="${marketingPartner.url}" target="_blank" rel="noopener noreferrer" aria-label="Marketed by ${marketingPartner.name}" class="fx-credit">
          <span class="fx-credit-label">Marketed by</span>
          <span class="fx-credit-plate"><img src="${marketingPartner.logo}" alt="${marketingPartner.name}" width="${marketingPartner.logoWidth}" height="${marketingPartner.logoHeight}" class="fx-credit-logo" /></span>
        </a>`;
}

function buildDesktopFooterHtml(): string {
  const socialLinks = socials
    .map(
      (social, index) =>
        `<a href="${social.href}" target="_blank" rel="noopener noreferrer" aria-label="${social.name}" class="fx-gen-social-link" style="left: ${(index * 52 / 188) * 100}%"></a>`
    )
    .join("\n          ");

  return `<div class="fx-footer-desktop">
    <div class="fx-footer-stage">
      <div class="fx-footer-artboard">
        <div class="fx-gen-brand-band">
          <img src="/svg/gen/n20726.svg" alt="FirmExpo" aria-hidden="true" draggable="false" class="fx-gen-logo" />
          <a href="mailto:${site.email}" aria-label="Email ${site.email}" class="fx-gen-email">
            <img src="/svg/gen/n20741.svg" alt="Email icon" aria-hidden="true" draggable="false" class="fx-gen-email-icon" />
            <span class="fx-gen-email-line"><span class="fx-gen-email-text">${site.email}</span></span>
          </a>
        </div>
        <div class="fx-gen-rule-band">
          <div class="fx-gen-rule"></div>
          <div class="fx-gen-socials">
            <img src="/svg/gen/n20746.svg" alt="LinkedIn, Facebook, Instagram and X" aria-hidden="true" draggable="false" class="fx-gen-socials-img" />
            ${socialLinks}
          </div>
        </div>
        <img src="/svg/gen/n20757.svg" alt="Your business, on display" aria-hidden="true" draggable="false" class="fx-gen-wordmark" />
        <div class="fx-gen-bottom">
          <span>© 2026 FirmExpo. All rights reserved.</span>
          ${buildMarketingCreditHtml()}
          <span class="fx-gen-bottom-links">
            <a href="/summits">Summits</a>
            <a href="/launches">Launches</a>
            <a href="/events">Events</a>
            <a href="/carriers">Carriers</a>
            <a href="/shipping-quotes">Quotes</a>
            <a href="/dealerships">Dealerships</a>
            <a href="/about">About</a>
            <a href="/demo">Demo</a>
            <a href="mailto:${site.email}">Contact</a>
          </span>
        </div>
      </div>
    </div>
  </div>`;
}

function buildMobileFooterHtml(): string {
  const socialItems = socials
    .map(
      (social) =>
        `<li>
          <a href="${social.href}" aria-label="${social.name}" target="_blank" rel="noopener noreferrer">
            <img src="${social.mobileSrc}" alt="${social.name}" aria-hidden="true" width="36" height="36" />
          </a>
        </li>`
    )
    .join("\n        ");

  return `<div class="fx-footer-mobile">
    <div class="fx-mobile-inner">
      <div class="fx-mobile-top">
        <img src="/svg/logo-footer.svg" alt="FirmExpo" width="330" height="74" class="fx-mobile-logo" />
        <a href="mailto:${site.email}" class="fx-mobile-email">
          <img src="/svg/icon-mail.svg" alt="Email icon" aria-hidden="true" width="36" height="36" class="fx-mobile-email-icon" />
          ${site.email}
        </a>
      </div>
      <ul class="fx-mobile-socials">
        ${socialItems}
      </ul>
      <img src="/svg/wordmark-footer.svg" alt="Your business on display" width="492" height="58" class="fx-mobile-wordmark" />
      <div class="fx-mobile-meta">
        <nav aria-label="Footer" class="fx-mobile-links">
          <a href="/summits">Summits</a>
          <a href="/launches">Launches</a>
          <a href="/events">Events</a>
          <a href="/carriers">Carriers</a>
          <a href="/shipping-quotes">Quotes</a>
          <a href="/dealerships">Dealerships</a>
          <a href="/about">About</a>
          <a href="/demo">Demo</a>
          <a href="mailto:${site.email}">Contact</a>
        </nav>
        <p class="fx-mobile-copy">© 2026 FirmExpo. All rights reserved.</p>
        ${buildMarketingCreditHtml()}
      </div>
    </div>
  </div>`;
}

function buildSummitFooterHtml(): string {
  return `<div id="firmexpo-summit-footer" role="contentinfo">
  ${buildDesktopFooterHtml()}
  ${buildMobileFooterHtml()}
</div>`;
}

export function injectSummitChrome(
  html: string,
  active: SiteChromeSection = "summits"
): string {
  const styleTag = `<style id="firmexpo-summit-chrome-style">${SUMMIT_CHROME_STYLE}</style>`;
  let rendered = html;

  if (/<\/head>/i.test(rendered)) {
    rendered = rendered.replace(/<\/head>/i, `${styleTag}\n</head>`);
  } else if (/<head\b[^>]*>/i.test(rendered)) {
    rendered = rendered.replace(
      /<head\b[^>]*>/i,
      (match) => `${match}\n${styleTag}`
    );
  } else {
    rendered = `${styleTag}\n${rendered}`;
  }

  const headClose = /<\/head>/i.exec(rendered);
  const bodyOpenPattern = /<body\b[^>]*>/gi;
  if (headClose) {
    bodyOpenPattern.lastIndex = headClose.index + headClose[0].length;
  }
  const bodyOpen = bodyOpenPattern.exec(rendered);

  if (bodyOpen) {
    const insertAt = bodyOpen.index + bodyOpen[0].length;
    rendered = `${rendered.slice(0, insertAt)}\n${buildSummitHeaderHtml(active)}${rendered.slice(insertAt)}`;
  } else if (headClose) {
    const insertAt = headClose.index + headClose[0].length;
    rendered = `${rendered.slice(0, insertAt)}\n${buildSummitHeaderHtml(active)}${rendered.slice(insertAt)}`;
  } else {
    rendered = `${buildSummitHeaderHtml(active)}\n${rendered}`;
  }

  let lastBodyClose = -1;
  for (const match of rendered.matchAll(/<\/body>/gi)) {
    if (match.index !== undefined) lastBodyClose = match.index;
  }

  if (lastBodyClose >= 0) {
    rendered = `${rendered.slice(0, lastBodyClose)}${buildSummitFooterHtml()}\n${rendered.slice(lastBodyClose)}`;
  } else {
    let lastHtmlClose = -1;
    for (const match of rendered.matchAll(/<\/html>/gi)) {
      if (match.index !== undefined) lastHtmlClose = match.index;
    }
    if (lastHtmlClose >= 0) {
      rendered = `${rendered.slice(0, lastHtmlClose)}${buildSummitFooterHtml()}\n${rendered.slice(lastHtmlClose)}`;
    } else {
      rendered = `${rendered}\n${buildSummitFooterHtml()}`;
    }
  }

  return rendered;
}
