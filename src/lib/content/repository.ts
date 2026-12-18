import { promises as fs } from "fs";
import path from "path";
import matter from "gray-matter";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, CategorySlug } from "@/types/blog";
import type { Article, ArticleInput } from "@/lib/content/types";
import { categoryCatalog, isCategory } from "@/lib/content/categories";
import { slugify } from "@/lib/content/slug";

export const ARTICLES_CACHE_TAG = "articles";

const DIR = path.join(process.cwd(), "content", "posts");

async function ensureDir() {
  await fs.mkdir(DIR, { recursive: true });
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

function toArticle(
  data: Record<string, unknown>,
  body: string,
  filename: string,
): Article | null {
  const category = asString(data.category);
  if (!isCategory(category)) return null;
  const slug = asString(data.slug) || filename.replace(/\.md$/, "");
  const title = asString(data.title);
  if (!title) return null;
  const publishedAt = asString(data.publishedAt, "1970-01-01T00:00:00.000Z");
  const cover = asString(data.cover) || undefined;
  const sourceUrl = asString(data.sourceUrl) || undefined;
  const sourceName = asString(data.sourceName) || undefined;
  return {
    slug,
    title,
    description: asString(data.description),
    body: body.trim(),
    category,
    tags: asTags(data.tags),
    author: asString(data.author, "GhanaMouth Desk"),
    cover,
    sourceUrl,
    sourceName,
    publishedAt,
    updatedAt: asString(data.updatedAt, publishedAt),
    draft: data.draft === true,
  };
}

function serialize(article: Article): string {
  return matter.stringify(article.body ? `\n${article.body}\n` : "\n", {
    title: article.title,
    description: article.description,
    slug: article.slug,
    category: article.category,
    tags: article.tags,
    author: article.author,
    cover: article.cover || "",
    sourceUrl: article.sourceUrl || "",
    sourceName: article.sourceName || "",
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    draft: article.draft,
  });
}

async function loadArticlesFromDisk(): Promise<Article[]> {
  await ensureDir();
  const files = (await fs.readdir(DIR)).filter((file) => file.endsWith(".md"));
  const parsed = await Promise.all(
    files.map(async (file) => {
      const raw = await fs.readFile(path.join(DIR, file), "utf8");
      const matterFile = matter(raw);
      return toArticle(matterFile.data, matterFile.content, file);
    }),
  );
  return parsed
    .filter((article): article is Article => article !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function readAllArticlesCached(): Promise<Article[]> {
  "use cache";
  cacheTag(ARTICLES_CACHE_TAG);
  cacheLife("hours");
  return loadArticlesFromDisk();
}

async function readAllArticles(): Promise<Article[]> {
  // Ingest CLI runs via tsx, outside Next — cacheTag() is Next-only.
  if (process.env.NEXT_RUNTIME) {
    return readAllArticlesCached();
  }
  return loadArticlesFromDisk();
}

export async function listArticles(options?: {
  includeDrafts?: boolean;
  category?: CategorySlug | "all";
  tag?: string;
}): Promise<Article[]> {
  const articles = await readAllArticles();
  const tag = options?.tag?.toLowerCase();
  return articles
    .filter((article) => options?.includeDrafts || !article.draft)
    .filter((article) =>
      !options?.category || options.category === "all"
        ? true
        : article.category === options.category,
    )
    .filter((article) =>
      !tag ? true : article.tags.map((t) => t.toLowerCase()).includes(tag),
    );
}

async function readArticleFile(slug: string): Promise<Article | null> {
  try {
    const filename = `${slug}.md`;
    const raw = await fs.readFile(path.join(DIR, filename), "utf8");
    const parsed = matter(raw);
    return toArticle(parsed.data, parsed.content, filename);
  } catch {
    return null;
  }
}

export async function getArticle(
  slug: string,
  options?: { includeDrafts?: boolean },
): Promise<Article | null> {
  const direct = await readArticleFile(slug);
  if (direct && (options?.includeDrafts || !direct.draft)) return direct;
  const articles = await listArticles({
    includeDrafts: options?.includeDrafts ?? false,
  });
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  const articles = await listArticles();
  return categoryCatalog.map((category) => ({
    ...category,
    posts: articles.filter((article) => article.category === category.slug)
      .length,
  }));
}

async function uniqueSlug(base: string, current?: string): Promise<string> {
  let slug = base;
  let n = 2;
  while (true) {
    if (current && slug === current) return slug;
    try {
      await fs.access(path.join(DIR, `${slug}.md`));
      slug = `${base}-${n}`;
      n += 1;
    } catch {
      return slug;
    }
  }
}

export async function saveArticle(
  input: ArticleInput,
  currentSlug?: string,
): Promise<Article> {
  await ensureDir();
  const existing = currentSlug
    ? await getArticle(currentSlug, { includeDrafts: true })
    : null;
  const now = new Date().toISOString();
  const base = slugify(input.slug || input.title);
  const slug = await uniqueSlug(base, existing?.slug);
  const article: Article = {
    slug,
    title: input.title.trim(),
    description: input.description.trim(),
    body: input.body.trim(),
    category: input.category,
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
    author: input.author.trim() || "GhanaMouth Desk",
    cover: input.cover?.trim() || undefined,
    sourceUrl: input.sourceUrl?.trim() || existing?.sourceUrl,
    sourceName: input.sourceName?.trim() || existing?.sourceName,
    publishedAt: input.publishedAt || existing?.publishedAt || now,
    updatedAt: now,
    draft: Boolean(input.draft),
  };

  if (existing && existing.slug !== slug) {
    await fs.unlink(path.join(DIR, `${existing.slug}.md`));
  }
  await fs.writeFile(path.join(DIR, `${slug}.md`), serialize(article), "utf8");
  return article;
}

export async function deleteArticle(slug: string): Promise<void> {
  await fs.unlink(path.join(DIR, `${slug}.md`));
}

export { siteUrl } from "@/lib/site";
