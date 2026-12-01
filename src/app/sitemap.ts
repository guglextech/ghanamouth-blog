import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { categoryCatalog } from "@/lib/content/categories";
import { articlePath } from "@/lib/content/paths";
import { listArticles, siteUrl } from "@/lib/content/repository";
import {
  absoluteUrl,
  sitemapXmlUrl,
  STATIC_PUBLIC_ROUTES,
} from "@/lib/seo/routes";

function latestDate(dates: Array<string | Date | undefined>): Date {
  let latest = 0;
  for (const value of dates) {
    if (!value) continue;
    const time = new Date(value).getTime();
    if (!Number.isNaN(time) && time > latest) latest = time;
  }
  return new Date(latest || Date.now());
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Request-time so newly created/updated posts appear immediately.
  await connection();

  const base = siteUrl();
  const articles = await listArticles();
  const now = new Date();
  const newestArticleAt = latestDate(
    articles.flatMap((article) => [article.updatedAt, article.publishedAt]),
  );

  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  const put = (entry: MetadataRoute.Sitemap[number]) => {
    const normalized: MetadataRoute.Sitemap[number] = {
      ...entry,
      url: sitemapXmlUrl(entry.url),
      images: entry.images?.map(sitemapXmlUrl),
    };
    const existing = entries.get(normalized.url);
    if (!existing) {
      entries.set(normalized.url, normalized);
      return;
    }

    // Prefer the freshest lastModified; never drop a previously known URL.
    const nextModified = latestDate([
      existing.lastModified,
      normalized.lastModified,
    ]);
    entries.set(normalized.url, {
      ...existing,
      ...normalized,
      lastModified: nextModified,
      priority: Math.max(existing.priority ?? 0, normalized.priority ?? 0),
      images: Array.from(
        new Set([...(existing.images ?? []), ...(normalized.images ?? [])]),
      ),
    });
  };

  for (const route of STATIC_PUBLIC_ROUTES) {
    put({
      url: absoluteUrl(base, route.path),
      lastModified:
        route.path === "/" || route.path === "/explore" ? newestArticleAt : now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const category of categoryCatalog) {
    const categoryArticles = articles.filter(
      (article) => article.category === category.slug,
    );
    put({
      url: absoluteUrl(base, `/category/${category.slug}`),
      lastModified: latestDate(
        categoryArticles.flatMap((article) => [
          article.updatedAt,
          article.publishedAt,
        ]),
      ),
      changeFrequency: "hourly",
      priority: 0.8,
    });
  }

  for (const article of articles) {
    const images = article.cover
      ? [absoluteUrl(base, article.cover)]
      : undefined;

    put({
      url: absoluteUrl(base, articlePath(article.slug)),
      lastModified: latestDate([article.updatedAt, article.publishedAt]),
      changeFrequency: "daily",
      priority: 0.7,
      images,
    });
  }

  return Array.from(entries.values());
}
