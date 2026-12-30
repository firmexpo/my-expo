"use client";

import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_ACCEPTED,
  COOKIE_CONSENT_COOKIE,
  COOKIE_CONSENT_ESSENTIAL,
  COOKIE_CONSENT_MAX_AGE_SECONDS,
  COOKIE_SETTINGS_EVENT,
  parseCookieConsentChoice,
  type CookieConsentChoice,
} from "@/lib/cookie-consent";
import styles from "./cookie-consent.module.css";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

type CookieConsentProps = {
  analyticsEnabled: boolean;
  measurementId: string;
  analyticsScriptUrl: string;
};

function readConsentCookie(): CookieConsentChoice | null {
  const prefix = `${COOKIE_CONSENT_COOKIE}=`;
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!match) return null;
  return parseCookieConsentChoice(
    decodeURIComponent(match.slice(prefix.length)),
  );
}

function writeConsentCookie(choice: CookieConsentChoice) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_CONSENT_COOKIE}=${choice}; Path=/; Max-Age=${COOKIE_CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

function expireCookie(name: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  if (window.location.hostname.includes(".")) {
    document.cookie = `${name}=; Path=/; Domain=${window.location.hostname}; Max-Age=0; SameSite=Lax${secure}`;
  }
}

function disableAnalytics(measurementId: string) {
  if (!measurementId) return;
  const analyticsWindow = window as unknown as Record<string, unknown>;
  analyticsWindow[`ga-disable-${measurementId}`] = true;
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (name && (name === "_ga" || name.startsWith("_ga_"))) {
      expireCookie(name);
    }
  }
}

function enableAnalytics(
  analyticsEnabled: boolean,
  measurementId: string,
  analyticsScriptUrl: string,
) {
  if (!analyticsEnabled || !measurementId || !analyticsScriptUrl) return;
  const analyticsWindow = window as AnalyticsWindow;
  const analyticsFlags = window as unknown as Record<string, unknown>;
  analyticsFlags[`ga-disable-${measurementId}`] = false;

  analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
  analyticsWindow.gtag =
    analyticsWindow.gtag ||
    function gtag(...args: unknown[]) {
      analyticsWindow.dataLayer?.push(args);
    };
  analyticsWindow.gtag("js", new Date());
  analyticsWindow.gtag("config", measurementId);

  if (!document.querySelector('script[data-firmexpo-analytics="true"]')) {
    const script = document.createElement("script");
    script.async = true;
    script.src = analyticsScriptUrl;
    script.dataset.firmexpoAnalytics = "true";
    document.head.appendChild(script);
  }
}

export default function CookieConsent({
  analyticsEnabled,
  measurementId,
  analyticsScriptUrl,
}: CookieConsentProps) {
  const [hydrated, setHydrated] = useState(false);
  const [choice, setChoice] = useState<CookieConsentChoice | null>(null);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    const stored = readConsentCookie();
    setChoice(stored);
    setBannerOpen(stored === null);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (choice === COOKIE_CONSENT_ACCEPTED) {
      enableAnalytics(analyticsEnabled, measurementId, analyticsScriptUrl);
    } else if (choice === COOKIE_CONSENT_ESSENTIAL) {
      disableAnalytics(measurementId);
    }
  }, [
    analyticsEnabled,
    analyticsScriptUrl,
    choice,
    hydrated,
    measurementId,
  ]);

  useEffect(() => {
    const openSettings = () => setBannerOpen(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    return () =>
      window.removeEventListener(COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  function choose(nextChoice: CookieConsentChoice) {
    writeConsentCookie(nextChoice);
    setChoice(nextChoice);
    setBannerOpen(false);
  }

  if (!hydrated) return null;

  if (bannerOpen) {
    return (
      <aside
        className={styles.banner}
        role="dialog"
        aria-modal={false}
        aria-labelledby="cookie-consent-title"
        aria-describedby="cookie-consent-description"
      >
        <div className={styles.bannerTop}>
          <span className={styles.kicker}>Privacy preferences</span>
          {choice ? (
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setBannerOpen(false)}
            >
              Close
            </button>
          ) : null}
        </div>
        <h2 id="cookie-consent-title" className={styles.title}>
          Your cookie choices
        </h2>
        <p id="cookie-consent-description" className={styles.copy}>
          Essential cookies keep FirmExpo secure and working, including form
          protection and remembering this choice. With your permission, Google
          Analytics cookies help us understand how visitors use the site and
          improve it.
        </p>
        {choice ? (
          <p className={styles.currentChoice}>
            Current choice:{" "}
            {choice === COOKIE_CONSENT_ACCEPTED
              ? "All cookies accepted"
              : "Essential cookies only"}
          </p>
        ) : null}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => choose(COOKIE_CONSENT_ESSENTIAL)}
          >
            Essential only
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => choose(COOKIE_CONSENT_ACCEPTED)}
          >
            Accept all cookies
          </button>
        </div>
        <p className={styles.finePrint}>
          You can change your choice at any time using the Cookie settings
          button.
        </p>
      </aside>
    );
  }

  if (!choice) return null;

  return (
    <button
      type="button"
      className={styles.settingsButton}
      onClick={() => setBannerOpen(true)}
      aria-label="Open cookie settings"
    >
      <span className={styles.settingsDot} aria-hidden="true" />
      Cookie settings
    </button>
  );
}
