import type { Metadata } from "next";
import CarrierManager from "../components/CarrierManager";

export const metadata: Metadata = {
  title: "Shipping & Carriers",
  description:
    "Create, edit, publish, and control the public visibility of shipping carrier listings.",
};

export default function CarriersAdminPage() {
  return <CarrierManager />;
}
