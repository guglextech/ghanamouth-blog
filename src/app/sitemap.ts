import type { MetadataRoute } from "next";
import { categoryCatalog } from "@/lib/content/categories";
import { listArticles, siteUrl } from "@/lib/content/repository";
import { articlePath } from "@/lib/content/paths";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const articles = await listArticles();
  const now = new Date();

  return [
    {
      url: base,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    ...categoryCatalog.map((category) => ({
      url: `${base}/category/${category.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: `${base}${articlePath(article.slug)}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
