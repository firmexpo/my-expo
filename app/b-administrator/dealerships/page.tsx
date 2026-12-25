import type { Metadata } from "next";
import DealershipManager from "../components/DealershipManager";

export const metadata: Metadata = {
  title: "Dealerships",
  description:
    "Create, edit, publish, and control the public visibility of dealership listings.",
};

export default function DealershipsAdminPage() {
  return <DealershipManager />;
}
