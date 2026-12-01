import type { CategorySlug } from "@/types/blog";

export type NewsSource = {
  id: string;
  name: string;
  feedUrl: string;
  siteUrl: string;
  defaultCategory: CategorySlug;
  defaultTag: string;
};

/** Public RSS feeds from popular Ghana news publishers. */
export const NEWS_SOURCES: NewsSource[] = [
  {
    id: "myjoyonline",
    name: "MyJoyOnline",
    feedUrl: "https://www.myjoyonline.com/feed/",
    siteUrl: "https://www.myjoyonline.com",
    defaultCategory: "news",
    defaultTag: "ghana",
  },
  {
    id: "adomonline",
    name: "AdomOnline",
    feedUrl: "https://www.adomonline.com/feed/",
    siteUrl: "https://www.adomonline.com",
    defaultCategory: "news",
    defaultTag: "ghana",
  },
  {
    id: "3news",
    name: "3News",
    feedUrl: "https://www.3news.com/feed/",
    siteUrl: "https://www.3news.com",
    defaultCategory: "news",
    defaultTag: "politics",
  },
];

export const INGEST_LIMIT_PER_RUN = 10;
export const INGEST_LIMIT_PER_SOURCE = 3;
