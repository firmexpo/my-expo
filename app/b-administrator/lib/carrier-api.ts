import type { CarrierInput, CarrierRecord } from "@/lib/carriers";
import { requestApi } from "./page-builder-api";

export type CarrierListData = {
  items: CarrierRecord[];
};

export async function fetchCarriers(): Promise<CarrierListData> {
  return requestApi<CarrierListData>("/api/b-administrator/carriers");
}

export async function createCarrier(input: CarrierInput): Promise<CarrierRecord> {
  return requestApi<CarrierRecord>("/api/b-administrator/carriers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateCarrier(
  id: string,
  input: CarrierInput
): Promise<CarrierRecord> {
  return requestApi<CarrierRecord>(
    `/api/b-administrator/carriers/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
}

export async function deleteCarrier(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/carriers/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
