import type { Article } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/categories";
import { SITE_NAME, siteUrl } from "@/lib/site";

export function articleJsonLd(article: Article, path = `/post/${article.slug}`) {
  const url = `${siteUrl()}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: article.cover ? [article.cover] : undefined,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
    },
    mainEntityOfPage: url,
    articleSection: categoryLabel(article.category),
    keywords: article.tags.join(", "),
    inLanguage: "en-GH",
    url,
  };
}
