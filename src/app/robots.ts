import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content/repository";

const DISALLOW = ["/studio", "/studio/", "/api/", "/api"];

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  const host = siteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt"],
        disallow: DISALLOW,
      },
      {
        userAgent: ["Googlebot", "Googlebot-Image", "Bingbot", "DuckDuckBot"],
        allow: "/",
        disallow: DISALLOW,
      },
      {
        userAgent: AI_CRAWLERS,
        allow: ["/", "/llms.txt", "/sitemap.xml"],
        disallow: DISALLOW,
      },
    ],
    sitemap: `${host}/sitemap.xml`,
    host,
  };
}
