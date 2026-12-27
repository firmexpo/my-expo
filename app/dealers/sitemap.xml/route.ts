import {
  buildDealerSitemapXml,
  sitemapXmlResponse,
} from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  return sitemapXmlResponse(await buildDealerSitemapXml());
}
