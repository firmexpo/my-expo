import type { Metadata } from "next";
import LaunchManager from "../components/LaunchManager";

export const metadata: Metadata = {
  title: "Launches",
  description:
    "Create, edit, preview, publish, and delete product launch pages from saved HTML builder pages.",
};

export default function LaunchesAdminPage() {
  return <LaunchManager />;
}
