import type { Metadata } from "next";
import PageBuilderTable from "../components/PageBuilderTable";

export const metadata: Metadata = {
  title: "Pages & categories",
  description:
    "Review saved HTML pages, assign categories for summit and launch selection, manage status, and open isolated previews.",
};

export default function PageBuilderTablePage() {
  return <PageBuilderTable />;
}
