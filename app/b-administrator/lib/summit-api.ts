import type {
  SummitInput,
  SummitPageOption,
  SummitRecord,
} from "@/lib/summits";
import {
  requestApi,
  type PageBuilderPagination,
} from "./page-builder-api";

export type SummitListPagination = PageBuilderPagination;

export type SummitListData = {
  items: SummitRecord[];
  pagination: SummitListPagination;
};

export type SummitPageOptionsData = {
  items: SummitPageOption[];
};

export type SummitReviewLinkData = {
  path: string;
};

export async function fetchSummits(options: {
  page?: number;
  pageSize?: number;
  q?: string;
} = {}): Promise<SummitListData> {
  const query = new URLSearchParams();
  if (options.page) query.set("page", String(options.page));
  if (options.pageSize) query.set("pageSize", String(options.pageSize));
  if (options.q?.trim()) query.set("q", options.q.trim());

  const suffix = query.toString();
  return requestApi<SummitListData>(
    `/api/b-administrator/summits${suffix ? `?${suffix}` : ""}`
  );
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

export async function createSummitReviewLink(
  id: string
): Promise<SummitReviewLinkData> {
  return requestApi<SummitReviewLinkData>(
    `/api/b-administrator/summits/${encodeURIComponent(id)}/review-link`,
    { method: "POST" }
  );
}

export async function deleteSummit(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/summits/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
