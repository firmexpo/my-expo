import type {
  LaunchInput,
  LaunchPageOption,
  LaunchRecord,
} from "@/lib/launches";
import { requestApi } from "./page-builder-api";

export type LaunchListData = {
  items: LaunchRecord[];
};

export type LaunchPageOptionsData = {
  items: LaunchPageOption[];
};

export async function fetchLaunches(): Promise<LaunchListData> {
  return requestApi<LaunchListData>("/api/b-administrator/launches");
}

export async function fetchLaunchPageOptions(): Promise<LaunchPageOptionsData> {
  return requestApi<LaunchPageOptionsData>(
    "/api/b-administrator/launches/page-options"
  );
}

export async function createLaunch(input: LaunchInput): Promise<LaunchRecord> {
  return requestApi<LaunchRecord>("/api/b-administrator/launches", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateLaunch(
  id: string,
  input: LaunchInput
): Promise<LaunchRecord> {
  return requestApi<LaunchRecord>(
    `/api/b-administrator/launches/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
}

export async function deleteLaunch(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/launches/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
