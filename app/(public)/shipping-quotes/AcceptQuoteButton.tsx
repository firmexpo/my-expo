"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import styles from "./shipping-quotes.module.css";

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (typeof data.error === "string" && data.error) return data.error;
  } catch {
    // Ignore malformed error payloads.
  }
  return "Unable to accept the carrier quote right now. Please try again.";
}

export default function AcceptQuoteButton({
  token,
  offerId,
  companyName,
  priceLabel,
  recaptchaSiteKey,
}: {
  token: string;
  offerId: string;
  companyName: string;
  priceLabel: string;
  recaptchaSiteKey: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleAccept() {
    if (pending) return;
    const confirmed = window.confirm(
      `Accept the quote from ${companyName} for ${priceLabel}? Other open quotes will be closed and you will see the carrier's contact details.`,
    );
    if (!confirmed) return;

    setPending(true);
    setError("");
    try {
      const recaptchaToken = await executeRecaptcha(
        recaptchaSiteKey,
        RECAPTCHA_ACTIONS.acceptQuote,
      );
      const response = await fetch(
        `/api/shipping-quotes/${encodeURIComponent(token)}/accept`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offerId, recaptchaToken }),
        },
      );
      if (!response.ok) {
        throw new Error(await readError(response));
      }
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to accept the carrier quote right now. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <div className={styles.offerActions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => void handleAccept()}
          disabled={pending}
        >
          {pending ? "Accepting…" : "Accept this quote"}
        </button>
      </div>
      {error ? (
        <p className={styles.acceptError} role="alert">
          {error}
        </p>
      ) : null}
      <p className={styles.captchaNote}>
        Protected by reCAPTCHA. Google&apos;s{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noreferrer"
        >
          Terms of Service
        </a>{" "}
        apply.
      </p>
    </div>
  );
}
