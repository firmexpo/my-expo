import type { DealerInput, DealerRecord } from "@/lib/dealers";
import { requestApi } from "./page-builder-api";

export type DealerListData = {
  items: DealerRecord[];
};

export async function fetchDealers(): Promise<DealerListData> {
  return requestApi<DealerListData>("/api/b-administrator/dealerships");
}

export async function createDealer(input: DealerInput): Promise<DealerRecord> {
  return requestApi<DealerRecord>("/api/b-administrator/dealerships", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateDealer(
  id: string,
  input: DealerInput
): Promise<DealerRecord> {
  return requestApi<DealerRecord>(
    `/api/b-administrator/dealerships/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
}

export async function deleteDealer(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/dealerships/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
