import type {
  AdminShippingQuoteOfferInput,
  AdminShippingQuoteRequest,
  AdminShippingQuoteUpdateInput,
  PublicCarrierOption,
  ShippingQuoteOfferStatus,
} from "@/lib/shipping-quotes";
import { requestApi } from "./page-builder-api";

export type ShippingQuoteListData = {
  items: AdminShippingQuoteRequest[];
  carriers: PublicCarrierOption[];
};

export async function fetchShippingQuotes(): Promise<ShippingQuoteListData> {
  return requestApi<ShippingQuoteListData>("/api/b-administrator/shipping-quotes");
}

export async function updateShippingQuoteRequest(
  id: string,
  input: AdminShippingQuoteUpdateInput,
): Promise<AdminShippingQuoteRequest> {
  return requestApi<AdminShippingQuoteRequest>(
    `/api/b-administrator/shipping-quotes/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function deleteShippingQuoteRequest(id: string): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/shipping-quotes/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export async function createShippingQuoteOffer(
  requestId: string,
  input: AdminShippingQuoteOfferInput,
): Promise<AdminShippingQuoteRequest> {
  return requestApi<AdminShippingQuoteRequest>(
    `/api/b-administrator/shipping-quotes/${encodeURIComponent(requestId)}/offers`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function updateShippingQuoteOffer(
  requestId: string,
  offerId: string,
  input: { status?: ShippingQuoteOfferStatus; adminNotes?: string },
): Promise<AdminShippingQuoteRequest> {
  return requestApi<AdminShippingQuoteRequest>(
    `/api/b-administrator/shipping-quotes/${encodeURIComponent(
      requestId,
    )}/offers/${encodeURIComponent(offerId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

export async function deleteShippingQuoteOffer(
  requestId: string,
  offerId: string,
): Promise<{ id: string }> {
  return requestApi<{ id: string }>(
    `/api/b-administrator/shipping-quotes/${encodeURIComponent(
      requestId,
    )}/offers/${encodeURIComponent(offerId)}`,
    { method: "DELETE" },
  );
}
