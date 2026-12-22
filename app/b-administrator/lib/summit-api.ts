import type {
  SummitInput,
  SummitPageOption,
  SummitRecord,
} from "@/lib/summits";
import { requestApi } from "./page-builder-api";

export type SummitListData = {
  items: SummitRecord[];
};

export type SummitPageOptionsData = {
  items: SummitPageOption[];
};

export async function fetchSummits(): Promise<SummitListData> {
  return requestApi<SummitListData>("/api/b-administrator/summits");
}

export async function fetchSummitPageOptions(): Promise<SummitPageOptionsData> {
  return requestApi<SummitPageOptionsData>(
    "/api/b-administrator/summits/page-options"
  );
}

export async function createSummit(input: SummitInput): Promise<SummitRecord> {
  return requestApi<SummitRecord>("/api/b-administrator/summits", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateSummit(
  id: string,
  input: SummitInput
): Promise<SummitRecord> {
  return requestApi<SummitRecord>(
    `/api/b-administrator/summits/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
}

export async function deleteSummit(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/summits/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
