import type { Metadata } from "next";
import SummitManager from "../components/SummitManager";

export const metadata: Metadata = {
  title: "Summits",
  description:
    "Create, edit, preview, publish, and delete summit pages from saved HTML builder pages.",
};

export default function SummitsAdminPage() {
  return <SummitManager />;
}
