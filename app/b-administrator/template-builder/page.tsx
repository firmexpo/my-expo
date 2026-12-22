import type { Metadata } from "next";
import TemplateBuilder from "./TemplateBuilder";

export const metadata: Metadata = {
  title: "HTML page builder",
  description:
    "Paste or write an HTML page, edit text, links, and images directly in the live preview, then export a publish-ready file.",
};

export default function TemplateBuilderPage() {
  return <TemplateBuilder />;
}
