"use client";

import Link from "next/link";
import { useState } from "react";
import {
  SHIPPING_QUOTE_CURRENCIES,
  SHIPPING_QUOTE_LIMITS,
  type PublicCarrierOption,
} from "@/lib/shipping-quotes";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import styles from "./shipping-quotes.module.css";

type OfferFormState = {
  carrierId: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  amount: string;
  currency: string;
  transitDays: string;
  validUntil: string;
  details: string;
  website: string;
};

function initialForm(initialCarrierId: string): OfferFormState {
  return {
    carrierId: initialCarrierId,
    companyName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    amount: "",
    currency: "USD",
    transitDays: "",
    validUntil: "",
    details: "",
    website: "",
  };
}

function numberOrNull(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (typeof data.error === "string" && data.error) return data.error;
  } catch {
    // Ignore malformed error payloads.
  }
  return "Unable to submit the carrier quote right now. Please try again.";
}

export default function CarrierOfferForm({
  reference,
  carriers,
  initialCarrierId = "",
  recaptchaSiteKey,
}: {
  reference: string;
  carriers: PublicCarrierOption[];
  initialCarrierId?: string;
  recaptchaSiteKey: string;
}) {
  const validInitialCarrier = carriers.some(
    (carrier) => carrier.id === initialCarrierId,
  )
    ? initialCarrierId
    : "";
  const [form, setForm] = useState<OfferFormState>(() =>
    initialForm(validInitialCarrier),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const selectedCarrier =
    carriers.find((carrier) => carrier.id === form.carrierId) ?? null;

  function update<K extends keyof OfferFormState>(
    key: K,
    value: OfferFormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError("");

    const payload = {
      reference,
      carrierId: form.carrierId || null,
      companyName: selectedCarrier ? selectedCarrier.name : form.companyName.trim(),
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      amount: numberOrNull(form.amount),
      currency: form.currency,
      transitDays: numberOrNull(form.transitDays),
      validUntil: form.validUntil || null,
      details: form.details.trim(),
      website: form.website,
    };

    try {
      const recaptchaToken = await executeRecaptcha(
        recaptchaSiteKey,
        RECAPTCHA_ACTIONS.carrierOffer,
      );
      const response = await fetch("/api/shipping-quotes/carrier-offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, recaptchaToken }),
      });
      if (!response.ok) {
        throw new Error(await readError(response));
      }
      const data = (await response.json()) as { ok?: boolean };
      if (!data.ok) {
        throw new Error(
          "Unable to submit the carrier quote right now. Please try again.",
        );
      }
      setSubmitted(true);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to submit the carrier quote right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className={`${styles.card} ${styles.successCard}`} role="status">
        <p className={styles.eyebrow}>Quote submitted</p>
        <h2 className={styles.successTitle}>
          Your rate for {reference} is with our team.
        </h2>
        <p className={styles.successText}>
          FirmExpo reviews every carrier offer before releasing it to the
          shipper. If the quote is approved, the shipper will see your rate,
          transit time, service details, and contact information on their
          private comparison page.
        </p>
        <span className={styles.referenceBox}>Shipment: {reference}</span>
        <div className={styles.successActions}>
          <Link
            href="/shipping-quotes/carriers"
            className={styles.primaryButton}
          >
            Back to open shipments
          </Link>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setSubmitted(false);
              setForm(initialForm(validInitialCarrier));
              setError("");
            }}
          >
            Submit another quote
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className={`${styles.card} ${styles.form}`}
      onSubmit={handleSubmit}
      aria-label={`Submit a carrier quote for ${reference}`}
    >
      {error ? (
        <p
          className={styles.errorBanner}
          role="alert"
          style={{ margin: "20px 24px 0" }}
        >
          {error}
        </p>
      ) : null}

      <fieldset className={styles.formSection} disabled={submitting}>
        <legend className={styles.formLegend}>
          <span>Your carrier quote</span>
          <span className={styles.formStep}>Rate details</span>
        </legend>
        <p className={styles.formHint}>
          Use a directory listing or identify your company if you are not listed
          yet. Quotes stay pending until FirmExpo approves them for the shipper.
        </p>

        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label className={styles.label} htmlFor="offer-carrier">
              Carrier company
            </label>
            <select
              id="offer-carrier"
              className={styles.select}
              value={form.carrierId}
              onChange={(event) => update("carrierId", event.target.value)}
            >
              <option value="">My company is not listed in the directory</option>
              {carriers.map((carrier) => (
                <option key={carrier.id} value={carrier.id}>
                  {carrier.name}
                </option>
              ))}
            </select>
          </div>

          {selectedCarrier ? (
            <div className={`${styles.field} ${styles.fieldWide}`}>
              <span className={styles.label}>Quoting as</span>
              <div className={styles.cargoText}>
                {selectedCarrier.name} — listed in the FirmExpo carrier
                directory.
              </div>
            </div>
          ) : (
            <div className={`${styles.field} ${styles.fieldWide}`}>
              <label className={styles.label} htmlFor="offer-company-name">
                Company name
              </label>
              <input
                id="offer-company-name"
                className={styles.input}
                value={form.companyName}
                onChange={(event) =>
                  update("companyName", event.target.value)
                }
                maxLength={SHIPPING_QUOTE_LIMITS.companyName}
                autoComplete="organization"
                required
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-contact-name">
              Contact name
            </label>
            <input
              id="offer-contact-name"
              className={styles.input}
              value={form.contactName}
              onChange={(event) => update("contactName", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.contactName}
              autoComplete="name"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-contact-email">
              Contact email
            </label>
            <input
              id="offer-contact-email"
              className={styles.input}
              type="email"
              value={form.contactEmail}
              onChange={(event) =>
                update("contactEmail", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.email}
              autoComplete="email"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-contact-phone">
              Contact phone / WhatsApp{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="offer-contact-phone"
              className={styles.input}
              value={form.contactPhone}
              onChange={(event) =>
                update("contactPhone", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.phone}
              autoComplete="tel"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-amount">
              Total quote amount
            </label>
            <input
              id="offer-amount"
              className={styles.input}
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={form.amount}
              onChange={(event) => update("amount", event.target.value)}
              placeholder="4200.00"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-currency">
              Currency
            </label>
            <select
              id="offer-currency"
              className={styles.select}
              value={form.currency}
              onChange={(event) => update("currency", event.target.value)}
              required
            >
              {SHIPPING_QUOTE_CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-transit-days">
              Transit time (days){" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="offer-transit-days"
              className={styles.input}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={form.transitDays}
              onChange={(event) =>
                update("transitDays", event.target.value)
              }
              placeholder="18"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="offer-valid-until">
              Quote valid until{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="offer-valid-until"
              className={styles.input}
              type="date"
              value={form.validUntil}
              onChange={(event) => update("validUntil", event.target.value)}
            />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label className={styles.label} htmlFor="offer-details">
              Service details &amp; conditions{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              id="offer-details"
              className={styles.textarea}
              value={form.details}
              onChange={(event) => update("details", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.details}
              placeholder="What is included (freight, origin charges, customs, insurance, delivery), exclusions, routing, sailing or flight schedule, cutoff dates."
            />
          </div>
        </div>

        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="offer-website">Website</label>
          <input
            id="offer-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </div>
      </fieldset>

      <div className={styles.formFooter}>
        <p>
          By submitting, you confirm this rate is accurate for the shipment
          described. FirmExpo may contact you to verify details before sharing
          the quote with the shipper.
        </p>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={submitting}
        >
          {submitting ? "Submitting…" : "Submit rate for review"}
        </button>
      </div>
      <p className={styles.captchaNote}>
        This form is protected by reCAPTCHA. Google&apos;s{" "}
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
    </form>
  );
}
