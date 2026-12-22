import type { Metadata } from "next";
import PageBuilderTable from "../components/PageBuilderTable";

export const metadata: Metadata = {
  title: "Page builder table",
  description:
    "Review saved HTML pages, manage draft, disabled, and enabled status, and open isolated previews.",
};

export default function PageBuilderTablePage() {
  return <PageBuilderTable />;
}
