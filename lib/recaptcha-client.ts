import type { RecaptchaAction } from "./recaptcha-actions";

type Grecaptcha = {
  ready: (callback: () => void) => void;
  execute: (
    siteKey: string,
    options: { action: string },
  ) => Promise<string>;
};

type RecaptchaWindow = Window & {
  grecaptcha?: Grecaptcha;
};

let scriptPromise: Promise<void> | null = null;

function loadRecaptchaScript(siteKey: string): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("reCAPTCHA can only load in a browser."));
  }
  const recaptchaWindow = window as RecaptchaWindow;
  if (recaptchaWindow.grecaptcha?.ready) {
    return Promise.resolve();
  }
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="google.com/recaptcha/api.js"]',
    );
    if (existing) {
      if (recaptchaWindow.grecaptcha?.ready) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptPromise = null;
          reject(
            new Error(
              "Could not load reCAPTCHA. Check your connection and try again.",
            ),
          );
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(
      siteKey,
    )}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(
        new Error(
          "Could not load reCAPTCHA. Check your connection and try again.",
        ),
      );
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export async function executeRecaptcha(
  siteKey: string,
  action: RecaptchaAction,
): Promise<string> {
  if (!siteKey) {
    throw new Error(
      "Form protection is not configured right now. Please try again later.",
    );
  }
  if (typeof window === "undefined") {
    throw new Error("reCAPTCHA can only run in a browser.");
  }

  await loadRecaptchaScript(siteKey);
  const recaptcha = (window as RecaptchaWindow).grecaptcha;
  if (!recaptcha) {
    throw new Error(
      "Could not load reCAPTCHA. Check your connection and try again.",
    );
  }

  return new Promise<string>((resolve, reject) => {
    recaptcha.ready(() => {
      recaptcha
        .execute(siteKey, { action })
        .then((token) => {
          if (!token) {
            reject(
              new Error(
                "We couldn't verify that you're human. Please try again.",
              ),
            );
            return;
          }
          resolve(token);
        })
        .catch(() => {
          reject(
            new Error(
              "We couldn't verify that you're human. Please try again.",
            ),
          );
        });
    });
  });
}
