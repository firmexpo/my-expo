"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  SaveIcon,
  SparkIcon,
} from "./AdminIcons";
import styles from "../admin.module.css";
import carrierStyles from "./CarrierEditor.module.css";
import dealerStyles from "./DealershipManager.module.css";
import ImageUploader from "./ImageUploader";
import { createCarrier, updateCarrier } from "../lib/carrier-api";
import {
  CARRIER_COVERAGE_RANGES,
  CARRIER_COVERAGE_RANGE_LABELS,
  CARRIER_COVERAGE_REGIONS,
  CARRIER_COVERAGE_REGION_LABELS,
  CARRIER_LIMITS,
  CARRIER_SAMPLE_INPUT,
  CARRIER_VISIBILITY_FIELDS,
  CARRIER_VISIBILITY_LABELS,
  cleanCarrierList,
  defaultCarrierVisibility,
  normalizeCarrierCountries,
  normalizeCarrierCoverageRegions,
  normalizeCarrierVisibility,
  toPublicCarrier,
  type CarrierCoverageRange,
  type CarrierCoverageRegion,
  type CarrierInput,
  type CarrierRecord,
  type CarrierStatus,
  type CarrierVisibility,
  type CarrierVisibilityField,
} from "@/lib/carriers";
import CarrierCard from "@/components/CarrierCard";
import { listCountries } from "@/lib/countries";

type CarrierFormState = {
  name: string;
  status: CarrierStatus;
  coverageRange: CarrierCoverageRange;
  coverageRegions: CarrierCoverageRegion[];
  coverageCountries: string[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  logoUrl: string;
  coverImageUrl: string;
  servicesText: string;
  visibility: CarrierVisibility;
};

function emptyForm(): CarrierFormState {
  return {
    name: "",
    status: "draft",
    coverageRange: "worldwide",
    coverageRegions: [],
    coverageCountries: [],
    contactName: "",
    contactRole: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    description: "",
    logoUrl: "",
    coverImageUrl: "",
    servicesText: "",
    visibility: defaultCarrierVisibility(),
  };
}

function formFromRecord(carrier: CarrierRecord): CarrierFormState {
  return {
    name: carrier.name,
    status: carrier.status,
    coverageRange: carrier.coverageRange,
    coverageRegions: normalizeCarrierCoverageRegions(
      carrier.coverageRegions,
    ),
    coverageCountries: normalizeCarrierCountries(carrier.coverageCountries),
    contactName: carrier.contactName,
    contactRole: carrier.contactRole,
    email: carrier.email,
    phone: carrier.phone,
    website: carrier.website,
    address: carrier.address,
    description: carrier.description,
    logoUrl: carrier.logoUrl,
    coverImageUrl: carrier.coverImageUrl,
    servicesText: carrier.services.join(", "),
    visibility: normalizeCarrierVisibility(carrier.visibility),
  };
}

function formFromSample(): CarrierFormState {
  const sample = CARRIER_SAMPLE_INPUT;
  return {
    name: sample.name,
    status: sample.status,
    coverageRange: sample.coverageRange,
    coverageRegions: sample.coverageRegions,
    coverageCountries: sample.coverageCountries,
    contactName: sample.contactName,
    contactRole: sample.contactRole,
    email: sample.email,
    phone: sample.phone,
    website: sample.website,
    address: sample.address,
    description: sample.description,
    logoUrl: sample.logoUrl,
    coverImageUrl: sample.coverImageUrl,
    servicesText: sample.services.join(", "),
    visibility: { ...sample.visibility },
  };
}

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function splitCommaList(value: string): string[] {
  return value.split(/[,\n]/);
}

function VisibilityToggle({
  field,
  checked,
  onChange,
}: {
  field: CarrierVisibilityField;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const label = CARRIER_VISIBILITY_LABELS[field];
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${label} on the public card`}
      className={`${dealerStyles.toggle} ${
        checked ? dealerStyles.toggleOn : dealerStyles.toggleOff
      }`}
      onClick={() => onChange(!checked)}
      title={
        checked
          ? "Shown on the public card — click to hide"
          : "Hidden from the public card — click to show"
      }
    >
      {checked ? <EyeIcon /> : <EyeOffIcon />}
      {checked ? "Shown" : "Hidden"}
    </button>
  );
}

export default function CarrierEditor({
  carrier,
  startWithSample = false,
  onCancel,
  onSaved,
}: {
  carrier: CarrierRecord | null;
  startWithSample?: boolean;
  onCancel: () => void;
  onSaved: (carrier: CarrierRecord, created: boolean) => void;
}) {
  const isNew = carrier === null;
  const [form, setForm] = useState<CarrierFormState>(() =>
    carrier
      ? formFromRecord(carrier)
      : startWithSample
        ? formFromSample()
        : emptyForm(),
  );
  const [countrySearch, setCountrySearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const allCountries = useMemo(() => listCountries(), []);
  const selectedCountrySet = useMemo(
    () => new Set(form.coverageCountries),
    [form.coverageCountries],
  );
  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return allCountries;
    return allCountries.filter((country) =>
      `${country.name} ${country.code}`.toLowerCase().includes(query),
    );
  }, [allCountries, countrySearch]);

  function patch(next: Partial<CarrierFormState>) {
    setForm((current) => ({ ...current, ...next }));
    if (error) setError("");
  }

  function setName(value: string) {
    patch({ name: value });
  }

  function setVisibility(field: CarrierVisibilityField, value: boolean) {
    setForm((current) => ({
      ...current,
      visibility: { ...current.visibility, [field]: value },
    }));
    if (error) setError("");
  }

  function toggleCoverageRegion(region: CarrierCoverageRegion, checked: boolean) {
    setForm((current) => {
      const selected = new Set(current.coverageRegions);
      if (checked) selected.add(region);
      else selected.delete(region);
      return {
        ...current,
        coverageRegions: CARRIER_COVERAGE_REGIONS.filter((item) =>
          selected.has(item),
        ),
      };
    });
    if (error) setError("");
  }

  function toggleCountry(code: string, checked: boolean) {
    setForm((current) => {
      const selected = new Set(current.coverageCountries);
      if (checked) selected.add(code);
      else selected.delete(code);
      return {
        ...current,
        coverageCountries: normalizeCarrierCountries(Array.from(selected)),
      };
    });
    if (error) setError("");
  }

  function removeCountry(code: string) {
    toggleCountry(code, false);
  }

  function showAllFields() {
    setForm((current) => ({
      ...current,
      visibility: defaultCarrierVisibility(),
    }));
  }

  function loadSample() {
    setForm(formFromSample());
    setError("");
  }

  const parsedServices = useMemo(
    () =>
      cleanCarrierList(splitCommaList(form.servicesText), {
        maxItems: CARRIER_LIMITS.maxServices,
        maxLength: CARRIER_LIMITS.serviceLength,
      }),
    [form.servicesText],
  );

  const previewCarrier = useMemo(() => {
    const previewRecord: CarrierRecord = {
      id: carrier?.id ?? "preview",
      name: form.name.trim() || "Carrier name",
      status: form.status,
      coverageRange: form.coverageRange,
      coverageRegions: form.coverageRegions,
      coverageCountries: form.coverageCountries,
      contactName: form.contactName,
      contactRole: form.contactRole,
      email: form.email,
      phone: form.phone,
      website: form.website,
      address: form.address,
      description: form.description,
      services: parsedServices,
      logoUrl: form.logoUrl,
      coverImageUrl: form.coverImageUrl,
      visibility: form.visibility,
      createdAt: carrier?.createdAt ?? "",
      updatedAt: carrier?.updatedAt ?? "",
    };
    return toPublicCarrier(previewRecord);
  }, [carrier, form, parsedServices]);

  function buildInput(): CarrierInput {
    return {
      name: form.name.trim(),
      status: form.status,
      coverageRange: form.coverageRange,
      coverageRegions:
        form.coverageRange === "selected_region" ? form.coverageRegions : [],
      coverageCountries:
        form.coverageRange === "selected_region"
          ? normalizeCarrierCountries(form.coverageCountries)
          : [],
      contactName: form.contactName.trim(),
      contactRole: form.contactRole.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      website: form.website.trim(),
      address: form.address.trim(),
      description: form.description.trim(),
      services: parsedServices,
      logoUrl: form.logoUrl.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
      visibility: normalizeCarrierVisibility(form.visibility),
    };
  }

  async function handleSave() {
    if (saving) return;
    setError("");

    if (!form.name.trim()) {
      setError("Add a carrier name.");
      return;
    }
    if (
      form.coverageRange === "selected_region" &&
      form.coverageRegions.length === 0 &&
      form.coverageCountries.length === 0
    ) {
      setError("Select at least one region or country the carrier serves.");
      return;
    }

    setSaving(true);
    try {
      const input = buildInput();
      const saved = carrier
        ? await updateCarrier(carrier.id, input)
        : await createCarrier(input);
      onSaved(saved, isNew);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setSaving(false);
    }
  }

  const shownCount = CARRIER_VISIBILITY_FIELDS.filter(
    (field) => form.visibility[field],
  ).length;
  const totalFields = CARRIER_VISIBILITY_FIELDS.length;

  return (
    <div className={styles.summitEditor}>
      <div className={styles.summitEditorTop}>
        <div className={styles.summitEditorHeading}>
          <button
            type="button"
            className={styles.summitEditorBack}
            onClick={onCancel}
            aria-label="Back to shipping carriers"
            disabled={saving}
          >
            <ArrowRightIcon />
          </button>
          <div>
            <p className={styles.eyebrow}>Shipping carrier directory</p>
            <h1 className={styles.summitEditorTitle}>
              {isNew ? "New carrier" : form.name || carrier.name}
            </h1>
            <p className={styles.summitEditorPath}>
              {isNew
                ? "Create a carrier profile and choose what is public"
                : "Edit carrier details and per-field public visibility"}
            </p>
          </div>
        </div>
        <div className={styles.summitEditorActions}>
          <button
            type="button"
            className={styles.buttonSecondary}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <SaveIcon />
            {saving ? "Saving…" : isNew ? "Create carrier" : "Save changes"}
          </button>
        </div>
      </div>

      {error ? (
        <p className={styles.pbNoticeError} role="alert">
          {error}
        </p>
      ) : null}

      <div className={dealerStyles.editorGrid}>
        <div className={dealerStyles.formColumn}>
          <section className={styles.summitFormPanel}>
            <div className={dealerStyles.panelHead}>
              <div>
                <h2 className={styles.summitPanelTitle}>Carrier identity</h2>
                <p className={styles.summitPanelHint}>
                  The carrier name is always shown while the carrier is
                  public. Toggle each other field to show or hide it.
                </p>
              </div>
              {isNew ? (
                <button
                  type="button"
                  className={styles.summitInlineButton}
                  onClick={loadSample}
                  disabled={saving}
                  title="Fill the form with a sample shipping carrier profile"
                >
                  <SparkIcon />
                  Load sample carrier
                </button>
              ) : null}
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-name">Company name</label>
                  <span className={dealerStyles.alwaysShown}>Always shown</span>
                </div>
                <input
                  id="carrier-name"
                  className={styles.summitInput}
                  value={form.name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Meridian Freight Group"
                  maxLength={CARRIER_LIMITS.name}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  The company name shown as the card heading and profile title.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-coverage-range">
                    Coverage / regions
                  </label>
                  <VisibilityToggle
                    field="coverageRange"
                    checked={form.visibility.coverageRange}
                    onChange={(next) => setVisibility("coverageRange", next)}
                  />
                </div>
                <select
                  id="carrier-coverage-range"
                  className={styles.summitSelect}
                  value={form.coverageRange}
                  onChange={(event) =>
                    patch({
                      coverageRange: event.target.value as CarrierCoverageRange,
                    })
                  }
                  disabled={saving}
                >
                  {CARRIER_COVERAGE_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {CARRIER_COVERAGE_RANGE_LABELS[range]}
                    </option>
                  ))}
                </select>
                <span className={styles.summitFieldHint}>
                  Choose whether the carrier serves customers worldwide or in
                  selected regions and countries.
                </span>
                {form.coverageRange === "selected_region" ? (
                  <>
                    <fieldset className={dealerStyles.regionPicker}>
                      <legend>Regions served (optional)</legend>
                      <div className={dealerStyles.regionGrid}>
                        {CARRIER_COVERAGE_REGIONS.map((region) => {
                          const checked = form.coverageRegions.includes(region);
                          return (
                            <label
                              key={region}
                              className={`${dealerStyles.regionOption} ${
                                checked ? dealerStyles.regionOptionChecked : ""
                              }`}
                            >
                              <input
                                type="checkbox"
                                name="carrier-coverage-regions"
                                value={region}
                                checked={checked}
                                onChange={(event) =>
                                  toggleCoverageRegion(
                                    region,
                                    event.target.checked,
                                  )
                                }
                                disabled={saving}
                              />
                              <span>
                                {CARRIER_COVERAGE_REGION_LABELS[region]}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <span className={styles.summitFieldHint}>
                        Optional broad regions. Use countries below when you
                        want to name specific markets.
                      </span>
                    </fieldset>

                    <fieldset className={carrierStyles.countryPicker}>
                      <legend>
                        Countries served ({form.coverageCountries.length})
                      </legend>
                      {form.coverageCountries.length > 0 ? (
                        <div className={carrierStyles.countryChips}>
                          {form.coverageCountries.map((code) => {
                            const label =
                              allCountries.find(
                                (country) => country.code === code,
                              )?.name ?? code;
                            return (
                              <button
                                key={code}
                                type="button"
                                className={carrierStyles.countryChip}
                                onClick={() => removeCountry(code)}
                                aria-label={`Remove ${label}`}
                                disabled={saving}
                              >
                                {label}
                                <span aria-hidden="true">×</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                      <label
                        className={carrierStyles.countrySearchLabel}
                        htmlFor="carrier-country-search"
                      >
                        Search countries
                        <input
                          id="carrier-country-search"
                          className={`${styles.summitInput} ${carrierStyles.countrySearchInput}`}
                          type="search"
                          value={countrySearch}
                          onChange={(event) =>
                            setCountrySearch(event.target.value)
                          }
                          placeholder="United States, Canada, Mexico..."
                          disabled={saving}
                        />
                      </label>
                      <div
                        className={carrierStyles.countryList}
                        role="group"
                        aria-label="Countries served"
                      >
                        {filteredCountries.length ? (
                          filteredCountries.map((country) => {
                            const checked = selectedCountrySet.has(
                              country.code,
                            );
                            return (
                              <label
                                key={country.code}
                                className={`${carrierStyles.countryOption} ${
                                  checked
                                    ? carrierStyles.countryOptionChecked
                                    : ""
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  name="carrier-coverage-countries"
                                  value={country.code}
                                  checked={checked}
                                  onChange={(event) =>
                                    toggleCountry(
                                      country.code,
                                      event.target.checked,
                                    )
                                  }
                                  disabled={saving}
                                />
                                <span>{country.name}</span>
                              </label>
                            );
                          })
                        ) : (
                          <span className={carrierStyles.countryEmpty}>
                            No countries match “{countrySearch.trim()}”.
                          </span>
                        )}
                      </div>
                      <span className={styles.summitFieldHint}>
                        Select the countries this carrier serves, such as the
                        United States, Canada, or Mexico. Select at least one
                        region or country when coverage is not worldwide.
                      </span>
                    </fieldset>
                  </>
                ) : null}
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-contact-name">Contact person</label>
                  <VisibilityToggle
                    field="contactName"
                    checked={form.visibility.contactName}
                    onChange={(next) => setVisibility("contactName", next)}
                  />
                </div>
                <input
                  id="carrier-contact-name"
                  className={styles.summitInput}
                  value={form.contactName}
                  onChange={(event) =>
                    patch({ contactName: event.target.value })
                  }
                  placeholder="Jordan Ellis"
                  maxLength={CARRIER_LIMITS.contactName}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  The person shippers should ask for. Leave blank if not
                  needed.
                </span>
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-contact-role">Role / title</label>
                  <VisibilityToggle
                    field="contactRole"
                    checked={form.visibility.contactRole}
                    onChange={(next) => setVisibility("contactRole", next)}
                  />
                </div>
                <input
                  id="carrier-contact-role"
                  className={styles.summitInput}
                  value={form.contactRole}
                  onChange={(event) =>
                    patch({ contactRole: event.target.value })
                  }
                  placeholder="Commercial Manager"
                  maxLength={CARRIER_LIMITS.contactRole}
                  disabled={saving}
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-description">Description</label>
                  <VisibilityToggle
                    field="description"
                    checked={form.visibility.description}
                    onChange={(next) => setVisibility("description", next)}
                  />
                </div>
                <textarea
                  id="carrier-description"
                  className={styles.summitTextarea}
                  value={form.description}
                  onChange={(event) =>
                    patch({ description: event.target.value })
                  }
                  placeholder="What services the carrier provides, where it operates, and who it helps."
                  maxLength={CARRIER_LIMITS.description}
                  rows={3}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Public card summary.{" "}
                  {form.description.length.toLocaleString("en-US")} /{" "}
                  {CARRIER_LIMITS.description.toLocaleString("en-US")}{" "}
                  characters.
                </span>
              </div>
            </div>
          </section>

          <section className={styles.summitFormPanel}>
            <div className={dealerStyles.panelHead}>
              <div>
                <h2 className={styles.summitPanelTitle}>Services offered</h2>
                <p className={styles.summitPanelHint}>
                  Shipping, freight, warehousing, customs, and logistics
                  services the carrier provides. Separate services with commas
                  or new lines.
                </p>
              </div>
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-services">Services</label>
                  <VisibilityToggle
                    field="services"
                    checked={form.visibility.services}
                    onChange={(next) => setVisibility("services", next)}
                  />
                </div>
                <textarea
                  id="carrier-services"
                  className={`${styles.summitTextarea} ${dealerStyles.tallTextarea}`}
                  value={form.servicesText}
                  onChange={(event) =>
                    patch({ servicesText: event.target.value })
                  }
                  placeholder={
                    "Ocean freight, Air freight, Road freight\nCustoms brokerage, Warehousing & distribution"
                  }
                  rows={4}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  {parsedServices.length} service
                  {parsedServices.length === 1 ? "" : "s"} entered. Shown as
                  service chips on the public card and profile.
                </span>
              </div>
            </div>
          </section>

          <section className={styles.summitFormPanel}>
            <div className={dealerStyles.panelHead}>
              <div>
                <h2 className={styles.summitPanelTitle}>
                  Contact &amp; location
                </h2>
                <p className={styles.summitPanelHint}>
                  Hidden fields are removed before the public page is sent to
                  visitors, not just visually covered.
                </p>
              </div>
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-email">Email</label>
                  <VisibilityToggle
                    field="email"
                    checked={form.visibility.email}
                    onChange={(next) => setVisibility("email", next)}
                  />
                </div>
                <input
                  id="carrier-email"
                  className={styles.summitInput}
                  type="email"
                  value={form.email}
                  onChange={(event) => patch({ email: event.target.value })}
                  placeholder="operations@meridianfreight.example"
                  maxLength={CARRIER_LIMITS.email}
                  disabled={saving}
                />
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-phone">Phone / WhatsApp</label>
                  <VisibilityToggle
                    field="phone"
                    checked={form.visibility.phone}
                    onChange={(next) => setVisibility("phone", next)}
                  />
                </div>
                <input
                  id="carrier-phone"
                  className={styles.summitInput}
                  type="tel"
                  value={form.phone}
                  onChange={(event) => patch({ phone: event.target.value })}
                  placeholder="+1 555 0142"
                  maxLength={CARRIER_LIMITS.phone}
                  disabled={saving}
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-website">Website</label>
                  <VisibilityToggle
                    field="website"
                    checked={form.visibility.website}
                    onChange={(next) => setVisibility("website", next)}
                  />
                </div>
                <input
                  id="carrier-website"
                  className={styles.summitInput}
                  inputMode="url"
                  value={form.website}
                  onChange={(event) => patch({ website: event.target.value })}
                  placeholder="https://www.meridianfreight.example"
                  maxLength={CARRIER_LIMITS.website}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Use a full URL or leave blank. Missing https:// is added when
                  saved.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-address">Address</label>
                  <VisibilityToggle
                    field="address"
                    checked={form.visibility.address}
                    onChange={(next) => setVisibility("address", next)}
                  />
                </div>
                <textarea
                  id="carrier-address"
                  className={styles.summitTextarea}
                  value={form.address}
                  onChange={(event) => patch({ address: event.target.value })}
                  placeholder="1200 Harbor Way, Rotterdam, Netherlands"
                  maxLength={CARRIER_LIMITS.address}
                  rows={2}
                  disabled={saving}
                />
              </div>
            </div>
          </section>

          <section className={styles.summitFormPanel}>
            <div className={dealerStyles.panelHead}>
              <div>
                <h2 className={styles.summitPanelTitle}>Images</h2>
                <p className={styles.summitPanelHint}>
                  Optional. Choose from the file library, upload an image, or
                  paste a URL or site path. Without a cover, the card uses a
                  branded monogram banner.
                </p>
              </div>
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-logo">Logo</label>
                  <VisibilityToggle
                    field="logoUrl"
                    checked={form.visibility.logoUrl}
                    onChange={(next) => setVisibility("logoUrl", next)}
                  />
                </div>
                <ImageUploader
                  name="logoUrl"
                  id="carrier-logo"
                  value={form.logoUrl}
                  onChange={(next) => patch({ logoUrl: next })}
                  folder="carriers"
                  aspect="square"
                  maxLength={CARRIER_LIMITS.logoUrl}
                  disabled={saving}
                  hint="Wide or square logos work best on a light background. Choose from the library, upload an image, or paste a URL."
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="carrier-cover">Cover image</label>
                  <VisibilityToggle
                    field="coverImageUrl"
                    checked={form.visibility.coverImageUrl}
                    onChange={(next) => setVisibility("coverImageUrl", next)}
                  />
                </div>
                <ImageUploader
                  name="coverImageUrl"
                  id="carrier-cover"
                  value={form.coverImageUrl}
                  onChange={(next) => patch({ coverImageUrl: next })}
                  folder="carriers"
                  maxLength={CARRIER_LIMITS.coverImageUrl}
                  disabled={saving}
                  hint="Wide banner image. Shown above the carrier identity. Choose from the library, upload an image, or paste a URL."
                />
              </div>
            </div>
          </section>
        </div>

        <aside className={dealerStyles.previewColumn}>
          <section
            className={`${styles.summitFormPanel} ${dealerStyles.publishPanel}`}
            aria-labelledby="carrier-publishing-title"
          >
            <div className={dealerStyles.publishHeader}>
              <div>
                <h2
                  id="carrier-publishing-title"
                  className={styles.summitPanelTitle}
                >
                  Publishing
                </h2>
                <p className={dealerStyles.publishHint}>
                  Draft stays private in B-Administrator. Public appears in the
                  FirmExpo shipping carrier directory with only the fields
                  toggled shown.
                </p>
              </div>
            </div>

            <div className={dealerStyles.field}>
              <label
                className={styles.summitFieldLabel}
                htmlFor="carrier-status"
              >
                Public status
              </label>
              <select
                id="carrier-status"
                className={styles.summitSelect}
                value={form.status}
                onChange={(event) =>
                  patch({ status: event.target.value as CarrierStatus })
                }
                disabled={saving}
              >
                <option value="draft">Draft — hidden from the directory</option>
                <option value="public">Public — listed in /carriers</option>
              </select>
            </div>

            <div className={dealerStyles.visibilityBar}>
              <span className={dealerStyles.visibilityCount}>
                <EyeIcon />
                {shownCount} of {totalFields} fields allowed
              </span>
              <button
                type="button"
                className={styles.summitInlineButton}
                onClick={showAllFields}
                disabled={saving || shownCount === totalFields}
              >
                Show all
              </button>
            </div>
          </section>

          <section
            className={dealerStyles.previewPanel}
            aria-labelledby="carrier-preview-title"
          >
            <div className={dealerStyles.previewHead}>
              <div>
                <p className={dealerStyles.previewKicker}>Live preview</p>
                <h2
                  id="carrier-preview-title"
                  className={dealerStyles.previewTitle}
                >
                  Public card
                </h2>
              </div>
              <span className={dealerStyles.previewBadge}>
                {form.status === "public" ? "Public" : "Draft preview"}
              </span>
            </div>
            <div className={dealerStyles.previewStage}>
              <div className={dealerStyles.previewCardWrap}>
                <CarrierCard carrier={previewCarrier} />
              </div>
            </div>
            <p className={dealerStyles.previewNote}>
              This preview uses the same card component as `/carriers`.
              Hidden fields are omitted from the public payload entirely.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
