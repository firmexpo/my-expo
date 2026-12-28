import type { Metadata } from "next";
import BusinessEventManager from "../components/BusinessEventManager";

export const metadata: Metadata = {
  title: "Business Events",
  description:
    "Create, edit, preview, publish, and delete business event pages from saved HTML builder pages.",
};

export default function BusinessEventsAdminPage() {
  return <BusinessEventManager />;
}
