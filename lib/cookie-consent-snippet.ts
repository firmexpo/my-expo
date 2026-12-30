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
  function render(choice, open, view, analyticsSelected) {
    var root = ensureRoot();
    if (!root) return;
    root.innerHTML = "";
    if (!open) return;
    var banner = document.createElement("div");
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.style.cssText = "position:fixed;left:20px;bottom:20px;z-index:1200;display:grid;gap:12px;width:min(560px,calc(100vw - 40px));max-height:calc(100svh - 40px);overflow-y:auto;padding:22px 24px 20px;border:1px solid rgba(23,34,46,0.16);border-radius:0;background:#fffdf9;color:#17222e;box-shadow:0 18px 48px rgba(10,16,22,0.22);font-family:Inter,ui-sans-serif,system-ui,sans-serif;box-sizing:border-box;";
    if (window.innerWidth <= 640) {
      banner.style.left = "12px";
      banner.style.right = "12px";
      banner.style.bottom = "12px";
      banner.style.width = "auto";
      banner.style.padding = "18px 18px 16px";
    }
    var secondaryButtonStyle = "min-height:42px;padding:11px 18px;border:1px solid rgba(23,34,46,0.38);border-radius:0;background:#fffdf9;color:#17222e;font:inherit;font-size:12px;font-weight:600;letter-spacing:0.02em;line-height:1.1;cursor:pointer;";
    var primaryButtonStyle = "min-height:42px;padding:11px 18px;border:1px solid #ec740a;border-radius:0;background:#ec740a;color:#fff;font:inherit;font-size:12px;font-weight:600;letter-spacing:0.02em;line-height:1.1;cursor:pointer;";
    var headerHtml =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
        '<span style="color:#b45309;font-size:10px;font-weight:600;letter-spacing:0.16em;line-height:1.2;text-transform:uppercase;">Privacy preferences</span>' +
        (choice ? '<button type="button" data-cookie-close style="min-height:30px;padding:6px 10px;border:1px solid rgba(23,34,46,0.24);border-radius:0;background:transparent;color:rgba(23,34,46,0.78);font:inherit;font-size:11px;font-weight:500;line-height:1;cursor:pointer;">Close</button>' : "") +
      "</div>";
    if (view === "customize") {
      banner.innerHTML = headerHtml +
        '<h2 style="margin:0;color:#17222e;font-family:Laila,Georgia,serif;font-size:22px;font-weight:600;letter-spacing:0.01em;line-height:1.25;">Customize your cookie choices</h2>' +
        '<p style="margin:0;color:rgba(23,34,46,0.76);font-size:13px;line-height:1.65;">Essential cookies are always active. Choose whether FirmExpo may use Google Analytics cookies to understand how visitors use the site and improve it.</p>' +
        '<div style="display:grid;border:1px solid rgba(23,34,46,0.16);background:rgba(23,34,46,0.025);">' +
          '<label style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:13px 14px;cursor:default;">' +
            '<span><span style="display:block;color:#17222e;font-size:12px;font-weight:600;line-height:1.3;">Strictly necessary</span><span style="display:block;margin-top:3px;color:rgba(23,34,46,0.64);font-size:11px;line-height:1.5;">Required for security, form protection, and remembering your choice. Always active.</span></span>' +
            '<input type="checkbox" checked disabled style="flex:0 0 auto;width:20px;height:20px;margin:1px 0 0;accent-color:#ec740a;opacity:0.65;">' +
          "</label>" +
          '<label style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:13px 14px;border-top:1px solid rgba(23,34,46,0.12);cursor:pointer;">' +
            '<span><span style="display:block;color:#17222e;font-size:12px;font-weight:600;line-height:1.3;">Analytics</span><span style="display:block;margin-top:3px;color:rgba(23,34,46,0.64);font-size:11px;line-height:1.5;">Helps us measure site traffic and improve the visitor experience.</span></span>' +
            '<input type="checkbox" data-cookie-analytics' + (analyticsSelected ? " checked" : "") + ' style="flex:0 0 auto;width:20px;height:20px;margin:1px 0 0;accent-color:#ec740a;cursor:pointer;">' +
          "</label>" +
        "</div>" +
        '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:4px;">' +
          '<button type="button" data-cookie-back style="' + secondaryButtonStyle + '">Back</button>' +
          '<button type="button" data-cookie-save style="' + primaryButtonStyle + '">Save preferences</button>' +
        "</div>";
    } else {
      var currentText = choice
        ? '<p style="margin:0;color:rgba(23,34,46,0.6);font-size:11px;line-height:1.4;">Current choice: ' + (choice === config.accepted ? "All cookies accepted" : "Essential cookies only") + "</p>"
        : "";
      banner.innerHTML = headerHtml +
        '<h2 style="margin:0;color:#17222e;font-family:Laila,Georgia,serif;font-size:22px;font-weight:600;letter-spacing:0.01em;line-height:1.25;">Your cookie choices</h2>' +
        '<p style="margin:0;color:rgba(23,34,46,0.76);font-size:13px;line-height:1.65;">Essential cookies keep FirmExpo secure and working, including form protection and remembering this choice. With your permission, Google Analytics cookies help us understand how visitors use the site and improve it.</p>' +
        currentText +
        '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:4px;">' +
          '<button type="button" data-cookie-deny style="' + secondaryButtonStyle + '">Deny</button>' +
          '<button type="button" data-cookie-customize style="' + secondaryButtonStyle + '">Customize</button>' +
          '<button type="button" data-cookie-accept style="' + primaryButtonStyle + '">Accept</button>' +
        "</div>" +
        '<p style="margin:0;color:rgba(23,34,46,0.56);font-size:10px;line-height:1.55;">To change this choice later, clear this site&#39;s cookies in your browser.</p>';
    }
    root.appendChild(banner);
    var closeButton = banner.querySelector("[data-cookie-close]");
    if (closeButton) closeButton.addEventListener("click", function () { render(readChoice(), false); });
    var backButton = banner.querySelector("[data-cookie-back]");
    if (backButton) backButton.addEventListener("click", function () { render(choice, true); });
    var saveButton = banner.querySelector("[data-cookie-save]");
    if (saveButton) {
      saveButton.addEventListener("click", function () {
        var analyticsInput = banner.querySelector("[data-cookie-analytics]");
        var nextChoice = analyticsInput && analyticsInput.checked ? config.accepted : config.essential;
        writeChoice(nextChoice);
        applyChoice(nextChoice);
        render(nextChoice, false);
      });
    }
    var denyButton = banner.querySelector("[data-cookie-deny]");
    if (denyButton) {
      denyButton.addEventListener("click", function () {
        writeChoice(config.essential);
        applyChoice(config.essential);
        render(config.essential, false);
      });
    }
    var customizeButton = banner.querySelector("[data-cookie-customize]");
    if (customizeButton) {
      customizeButton.addEventListener("click", function () {
        render(choice, true, "customize", choice === config.accepted);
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
