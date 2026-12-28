import type {
  BusinessEventInput,
  BusinessEventPageOption,
  BusinessEventRecord,
} from "@/lib/business-events";
import { requestApi } from "./page-builder-api";

export type BusinessEventListData = {
  items: BusinessEventRecord[];
};

export type BusinessEventPageOptionsData = {
  items: BusinessEventPageOption[];
};

export async function fetchBusinessEvents(): Promise<BusinessEventListData> {
  return requestApi<BusinessEventListData>("/api/b-administrator/events");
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
