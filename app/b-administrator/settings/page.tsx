import type { Metadata } from "next";
import GlobalSettingsManager from "../components/GlobalSettingsManager";

export const metadata: Metadata = {
  title: "Global settings",
  description:
    "Manage site-wide defaults including the global summit thumbnail URL or base64 image.",
};

export default function GlobalSettingsPage() {
  return <GlobalSettingsManager />;
}
