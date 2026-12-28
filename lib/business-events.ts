import {
  SUMMIT_STATUSES,
  SUMMIT_STATUS_LABELS,
  buildSummitHtml,
  getSummitCardImage,
  isSummitEventPast,
  isSummitHiddenFromIndex,
  isValidSummitSlug,
  normalizeSummitMetadata,
  slugifySummitName,
  type SummitGeoMetadata,
  type SummitImage,
  type SummitImageDetails,
  type SummitInput,
  type SummitJsonLd,
  type SummitMetadata,
  type SummitPageOption,
  type SummitRecord,
  type SummitStatus,
} from "./summits";

export type BusinessEventStatus = SummitStatus;
export type BusinessEventMetadata = SummitMetadata;
export type BusinessEventImage = SummitImage;
export type BusinessEventGeoMetadata = SummitGeoMetadata;
export type BusinessEventJsonLd = SummitJsonLd;
export type BusinessEventRecord = SummitRecord;
export type BusinessEventPageOption = SummitPageOption;
export type BusinessEventInput = SummitInput;
export type BusinessEventImageDetails = SummitImageDetails;

export const BUSINESS_EVENT_STATUSES = SUMMIT_STATUSES;
export const BUSINESS_EVENT_STATUS_LABELS: Record<
  BusinessEventStatus,
  string
> = SUMMIT_STATUS_LABELS;

export function normalizeBusinessEventMetadata(
  value: unknown
): BusinessEventMetadata {
  return normalizeSummitMetadata(value);
}

export function slugifyBusinessEventName(value: string): string {
  return slugifySummitName(value);
}

export function isValidBusinessEventSlug(value: string): boolean {
  return isValidSummitSlug(value);
}

export function businessEventPath(slug: string): string {
  return `/events/${slug}`;
}

export function isBusinessEventPast(
  dates: Pick<BusinessEventMetadata, "startDate" | "endDate">,
  now: Date = new Date()
): boolean {
  return isSummitEventPast(dates, now);
}

export function isBusinessEventHiddenFromIndex(
  metadata: BusinessEventMetadata,
  now: Date = new Date()
): boolean {
  return isSummitHiddenFromIndex(metadata, now);
}

export function getBusinessEventCardImage(
  metadata: BusinessEventMetadata,
  fallbackThumbnailUrl?: string
): BusinessEventImageDetails | null {
  return getSummitCardImage(metadata, fallbackThumbnailUrl);
}

export function buildBusinessEventHtml(
  pageHtml: string,
  metadataInput: unknown,
  fallback: {
    name: string;
    slug: string;
    globalThumbnailUrl?: string;
  }
): string {
  return buildSummitHtml(
    pageHtml,
    metadataInput,
    { ...fallback, pathPrefix: "/events" },
    "events"
  );
}
