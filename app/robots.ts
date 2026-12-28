import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const aiAgents = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "CCBot",
  "cohere-ai",
  "DuckAssistBot",
  "meta-externalagent",
  "YouBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/b-administrator" },
      ...aiAgents.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: "/b-administrator",
      })),
    ],
    sitemap: [
      `${site.url}/sitemap.xml`,
      `${site.url}/dealers/sitemap.xml`,
      `${site.url}/summits/sitemap.xml`,
      `${site.url}/launches/sitemap.xml`,
      `${site.url}/events/sitemap.xml`,
    ],
    host: site.url,
  };
}
