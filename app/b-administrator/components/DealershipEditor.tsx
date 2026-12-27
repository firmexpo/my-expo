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
import dealerStyles from "./DealershipManager.module.css";
import { createDealer, updateDealer } from "../lib/dealer-api";
import {
  DEALER_LIMITS,
  DEALER_SAMPLE_INPUT,
  DEALER_SUPPLY_RANGES,
  DEALER_SUPPLY_RANGE_LABELS,
  DEALER_SUPPLY_REGIONS,
  DEALER_SUPPLY_REGION_LABELS,
  DEALER_VISIBILITY_FIELDS,
  DEALER_VISIBILITY_LABELS,
  cleanDealerList,
  defaultDealerVisibility,
  normalizeDealerSupplyRegions,
  normalizeDealerVisibility,
  toPublicDealer,
  type DealerInput,
  type DealerRecord,
  type DealerStatus,
  type DealerSupplyRange,
  type DealerSupplyRegion,
  type DealerVisibility,
  type DealerVisibilityField,
} from "@/lib/dealers";
import DealerCard from "@/components/DealerCard";

type DealerFormState = {
  name: string;
  companyName: string;
  status: DealerStatus;
  supplyRange: DealerSupplyRange;
  supplyRegions: DealerSupplyRegion[];
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  description: string;
  logoUrl: string;
  coverImageUrl: string;
  brandsText: string;
  categoriesText: string;
  highlightsText: string;
  visibility: DealerVisibility;
};

function emptyForm(): DealerFormState {
  return {
    name: "",
    companyName: "",
    status: "draft",
    supplyRange: "worldwide",
    supplyRegions: [],
    contactName: "",
    contactRole: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    description: "",
    logoUrl: "",
    coverImageUrl: "",
    brandsText: "",
    categoriesText: "",
    highlightsText: "",
    visibility: defaultDealerVisibility(),
  };
}

function formFromRecord(dealer: DealerRecord): DealerFormState {
  return {
    name: dealer.name,
    companyName: dealer.companyName,
    status: dealer.status,
    supplyRange: dealer.supplyRange,
    supplyRegions: normalizeDealerSupplyRegions(dealer.supplyRegions),
    contactName: dealer.contactName,
    contactRole: dealer.contactRole,
    email: dealer.email,
    phone: dealer.phone,
    website: dealer.website,
    address: dealer.address,
    description: dealer.description,
    logoUrl: dealer.logoUrl,
    coverImageUrl: dealer.coverImageUrl,
    brandsText: dealer.brands.join(", "),
    categoriesText: dealer.categories.join(", "),
    highlightsText: dealer.highlights.join("\n"),
    visibility: normalizeDealerVisibility(dealer.visibility),
  };
}

function formFromSample(): DealerFormState {
  const sample = DEALER_SAMPLE_INPUT;
  return {
    name: sample.name,
    companyName: sample.companyName,
    status: sample.status,
    supplyRange: sample.supplyRange,
    supplyRegions: sample.supplyRegions,
    contactName: sample.contactName,
    contactRole: sample.contactRole,
    email: sample.email,
    phone: sample.phone,
    website: sample.website,
    address: sample.address,
    description: sample.description,
    logoUrl: sample.logoUrl,
    coverImageUrl: sample.coverImageUrl,
    brandsText: sample.brands.join(", "),
    categoriesText: sample.categories.join(", "),
    highlightsText: sample.highlights.join("\n"),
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
  field: DealerVisibilityField;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const label = DEALER_VISIBILITY_LABELS[field];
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

export default function DealershipEditor({
  dealer,
  startWithSample = false,
  onCancel,
  onSaved,
}: {
  dealer: DealerRecord | null;
  startWithSample?: boolean;
  onCancel: () => void;
  onSaved: (dealer: DealerRecord, created: boolean) => void;
}) {
  const isNew = dealer === null;
  const [form, setForm] = useState<DealerFormState>(() =>
    dealer
      ? formFromRecord(dealer)
      : startWithSample
        ? formFromSample()
        : emptyForm(),
  );
  const [contactNameCustomized, setContactNameCustomized] = useState(
    Boolean(dealer) || startWithSample,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function patch(next: Partial<DealerFormState>) {
    setForm((current) => ({ ...current, ...next }));
    if (error) setError("");
  }

  function setName(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      contactName: contactNameCustomized ? current.contactName : value,
    }));
    if (error) setError("");
  }

  function setContactName(value: string) {
    setContactNameCustomized(true);
    patch({ contactName: value });
  }

  function setVisibility(field: DealerVisibilityField, value: boolean) {
    setForm((current) => ({
      ...current,
      visibility: { ...current.visibility, [field]: value },
    }));
    if (error) setError("");
  }

  function toggleSupplyRegion(region: DealerSupplyRegion, checked: boolean) {
    setForm((current) => {
      const selected = new Set(current.supplyRegions);
      if (checked) selected.add(region);
      else selected.delete(region);
      return {
        ...current,
        supplyRegions: DEALER_SUPPLY_REGIONS.filter((item) =>
          selected.has(item),
        ),
      };
    });
    if (error) setError("");
  }

  function showAllFields() {
    setForm((current) => ({
      ...current,
      visibility: defaultDealerVisibility(),
    }));
  }

  function loadSample() {
    setContactNameCustomized(true);
    setForm(formFromSample());
    setError("");
  }

  const parsedBrands = useMemo(
    () =>
      cleanDealerList(splitCommaList(form.brandsText), {
        maxItems: DEALER_LIMITS.maxBrands,
        maxLength: DEALER_LIMITS.brandLength,
      }),
    [form.brandsText],
  );
  const parsedCategories = useMemo(
    () =>
      cleanDealerList(splitCommaList(form.categoriesText), {
        maxItems: DEALER_LIMITS.maxCategories,
        maxLength: DEALER_LIMITS.categoryLength,
      }),
    [form.categoriesText],
  );
  const parsedHighlights = useMemo(
    () =>
      cleanDealerList(form.highlightsText.split(/\n/), {
        maxItems: DEALER_LIMITS.maxHighlights,
        maxLength: DEALER_LIMITS.highlightLength,
      }),
    [form.highlightsText],
  );

  const previewDealer = useMemo(() => {
    const previewRecord: DealerRecord = {
      id: dealer?.id ?? "preview",
      name: form.name.trim() || "Dealer name",
      companyName: form.companyName,
      status: form.status,
      supplyRange: form.supplyRange,
      supplyRegions: form.supplyRegions,
      contactName: form.contactName,
      contactRole: form.contactRole,
      email: form.email,
      phone: form.phone,
      website: form.website,
      address: form.address,
      description: form.description,
      brands: parsedBrands,
      categories: parsedCategories,
      highlights: parsedHighlights,
      logoUrl: form.logoUrl,
      coverImageUrl: form.coverImageUrl,
      visibility: form.visibility,
      createdAt: dealer?.createdAt ?? "",
      updatedAt: dealer?.updatedAt ?? "",
    };
    return toPublicDealer(previewRecord);
  }, [dealer, form, parsedBrands, parsedCategories, parsedHighlights]);

  function buildInput(): DealerInput {
    return {
      name: form.name.trim(),
      companyName: form.companyName.trim(),
      status: form.status,
      supplyRange: form.supplyRange,
      supplyRegions:
        form.supplyRange === "selected_region" ? form.supplyRegions : [],
      contactName: form.contactName.trim(),
      contactRole: form.contactRole.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      website: form.website.trim(),
      address: form.address.trim(),
      description: form.description.trim(),
      brands: parsedBrands,
      categories: parsedCategories,
      highlights: parsedHighlights,
      logoUrl: form.logoUrl.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
      visibility: normalizeDealerVisibility(form.visibility),
    };
  }

  async function handleSave() {
    if (saving) return;
    setError("");

    if (!form.name.trim()) {
      setError("Add a dealer name.");
      return;
    }
    if (parsedBrands.length === 0) {
      setError("Add at least one company or brand the dealer represents.");
      return;
    }
    if (
      form.supplyRange === "selected_region" &&
      form.supplyRegions.length === 0
    ) {
      setError("Select at least one region the dealer operates in.");
      return;
    }

    setSaving(true);
    try {
      const input = buildInput();
      const saved = dealer
        ? await updateDealer(dealer.id, input)
        : await createDealer(input);
      onSaved(saved, isNew);
    } catch (caught) {
      setError(messageFromError(caught));
    } finally {
      setSaving(false);
    }
  }

  const shownCount = DEALER_VISIBILITY_FIELDS.filter(
    (field) => form.visibility[field],
  ).length;
  const totalFields = DEALER_VISIBILITY_FIELDS.length;

  return (
    <div className={styles.summitEditor}>
      <div className={styles.summitEditorTop}>
        <div className={styles.summitEditorHeading}>
          <button
            type="button"
            className={styles.summitEditorBack}
            onClick={onCancel}
            aria-label="Back to dealerships"
            disabled={saving}
          >
            <ArrowRightIcon />
          </button>
          <div>
            <p className={styles.eyebrow}>Dealer directory</p>
            <h1 className={styles.summitEditorTitle}>
              {isNew ? "New dealership" : form.name || dealer.name}
            </h1>
            <p className={styles.summitEditorPath}>
              {isNew
                ? "Create a dealer profile and choose what is public"
                : "Edit dealer details and per-field public visibility"}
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
            {saving ? "Saving…" : isNew ? "Create dealership" : "Save changes"}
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
                <h2 className={styles.summitPanelTitle}>Dealer identity</h2>
                <p className={styles.summitPanelHint}>
                  The dealer name is always shown while the dealership is
                  public. Toggle each other field to show or hide it.
                </p>
              </div>
              {isNew ? (
                <button
                  type="button"
                  className={styles.summitInlineButton}
                  onClick={loadSample}
                  disabled={saving}
                  title="Fill the form from the ViboCNC supplier email"
                >
                  <SparkIcon />
                  Load email example
                </button>
              ) : null}
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-name">Dealer name</label>
                  <span className={dealerStyles.alwaysShown}>Always shown</span>
                </div>
                <input
                  id="dealer-name"
                  className={styles.summitInput}
                  value={form.name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="ViboCNC"
                  maxLength={DEALER_LIMITS.name}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  The public brand, trading name, or dealer label shown as the
                  card heading.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-company">Company name</label>
                  <VisibilityToggle
                    field="companyName"
                    checked={form.visibility.companyName}
                    onChange={(next) => setVisibility("companyName", next)}
                  />
                </div>
                <input
                  id="dealer-company"
                  className={styles.summitInput}
                  value={form.companyName}
                  onChange={(event) =>
                    patch({ companyName: event.target.value })
                  }
                  placeholder="Kunshan Vibocnc Automation Equipment Co., Ltd."
                  maxLength={DEALER_LIMITS.companyName}
                  disabled={saving}
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-supply-range">Supply range</label>
                  <VisibilityToggle
                    field="supplyRange"
                    checked={form.visibility.supplyRange}
                    onChange={(next) => setVisibility("supplyRange", next)}
                  />
                </div>
                <select
                  id="dealer-supply-range"
                  className={styles.summitSelect}
                  value={form.supplyRange}
                  onChange={(event) =>
                    patch({
                      supplyRange: event.target.value as DealerSupplyRange,
                    })
                  }
                  disabled={saving}
                >
                  {DEALER_SUPPLY_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {DEALER_SUPPLY_RANGE_LABELS[range]}
                    </option>
                  ))}
                </select>
                <span className={styles.summitFieldHint}>
                  Choose whether the dealer supplies customers worldwide or in
                  selected regions.
                </span>
                {form.supplyRange === "selected_region" ? (
                  <fieldset className={dealerStyles.regionPicker}>
                    <legend>Regions served</legend>
                    <div className={dealerStyles.regionGrid}>
                      {DEALER_SUPPLY_REGIONS.map((region) => {
                        const checked = form.supplyRegions.includes(region);
                        return (
                          <label
                            key={region}
                            className={`${dealerStyles.regionOption} ${
                              checked ? dealerStyles.regionOptionChecked : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              name="dealer-supply-regions"
                              value={region}
                              checked={checked}
                              onChange={(event) =>
                                toggleSupplyRegion(
                                  region,
                                  event.target.checked,
                                )
                              }
                              disabled={saving}
                            />
                            <span>{DEALER_SUPPLY_REGION_LABELS[region]}</span>
                          </label>
                        );
                      })}
                    </div>
                    <span className={styles.summitFieldHint}>
                      Select at least one region. These appear with the supply
                      range when it is shown publicly.
                    </span>
                  </fieldset>
                ) : null}
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-contact-name">Contact person</label>
                  <VisibilityToggle
                    field="contactName"
                    checked={form.visibility.contactName}
                    onChange={(next) => setVisibility("contactName", next)}
                  />
                </div>
                <input
                  id="dealer-contact-name"
                  className={styles.summitInput}
                  value={form.contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Same as dealer name by default"
                  maxLength={DEALER_LIMITS.contactName}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Defaults to the dealer name. Edit this field to use a
                  different contact person.
                </span>
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-contact-role">Role / title</label>
                  <VisibilityToggle
                    field="contactRole"
                    checked={form.visibility.contactRole}
                    onChange={(next) => setVisibility("contactRole", next)}
                  />
                </div>
                <input
                  id="dealer-contact-role"
                  className={styles.summitInput}
                  value={form.contactRole}
                  onChange={(event) =>
                    patch({ contactRole: event.target.value })
                  }
                  placeholder="Sales"
                  maxLength={DEALER_LIMITS.contactRole}
                  disabled={saving}
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-description">Description</label>
                  <VisibilityToggle
                    field="description"
                    checked={form.visibility.description}
                    onChange={(next) => setVisibility("description", next)}
                  />
                </div>
                <textarea
                  id="dealer-description"
                  className={styles.summitTextarea}
                  value={form.description}
                  onChange={(event) =>
                    patch({ description: event.target.value })
                  }
                  placeholder="What the dealer supplies, where it operates, and who it helps."
                  maxLength={DEALER_LIMITS.description}
                  rows={3}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Public card summary.{" "}
                  {form.description.length.toLocaleString("en-US")} /{" "}
                  {DEALER_LIMITS.description.toLocaleString("en-US")}{" "}
                  characters.
                </span>
              </div>
            </div>
          </section>

          <section className={styles.summitFormPanel}>
            <div className={dealerStyles.panelHead}>
              <div>
                <h2 className={styles.summitPanelTitle}>
                  Companies &amp; specialties
                </h2>
                <p className={styles.summitPanelHint}>
                  Brands and product ranges the dealer works with.
                  Comma-separate brands and specialties; put each highlight on
                  its own line.
                </p>
              </div>
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-brands">Companies represented</label>
                  <VisibilityToggle
                    field="brands"
                    checked={form.visibility.brands}
                    onChange={(next) => setVisibility("brands", next)}
                  />
                </div>
                <input
                  id="dealer-brands"
                  className={styles.summitInput}
                  value={form.brandsText}
                  onChange={(event) =>
                    patch({ brandsText: event.target.value })
                  }
                  placeholder="FANUC, Mitsubishi Electric, Siemens, ABB, KUKA"
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  {parsedBrands.length} brand
                  {parsedBrands.length === 1 ? "" : "s"} entered. Shown as brand
                  chips on the public card.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-categories">Specialties</label>
                  <VisibilityToggle
                    field="categories"
                    checked={form.visibility.categories}
                    onChange={(next) => setVisibility("categories", next)}
                  />
                </div>
                <input
                  id="dealer-categories"
                  className={styles.summitInput}
                  value={form.categoriesText}
                  onChange={(event) =>
                    patch({ categoriesText: event.target.value })
                  }
                  placeholder="CNC spares, Servo drives & motors, PLC & controls"
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  {parsedCategories.length} specialt
                  {parsedCategories.length === 1 ? "y" : "ies"} entered.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-highlights">Highlights</label>
                  <VisibilityToggle
                    field="highlights"
                    checked={form.visibility.highlights}
                    onChange={(next) => setVisibility("highlights", next)}
                  />
                </div>
                <textarea
                  id="dealer-highlights"
                  className={`${styles.summitTextarea} ${dealerStyles.tallTextarea}`}
                  value={form.highlightsText}
                  onChange={(event) =>
                    patch({ highlightsText: event.target.value })
                  }
                  placeholder={
                    "Wide range of brands\nLarge stock available\nFast quotation & delivery"
                  }
                  rows={4}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  One line per highlight. {parsedHighlights.length} entered.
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
                  <label htmlFor="dealer-email">Email</label>
                  <VisibilityToggle
                    field="email"
                    checked={form.visibility.email}
                    onChange={(next) => setVisibility("email", next)}
                  />
                </div>
                <input
                  id="dealer-email"
                  className={styles.summitInput}
                  type="email"
                  value={form.email}
                  onChange={(event) => patch({ email: event.target.value })}
                  placeholder="calara@vibocnc.com"
                  maxLength={DEALER_LIMITS.email}
                  disabled={saving}
                />
              </div>

              <div className={dealerStyles.field}>
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-phone">Phone / WhatsApp</label>
                  <VisibilityToggle
                    field="phone"
                    checked={form.visibility.phone}
                    onChange={(next) => setVisibility("phone", next)}
                  />
                </div>
                <input
                  id="dealer-phone"
                  className={styles.summitInput}
                  type="tel"
                  value={form.phone}
                  onChange={(event) => patch({ phone: event.target.value })}
                  placeholder="+86 13338015286"
                  maxLength={DEALER_LIMITS.phone}
                  disabled={saving}
                />
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-website">Website</label>
                  <VisibilityToggle
                    field="website"
                    checked={form.visibility.website}
                    onChange={(next) => setVisibility("website", next)}
                  />
                </div>
                <input
                  id="dealer-website"
                  className={styles.summitInput}
                  inputMode="url"
                  value={form.website}
                  onChange={(event) => patch({ website: event.target.value })}
                  placeholder="https://www.vibocncspare.com"
                  maxLength={DEALER_LIMITS.website}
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
                  <label htmlFor="dealer-address">Address</label>
                  <VisibilityToggle
                    field="address"
                    checked={form.visibility.address}
                    onChange={(next) => setVisibility("address", next)}
                  />
                </div>
                <textarea
                  id="dealer-address"
                  className={styles.summitTextarea}
                  value={form.address}
                  onChange={(event) => patch({ address: event.target.value })}
                  placeholder="#2517, No.291 Qianjindong Road, Kunshan, Jiangsu, China"
                  maxLength={DEALER_LIMITS.address}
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
                  Optional. Paste an image URL or a site path. Without a cover,
                  the card uses a branded monogram banner.
                </p>
              </div>
            </div>

            <div className={dealerStyles.fieldGrid}>
              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-logo">Logo URL</label>
                  <VisibilityToggle
                    field="logoUrl"
                    checked={form.visibility.logoUrl}
                    onChange={(next) => setVisibility("logoUrl", next)}
                  />
                </div>
                <input
                  id="dealer-logo"
                  className={styles.summitInput}
                  inputMode="url"
                  value={form.logoUrl}
                  onChange={(event) => patch({ logoUrl: event.target.value })}
                  placeholder="https://example.com/logo.png or /images/dealer-logo.png"
                  maxLength={DEALER_LIMITS.logoUrl}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Wide or square logos work best on a light background.
                </span>
              </div>

              <div
                className={`${dealerStyles.field} ${dealerStyles.fieldWide}`}
              >
                <div className={dealerStyles.fieldHead}>
                  <label htmlFor="dealer-cover">Cover image URL</label>
                  <VisibilityToggle
                    field="coverImageUrl"
                    checked={form.visibility.coverImageUrl}
                    onChange={(next) => setVisibility("coverImageUrl", next)}
                  />
                </div>
                <input
                  id="dealer-cover"
                  className={styles.summitInput}
                  inputMode="url"
                  value={form.coverImageUrl}
                  onChange={(event) =>
                    patch({ coverImageUrl: event.target.value })
                  }
                  placeholder="https://example.com/dealer-cover.jpg"
                  maxLength={DEALER_LIMITS.coverImageUrl}
                  disabled={saving}
                />
                <span className={styles.summitFieldHint}>
                  Wide banner image. Shown above the dealer identity.
                </span>
              </div>
            </div>
          </section>
        </div>

        <aside className={dealerStyles.previewColumn}>
          <section
            className={`${styles.summitFormPanel} ${dealerStyles.publishPanel}`}
            aria-labelledby="dealer-publishing-title"
          >
            <div className={dealerStyles.publishHeader}>
              <div>
                <h2
                  id="dealer-publishing-title"
                  className={styles.summitPanelTitle}
                >
                  Publishing
                </h2>
                <p className={dealerStyles.publishHint}>
                  Draft stays private in B-Administrator. Public appears in the
                  FirmExpo dealership directory with only the fields toggled
                  shown.
                </p>
              </div>
            </div>

            <div className={dealerStyles.field}>
              <label
                className={styles.summitFieldLabel}
                htmlFor="dealer-status"
              >
                Public status
              </label>
              <select
                id="dealer-status"
                className={styles.summitSelect}
                value={form.status}
                onChange={(event) =>
                  patch({ status: event.target.value as DealerStatus })
                }
                disabled={saving}
              >
                <option value="draft">Draft — hidden from the directory</option>
                <option value="public">Public — listed in /dealerships</option>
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
            aria-labelledby="dealer-preview-title"
          >
            <div className={dealerStyles.previewHead}>
              <div>
                <p className={dealerStyles.previewKicker}>Live preview</p>
                <h2
                  id="dealer-preview-title"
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
                <DealerCard dealer={previewDealer} />
              </div>
            </div>
            <p className={dealerStyles.previewNote}>
              This preview uses the same card component as `/dealerships`.
              Hidden fields are omitted from the public payload entirely.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
