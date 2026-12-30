import {
  COOKIE_CONSENT_ACCEPTED,
  COOKIE_CONSENT_COOKIE,
  COOKIE_CONSENT_ESSENTIAL,
  COOKIE_CONSENT_MAX_AGE_SECONDS,
} from "./cookie-consent";
import {
  GOOGLE_TAG_MANAGER_ID,
  GOOGLE_TAG_MANAGER_SCRIPT_URL,
  isGoogleTagManagerEnabled,
} from "./google-tag-manager";

function buildConsentScript(): string {
  const config = JSON.stringify({
    cookieName: COOKIE_CONSENT_COOKIE,
    accepted: COOKIE_CONSENT_ACCEPTED,
    essential: COOKIE_CONSENT_ESSENTIAL,
    maxAge: COOKIE_CONSENT_MAX_AGE_SECONDS,
    analyticsEnabled: isGoogleTagManagerEnabled(),
    measurementId: GOOGLE_TAG_MANAGER_ID,
    scriptUrl: GOOGLE_TAG_MANAGER_SCRIPT_URL,
  }).replace(/</g, "\\u003c");

  return `<script>
(function () {
  var config = ${config};
  function readChoice() {
    var parts = document.cookie ? document.cookie.split(";") : [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf(config.cookieName + "=") === 0) {
        var value = "";
        try {
          value = decodeURIComponent(part.slice(config.cookieName.length + 1));
        } catch (error) {
          value = "";
        }
        if (value === config.accepted || value === config.essential) return value;
      }
    }
    return null;
  }
  function writeChoice(value) {
    var secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = config.cookieName + "=" + value + "; Path=/; Max-Age=" + config.maxAge + "; SameSite=Lax" + secure;
  }
  function disableAnalytics() {
    if (!config.measurementId) return;
    window["ga-disable-" + config.measurementId] = true;
    var parts = document.cookie ? document.cookie.split(";") : [];
    for (var i = 0; i < parts.length; i++) {
      var name = parts[i].split("=")[0].trim();
      if (name && (name === "_ga" || name.indexOf("_ga_") === 0)) {
        document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax";
      }
    }
  }
  function enableAnalytics() {
    if (!config.analyticsEnabled || !config.measurementId || !config.scriptUrl) return;
    window["ga-disable-" + config.measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", config.measurementId);
    if (!window.__firmexpoGtagLoaded) {
      window.__firmexpoGtagLoaded = true;
      var script = document.createElement("script");
      script.async = true;
      script.src = config.scriptUrl;
      document.head.appendChild(script);
    }
  }
  function applyChoice(choice) {
    if (choice === config.accepted) enableAnalytics();
    else if (choice === config.essential) disableAnalytics();
  }
  function ensureRoot() {
    var root = document.getElementById("firmexpo-cookie-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "firmexpo-cookie-root";
      if (document.body) document.body.appendChild(root);
    }
    return root;
  }
  function render(choice, open) {
    var root = ensureRoot();
    if (!root) return;
    root.innerHTML = "";
    if (!open) {
      if (!choice) return;
      var settings = document.createElement("button");
      settings.type = "button";
      settings.setAttribute("aria-label", "Open cookie settings");
      settings.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:1150;display:inline-flex;align-items:center;gap:7px;min-height:34px;padding:8px 13px;border:1px solid rgba(23,34,46,0.18);border-radius:999px;background:rgba(255,253,249,0.94);color:#17222e;box-shadow:0 8px 24px rgba(23,34,46,0.14);font-family:Inter,ui-sans-serif,system-ui,sans-serif;font-size:11px;font-weight:600;line-height:1;cursor:pointer;";
      settings.innerHTML = '<span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#ec740a;"></span>Cookie settings';
      settings.addEventListener("click", function () { render(readChoice(), true); });
      root.appendChild(settings);
      return;
    }
    var banner = document.createElement("div");
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.style.cssText = "position:fixed;left:20px;bottom:20px;z-index:1200;display:block;width:min(560px,calc(100vw - 40px));max-height:calc(100svh - 40px);overflow-y:auto;padding:22px 24px 20px;border:1px solid rgba(255,255,255,0.14);border-radius:16px;background:#17222e;color:#fffdf9;box-shadow:0 24px 64px rgba(10,16,22,0.38);font-family:Inter,ui-sans-serif,system-ui,sans-serif;box-sizing:border-box;";
    if (window.innerWidth <= 640) {
      banner.style.left = "12px";
      banner.style.right = "12px";
      banner.style.bottom = "12px";
      banner.style.width = "auto";
      banner.style.padding = "18px 18px 16px";
    }
    var currentText = choice
      ? '<p style="margin:0;color:rgba(255,255,255,0.56);font-size:11px;line-height:1.4;">Current choice: ' + (choice === config.accepted ? "All cookies accepted" : "Essential cookies only") + "</p>"
      : "";
    banner.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
        '<span style="color:#f79445;font-size:10px;font-weight:600;letter-spacing:0.16em;line-height:1.2;text-transform:uppercase;">Privacy preferences</span>' +
        (choice ? '<button type="button" data-cookie-close style="min-height:30px;padding:6px 10px;border:1px solid rgba(255,255,255,0.18);border-radius:999px;background:transparent;color:rgba(255,255,255,0.82);font:inherit;font-size:11px;font-weight:500;line-height:1;cursor:pointer;">Close</button>' : "") +
      "</div>" +
      '<h2 style="margin:0;color:#fffdf9;font-family:Laila,Georgia,serif;font-size:22px;font-weight:600;letter-spacing:0.01em;line-height:1.25;">Your cookie choices</h2>' +
      '<p style="margin:0;color:rgba(255,255,255,0.76);font-size:13px;line-height:1.65;">Essential cookies keep FirmExpo secure and working, including form protection and remembering this choice. With your permission, Google Analytics cookies help us understand how visitors use the site and improve it.</p>' +
      currentText +
      '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:4px;">' +
        '<button type="button" data-cookie-essential style="min-height:40px;padding:10px 16px;border:1px solid rgba(255,255,255,0.3);border-radius:999px;background:transparent;color:#fff;font:inherit;font-size:12px;font-weight:600;letter-spacing:0.02em;line-height:1.1;cursor:pointer;">Essential only</button>' +
        '<button type="button" data-cookie-accept style="min-height:40px;padding:10px 16px;border:1px solid #ec740a;border-radius:999px;background:#ec740a;color:#fff;font:inherit;font-size:12px;font-weight:600;letter-spacing:0.02em;line-height:1.1;cursor:pointer;">Accept all cookies</button>' +
      "</div>" +
      '<p style="margin:0;color:rgba(255,255,255,0.5);font-size:10px;line-height:1.55;">You can change your choice at any time using the Cookie settings button.</p>';
    root.appendChild(banner);
    var closeButton = banner.querySelector("[data-cookie-close]");
    if (closeButton) closeButton.addEventListener("click", function () { render(readChoice(), false); });
    var essentialButton = banner.querySelector("[data-cookie-essential]");
    if (essentialButton) {
      essentialButton.addEventListener("click", function () {
        writeChoice(config.essential);
        applyChoice(config.essential);
        render(config.essential, false);
      });
    }
    var acceptButton = banner.querySelector("[data-cookie-accept]");
    if (acceptButton) {
      acceptButton.addEventListener("click", function () {
        writeChoice(config.accepted);
        applyChoice(config.accepted);
        render(config.accepted, false);
      });
    }
  }
  function init() {
    ensureRoot();
    var choice = readChoice();
    applyChoice(choice);
    render(choice, choice === null);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
</script>`;
}

export function injectPublicConsentHtml(html: string): string {
  const snippet = `<div id="firmexpo-cookie-root"></div>\n${buildConsentScript()}`;

  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${snippet}\n</body>`);
  }

  return `${html}\n${snippet}`;
}
