import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { demoCompanies } from "@/app/lib/demoCompanies";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = site.url.replace(/\/$/, "");

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/summits`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${base}/dealerships`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${base}/summits/mbp-2026-bangkok`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/summits/vibrant-gujarat-global-summit-2027`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/summits/web-summit-qatar-2027`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${base}/demo`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  for (const company of demoCompanies) {
    const root = `${base}/demo/${company.slug}`;

    const add = (path: string, priority: number) => {
      entries.push({
        url: `${root}${path}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority,
      });
    };

    add("", 0.6);
    add("/products", 0.5);
    for (const product of company.products) {
      add(`/products/${product.id}`, 0.4);
    }
    add("/profile", 0.5);
    add("/team", 0.4);
    add("/dealerships", 0.4);
    add("/locations", 0.4);
    add("/go-live", 0.3);
  }

  return entries;
}
