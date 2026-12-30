import type { MetadataRoute } from "next";
import { getPublicBusinessEventSitemapEntries } from "@/app/lib/business-event-service";
import { getPublicCarrierSitemapEntries } from "@/app/lib/carrier-service";
import { getPublicDealerSitemapEntries } from "@/app/lib/dealer-service";
import { getPublicLaunchSitemapEntries } from "@/app/lib/launch-service";
import { getPublicSummitSitemapEntries } from "@/app/lib/summit-service";
import { businessEventPath } from "@/lib/business-events";
import { carrierProfilePath } from "@/lib/carriers";
import { dealerProfilePath } from "@/lib/dealers";
import { launchPath } from "@/lib/launches";
import { site } from "@/lib/site";
import { summitPath } from "@/lib/summits";

const STATIC_SUMMIT_PATHS = [
  "/summits/mbp-2026-bangkok",
  "/summits/vibrant-gujarat-global-summit-2027",
  "/summits/web-summit-qatar-2027",
];

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function renderUrlSet(entries: MetadataRoute.Sitemap): string {
  const urls = entries
    .map((entry) => {
      const lastModified = entry.lastModified
        ? new Date(entry.lastModified).toISOString()
        : null;
      return [
        "  <url>",
        `    <loc>${escapeXml(entry.url)}</loc>`,
        lastModified ? `    <lastmod>${lastModified}</lastmod>` : null,
        entry.changeFrequency
          ? `    <changefreq>${entry.changeFrequency}</changefreq>`
          : null,
        typeof entry.priority === "number"
          ? `    <priority>${entry.priority.toFixed(1)}</priority>`
          : null,
        "  </url>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    "</urlset>",
    "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function sitemapXmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function buildDealerSitemapXml(): Promise<string> {
  const base = site.url.replace(/\/$/, "");
  const entries = (await getPublicDealerSitemapEntries().catch(() => [])).map(
    (dealer) => ({
      url: `${base}${dealerProfilePath(dealer)}`,
      lastModified: dealer.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })
  );

  return renderUrlSet(entries);
}

export async function buildCarrierSitemapXml(): Promise<string> {
  const base = site.url.replace(/\/$/, "");
  const entries = (
    await getPublicCarrierSitemapEntries().catch(() => [])
  ).map((carrier) => ({
    url: `${base}${carrierProfilePath(carrier)}`,
    lastModified: carrier.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return renderUrlSet(entries);
}

export async function buildSummitSitemapXml(): Promise<string> {
  const base = site.url.replace(/\/$/, "");
  const staticEntries: MetadataRoute.Sitemap = STATIC_SUMMIT_PATHS.map(
    (path) => ({
      url: `${base}${path}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })
  );
  const staticPathSet = new Set(STATIC_SUMMIT_PATHS);
  const dynamicEntries = (
    await getPublicSummitSitemapEntries().catch(() => [])
  )
    .filter((summit) => !staticPathSet.has(summitPath(summit.slug)))
    .map((summit) => ({
      url: `${base}${summitPath(summit.slug)}`,
      lastModified: summit.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return renderUrlSet([...staticEntries, ...dynamicEntries]);
}

export async function buildLaunchSitemapXml(): Promise<string> {
  const base = site.url.replace(/\/$/, "");
  const entries = (await getPublicLaunchSitemapEntries().catch(() => [])).map(
    (launch) => ({
      url: `${base}${launchPath(launch.slug)}`,
      lastModified: launch.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })
  );

  return renderUrlSet(entries);
}

export async function buildBusinessEventSitemapXml(): Promise<string> {
  const base = site.url.replace(/\/$/, "");
  const entries = (
    await getPublicBusinessEventSitemapEntries().catch(() => [])
  ).map((event) => ({
    url: `${base}${businessEventPath(event.slug)}`,
    lastModified: event.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return renderUrlSet(entries);
}
