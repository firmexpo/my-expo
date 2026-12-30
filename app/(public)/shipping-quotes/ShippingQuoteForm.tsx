"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { listCountries } from "@/lib/countries";
import {
  SHIPPING_QUOTE_LIMITS,
  SHIPPING_QUOTE_MODES,
  SHIPPING_QUOTE_MODE_LABELS,
  type PublicCarrierOption,
} from "@/lib/shipping-quotes";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import styles from "./shipping-quotes.module.css";

type FormState = {
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  mode: string;
  preferredCarrierId: string;
  originCountry: string;
  originCity: string;
  originPostalCode: string;
  destinationCountry: string;
  destinationCity: string;
  destinationPostalCode: string;
  cargoDescription: string;
  weightKg: string;
  volumeCbm: string;
  palletCount: string;
  incoterms: string;
  readyDate: string;
  targetDeliveryDate: string;
  notes: string;
  website: string;
};

type CreatedRequest = {
  reference: string;
  trackingPath: string;
};

function emptyForm(initialCarrierId: string): FormState {
  return {
    contactName: "",
    companyName: "",
    email: "",
    phone: "",
    mode: "OCEAN",
    preferredCarrierId: initialCarrierId,
    originCountry: "",
    originCity: "",
    originPostalCode: "",
    destinationCountry: "",
    destinationCity: "",
    destinationPostalCode: "",
    cargoDescription: "",
    weightKg: "",
    volumeCbm: "",
    palletCount: "",
    incoterms: "",
    readyDate: "",
    targetDeliveryDate: "",
    notes: "",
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
  return "Unable to submit the quote request right now. Please try again.";
}

export default function ShippingQuoteForm({
  carriers,
  initialCarrierId = "",
  recaptchaSiteKey,
}: {
  carriers: PublicCarrierOption[];
  initialCarrierId?: string;
  recaptchaSiteKey: string;
}) {
  const countries = useMemo(() => listCountries(), []);
  const initialCarrier = carriers.some(
    (carrier) => carrier.id === initialCarrierId,
  )
    ? initialCarrierId
    : "";
  const [form, setForm] = useState<FormState>(() => emptyForm(initialCarrier));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedRequest | null>(null);
  const [copied, setCopied] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError("");

    const payload = {
      contactName: form.contactName.trim(),
      companyName: form.companyName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      mode: form.mode,
      preferredCarrierId: form.preferredCarrierId || null,
      originCountry: form.originCountry,
      originCity: form.originCity.trim(),
      originPostalCode: form.originPostalCode.trim(),
      destinationCountry: form.destinationCountry,
      destinationCity: form.destinationCity.trim(),
      destinationPostalCode: form.destinationPostalCode.trim(),
      cargoDescription: form.cargoDescription.trim(),
      weightKg: numberOrNull(form.weightKg),
      volumeCbm: numberOrNull(form.volumeCbm),
      palletCount: numberOrNull(form.palletCount),
      incoterms: form.incoterms.trim(),
      readyDate: form.readyDate || null,
      targetDeliveryDate: form.targetDeliveryDate || null,
      notes: form.notes.trim(),
      website: form.website,
    };

    try {
      const recaptchaToken = await executeRecaptcha(
        recaptchaSiteKey,
        RECAPTCHA_ACTIONS.shippingQuoteRequest,
      );
      const response = await fetch("/api/shipping-quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, recaptchaToken }),
      });
      if (!response.ok) {
        throw new Error(await readError(response));
      }
      const data = (await response.json()) as {
        ok: boolean;
        data?: CreatedRequest;
      };
      if (!data.ok || !data.data) {
        throw new Error(
          "Unable to submit the quote request right now. Please try again.",
        );
      }
      setCreated(data.data);
      setCopied(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to submit the quote request right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyTrackingLink() {
    if (!created) return;
    try {
      const url = `${window.location.origin}${created.trackingPath}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  if (created) {
    return (
      <div className={`${styles.card} ${styles.successCard}`} role="status">
        <p className={styles.eyebrow}>Quote request received</p>
        <h2 className={styles.successTitle}>
          Your shipment is now open for carrier quotes.
        </h2>
        <p className={styles.successText}>
          We review each carrier quote before releasing it to you. Keep your
          private comparison link and reference code handy so you can check for
          new offers and accept the option that fits your shipment.
        </p>
        <span className={styles.referenceBox}>
          Reference: {created.reference}
        </span>
        <div className={styles.successActions}>
          <Link href={created.trackingPath} className={styles.primaryButton}>
            View quote comparison
          </Link>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => void copyTrackingLink()}
          >
            {copied ? "Link copied" : "Copy private link"}
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => {
              setCreated(null);
              setForm(emptyForm(initialCarrier));
              setError("");
            }}
          >
            Submit another request
          </button>
        </div>
        {copied ? (
          <span className={styles.copyStatus} role="status">
            Private comparison link copied to your clipboard.
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <form className={`${styles.card} ${styles.form}`} onSubmit={handleSubmit}>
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
          <span>Contact details</span>
          <span className={styles.formStep}>01 / Shipper</span>
        </legend>
        <p className={styles.formHint}>
          Only FirmExpo administrators see your contact details. Carriers do
          not receive your email or phone number from the open shipment board.
        </p>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-contact-name">
              Full name
            </label>
            <input
              id="quote-contact-name"
              className={styles.input}
              value={form.contactName}
              onChange={(event) => update("contactName", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.contactName}
              autoComplete="name"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-company">
              Company name <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-company"
              className={styles.input}
              value={form.companyName}
              onChange={(event) => update("companyName", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.companyName}
              autoComplete="organization"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-email">
              Email address
            </label>
            <input
              id="quote-email"
              className={styles.input}
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.email}
              autoComplete="email"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-phone">
              Phone / WhatsApp{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-phone"
              className={styles.input}
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.phone}
              autoComplete="tel"
            />
          </div>
        </div>
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="quote-website">Website</label>
          <input
            id="quote-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </div>
      </fieldset>

      <fieldset className={styles.formSection} disabled={submitting}>
        <legend className={styles.formLegend}>
          <span>Shipment route</span>
          <span className={styles.formStep}>02 / Route</span>
        </legend>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-mode">
              Freight mode
            </label>
            <select
              id="quote-mode"
              className={styles.select}
              value={form.mode}
              onChange={(event) => update("mode", event.target.value)}
              required
            >
              {SHIPPING_QUOTE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {SHIPPING_QUOTE_MODE_LABELS[mode]}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-carrier">
              Preferred carrier{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <select
              id="quote-carrier"
              className={styles.select}
              value={form.preferredCarrierId}
              onChange={(event) =>
                update("preferredCarrierId", event.target.value)
              }
            >
              <option value="">
                Any carrier — open to the marketplace
              </option>
              {carriers.map((carrier) => (
                <option key={carrier.id} value={carrier.id}>
                  {carrier.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className={styles.routeDivider}>Origin</p>
        <div className={styles.fieldGrid3}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-origin-country">
              Country
            </label>
            <select
              id="quote-origin-country"
              className={styles.select}
              value={form.originCountry}
              onChange={(event) =>
                update("originCountry", event.target.value)
              }
              required
            >
              <option value="">Select country</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-origin-city">
              City
            </label>
            <input
              id="quote-origin-city"
              className={styles.input}
              value={form.originCity}
              onChange={(event) => update("originCity", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.city}
              placeholder="Shanghai"
              autoComplete="address-level2"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-origin-postal">
              Postal code <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-origin-postal"
              className={styles.input}
              value={form.originPostalCode}
              onChange={(event) =>
                update("originPostalCode", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.postalCode}
              autoComplete="postal-code"
            />
          </div>
        </div>

        <p className={styles.routeDivider}>Destination</p>
        <div className={styles.fieldGrid3}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-dest-country">
              Country
            </label>
            <select
              id="quote-dest-country"
              className={styles.select}
              value={form.destinationCountry}
              onChange={(event) =>
                update("destinationCountry", event.target.value)
              }
              required
            >
              <option value="">Select country</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-dest-city">
              City
            </label>
            <input
              id="quote-dest-city"
              className={styles.input}
              value={form.destinationCity}
              onChange={(event) =>
                update("destinationCity", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.city}
              placeholder="Lagos"
              autoComplete="address-level2"
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-dest-postal">
              Postal code <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-dest-postal"
              className={styles.input}
              value={form.destinationPostalCode}
              onChange={(event) =>
                update("destinationPostalCode", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.postalCode}
              autoComplete="postal-code"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className={styles.formSection} disabled={submitting}>
        <legend className={styles.formLegend}>
          <span>Cargo &amp; timing</span>
          <span className={styles.formStep}>03 / Details</span>
        </legend>
        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label className={styles.label} htmlFor="quote-cargo">
              Cargo description
            </label>
            <textarea
              id="quote-cargo"
              className={styles.textarea}
              value={form.cargoDescription}
              onChange={(event) =>
                update("cargoDescription", event.target.value)
              }
              maxLength={SHIPPING_QUOTE_LIMITS.cargoDescription}
              placeholder="Commodity, packaging, dimensions, stackability, dangerous goods status, pickup and delivery needs."
              required
            />
          </div>
          <div className={styles.fieldGrid3} style={{ gridColumn: "1 / -1" }}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="quote-weight">
                Total weight (kg){" "}
                <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="quote-weight"
                className={styles.input}
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={form.weightKg}
                onChange={(event) => update("weightKg", event.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="quote-volume">
                Volume (CBM){" "}
                <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="quote-volume"
                className={styles.input}
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={form.volumeCbm}
                onChange={(event) => update("volumeCbm", event.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="quote-pallets">
                Pallets / packages{" "}
                <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="quote-pallets"
                className={styles.input}
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.palletCount}
                onChange={(event) =>
                  update("palletCount", event.target.value)
                }
              />
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-ready-date">
              Ready date <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-ready-date"
              className={styles.input}
              type="date"
              value={form.readyDate}
              onChange={(event) => update("readyDate", event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-target-date">
              Target delivery{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-target-date"
              className={styles.input}
              type="date"
              value={form.targetDeliveryDate}
              onChange={(event) =>
                update("targetDeliveryDate", event.target.value)
              }
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="quote-incoterms">
              Incoterms <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="quote-incoterms"
              className={styles.input}
              value={form.incoterms}
              onChange={(event) => update("incoterms", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.incoterms}
              placeholder="FOB, CIF, DAP, DDP…"
              list="quote-incoterms-list"
            />
            <datalist id="quote-incoterms-list">
              {["EXW", "FCA", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"].map(
                (term) => (
                  <option key={term} value={term} />
                ),
              )}
            </datalist>
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label className={styles.label} htmlFor="quote-notes">
              Additional notes{" "}
              <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              id="quote-notes"
              className={styles.textarea}
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              maxLength={SHIPPING_QUOTE_LIMITS.notes}
              placeholder="Pickup address, delivery constraints, customs requirements, insurance, or anything carriers should know."
            />
          </div>
        </div>
      </fieldset>

      <div className={styles.formFooter}>
        <p>
          Submitting opens your shipment to carriers on the quote desk. FirmExpo
          reviews every carrier offer before it appears on your private
          comparison page.
        </p>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={submitting}
        >
          {submitting ? "Submitting…" : "Submit quote request"}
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
