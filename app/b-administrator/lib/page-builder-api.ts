import type { PageBuilderCategory } from "@/lib/page-builder-categories";
import type {
  PageBuilderRecord,
  PageStatus,
  TemplateDocument,
} from "./templates";

export type PageBuilderPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
};

export type PageBuilderListData = {
  items: PageBuilderRecord[];
  pagination: PageBuilderPagination;
};

type ApiSuccess<T> = { ok: true; data: T };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export async function requestApi<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(input, {
      cache: "no-store",
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Network error. Check your connection and try again.");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your admin session has expired. Sign in again.");
    }
    const message =
      isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : "Something went wrong. Please try again.";
    throw new Error(message);
  }

  if (
    !isRecord(payload) ||
    payload.ok !== true ||
    !("data" in payload)
  ) {
    throw new Error("The server returned an unexpected response.");
  }

  return (payload as ApiSuccess<T>).data;
}

export async function fetchPageBuilderPages(options: {
  page?: number;
  pageSize?: number;
  q?: string;
} = {}): Promise<PageBuilderListData> {
  const query = new URLSearchParams();
  if (options.page) query.set("page", String(options.page));
  if (options.pageSize) query.set("pageSize", String(options.pageSize));
  if (options.q?.trim()) query.set("q", options.q.trim());

  const suffix = query.toString();
  return requestApi<PageBuilderListData>(
    `/api/b-administrator/pages${suffix ? `?${suffix}` : ""}`
  );
}

export async function fetchPageBuilderPage(
  id: string
): Promise<PageBuilderRecord> {
  return requestApi<PageBuilderRecord>(
    `/api/b-administrator/pages/${encodeURIComponent(id)}`
  );
}

export async function createPageBuilderPage(
  template: TemplateDocument
): Promise<PageBuilderRecord> {
  return requestApi<PageBuilderRecord>("/api/b-administrator/pages", {
    method: "POST",
    body: JSON.stringify(template),
  });
}

export async function updatePageBuilderPage(
  id: string,
  template: TemplateDocument
): Promise<PageBuilderRecord> {
  return requestApi<PageBuilderRecord>(
    `/api/b-administrator/pages/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(template),
    }
  );
}

export async function updatePageBuilderPageStatus(
  id: string,
  status: PageStatus
): Promise<PageBuilderRecord> {
  return requestApi<PageBuilderRecord>(
    `/api/b-administrator/pages/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
}

export async function updatePageBuilderPageCategory(
  id: string,
  category: PageBuilderCategory
): Promise<PageBuilderRecord> {
  return requestApi<PageBuilderRecord>(
    `/api/b-administrator/pages/${encodeURIComponent(id)}/category`,
    {
      method: "PATCH",
      body: JSON.stringify({ category }),
    }
  );
}

export async function deletePageBuilderPage(
  id: string
): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/pages/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}
