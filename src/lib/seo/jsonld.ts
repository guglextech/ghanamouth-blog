import type { Article } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/categories";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";

export function organizationJsonLd() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: SITE_NAME,
    alternateName: ["Ghana Mouth", "ghanamouth"],
    url,
    description: SITE_TAGLINE,
    publishingPrinciples: `${url}/`,
    sameAs: [],
    areaServed: {
      "@type": "Country",
      name: "Ghana",
    },
    knowsAbout: [
      "Ghana news",
      "ECG prepaid",
      "ECG top up",
      "ECG Power App",
      "NEDCo prepaid",
      "electricity bill payment Ghana",
      "USSD shortcodes",
      "BECE result checker",
      "BECE result checker PIN",
      "WASSCE checker",
      "WAEC results",
      "CSSPS placement",
      "Ghana lifestyle",
    ],
  };
}

export function websiteJsonLd() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url,
    description: SITE_TAGLINE,
    inLanguage: "en-GH",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${url}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function articleJsonLd(article: Article, path = `/post/${article.slug}`) {
  const url = `${siteUrl()}${path}`;
  const keywords = Array.from(
    new Set(
      [
        ...article.tags,
        categoryLabel(article.category),
        "Ghana",
        SITE_NAME,
      ].filter(Boolean),
    ),
  );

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
      "@type": "NewsMediaOrganization",
      name: SITE_NAME,
      url: siteUrl(),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection: categoryLabel(article.category),
    keywords: keywords.join(", "),
    inLanguage: "en-GH",
    isAccessibleForFree: true,
    url,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".article-title", ".article-dek"],
    },
  };
}
