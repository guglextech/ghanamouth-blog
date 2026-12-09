import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { categoryCatalog } from "@/lib/content/categories";
import { articlePath } from "@/lib/content/paths";
import { listArticles, siteUrl } from "@/lib/content/repository";
import {
  absoluteUrl,
  articleChangeFrequency,
  articleSitemapPriority,
  PRIORITY_GUIDE_SLUGS,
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

function coverImageUrl(base: string, cover?: string) {
  if (!cover) return undefined;
  // Image locs are emitted raw by Next — escape XML entities ourselves.
  return [sitemapXmlUrl(absoluteUrl(base, cover))];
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
    // Keep raw URLs here — Next.js MetadataRoute serializes & escapes XML.
    const normalized: MetadataRoute.Sitemap[number] = {
      ...entry,
      url: entry.url,
      images: entry.images,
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
      lastModified: route.path === "/" ? newestArticleAt : now,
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
      priority: 0.88,
    });
  }

  // Ensure high-intent guides stay visible even if temporarily unpublished.
  for (const slug of PRIORITY_GUIDE_SLUGS) {
    const article = articles.find((item) => item.slug === slug);
    put({
      url: absoluteUrl(base, articlePath(slug)),
      lastModified: article
        ? latestDate([article.updatedAt, article.publishedAt])
        : now,
      changeFrequency: "daily",
      priority: 0.98,
      images: coverImageUrl(base, article?.cover),
    });
  }

  for (const article of articles) {
    put({
      url: absoluteUrl(base, articlePath(article.slug)),
      lastModified: latestDate([article.updatedAt, article.publishedAt]),
      changeFrequency: articleChangeFrequency(article),
      priority: articleSitemapPriority(article),
      images: coverImageUrl(base, article.cover),
    });
  }

  return Array.from(entries.values()).sort((a, b) => {
    const priorityDiff = (b.priority ?? 0) - (a.priority ?? 0);
    if (priorityDiff !== 0) return priorityDiff;
    const aTime = new Date(a.lastModified ?? 0).getTime();
    const bTime = new Date(b.lastModified ?? 0).getTime();
    return bTime - aTime;
  });
}
