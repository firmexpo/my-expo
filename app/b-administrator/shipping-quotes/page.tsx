import type { Metadata } from "next";
import ShippingQuoteManager from "../components/ShippingQuoteManager";

export const metadata: Metadata = {
  title: "Shipping Quotes",
  description:
    "Review shipping quote requests, moderate carrier offers, and track accepted bookings.",
};

export default function ShippingQuotesAdminPage() {
  return <ShippingQuoteManager />;
}
