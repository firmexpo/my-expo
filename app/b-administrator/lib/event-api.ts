import type {
  BusinessEventInput,
  BusinessEventPageOption,
  BusinessEventRecord,
} from "@/lib/business-events";
import {
  requestApi,
  type PageBuilderPagination,
} from "./page-builder-api";

export type BusinessEventListPagination = PageBuilderPagination;

export type BusinessEventListData = {
  items: BusinessEventRecord[];
  pagination: BusinessEventListPagination;
};

export type BusinessEventPageOptionsData = {
  items: BusinessEventPageOption[];
};

export async function fetchBusinessEvents(options: {
  page?: number;
  pageSize?: number;
  q?: string;
} = {}): Promise<BusinessEventListData> {
  const query = new URLSearchParams();
  if (options.page) query.set("page", String(options.page));
  if (options.pageSize) query.set("pageSize", String(options.pageSize));
  if (options.q?.trim()) query.set("q", options.q.trim());

  const suffix = query.toString();
  return requestApi<BusinessEventListData>(
    `/api/b-administrator/events${suffix ? `?${suffix}` : ""}`
  );
}

export async function fetchBusinessEventPageOptions(): Promise<BusinessEventPageOptionsData> {
  return requestApi<BusinessEventPageOptionsData>(
    "/api/b-administrator/events/page-options"
  );
}

export async function createBusinessEvent(
  input: BusinessEventInput
): Promise<BusinessEventRecord> {
  return requestApi<BusinessEventRecord>("/api/b-administrator/events", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateBusinessEvent(
  id: string,
  input: BusinessEventInput
): Promise<BusinessEventRecord> {
  return requestApi<BusinessEventRecord>(
    `/api/b-administrator/events/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
}

export async function deleteBusinessEvent(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/events/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
