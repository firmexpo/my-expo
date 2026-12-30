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

const disallowedPaths = [
  "/b-administrator",
  "/shipping-quotes/request",
  "/shipping-quotes/carriers",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: disallowedPaths },
      ...aiAgents.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: disallowedPaths,
      })),
    ],
    sitemap: [
      `${site.url}/sitemap.xml`,
      `${site.url}/carriers/sitemap.xml`,
      `${site.url}/dealers/sitemap.xml`,
      `${site.url}/summits/sitemap.xml`,
      `${site.url}/launches/sitemap.xml`,
      `${site.url}/events/sitemap.xml`,
    ],
    host: site.url,
  };
}
