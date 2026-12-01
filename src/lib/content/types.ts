import type { CategorySlug } from "@/types/blog";

export type ArticleInput = {
  title: string;
  description: string;
  body: string;
  category: CategorySlug;
  tags: string[];
  author: string;
  cover?: string;
  sourceUrl?: string;
  sourceName?: string;
  publishedAt?: string;
  draft?: boolean;
  slug?: string;
};

export type Article = {
  slug: string;
  title: string;
  description: string;
  body: string;
  category: CategorySlug;
  tags: string[];
  author: string;
  cover?: string;
  sourceUrl?: string;
  sourceName?: string;
  publishedAt: string;
  updatedAt: string;
  draft: boolean;
};
