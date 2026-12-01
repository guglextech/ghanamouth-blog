import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content/repository";

export default function robots(): MetadataRoute.Robots {
  const host = siteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/studio/", "/api/", "/api"],
      },
      {
        userAgent: ["Googlebot", "Googlebot-Image", "Bingbot"],
        allow: "/",
        disallow: ["/studio", "/studio/", "/api/", "/api"],
      },
    ],
    sitemap: `${host}/sitemap.xml`,
    host,
  };
}
