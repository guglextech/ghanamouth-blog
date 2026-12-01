import { promises as fs } from "fs";
import path from "path";
import matter from "gray-matter";
import type { Category, CategorySlug } from "@/types/blog";
import type { Article, ArticleInput } from "@/lib/content/types";
import { categoryCatalog, isCategory } from "@/lib/content/categories";
import { slugify } from "@/lib/content/slug";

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
  const publishedAt = asString(data.publishedAt, new Date().toISOString());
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

export async function listArticles(options?: {
  includeDrafts?: boolean;
  category?: CategorySlug | "all";
  tag?: string;
}): Promise<Article[]> {
  await ensureDir();
  const files = (await fs.readdir(DIR)).filter((file) => file.endsWith(".md"));
  const articles: Article[] = [];
  for (const file of files) {
    const raw = await fs.readFile(path.join(DIR, file), "utf8");
    const parsed = matter(raw);
    const article = toArticle(parsed.data, parsed.content, file);
    if (article) articles.push(article);
  }
  const tag = options?.tag?.toLowerCase();
  const visible = articles
    .filter((article) => options?.includeDrafts || !article.draft)
    .filter((article) =>
      !options?.category || options.category === "all"
        ? true
        : article.category === options.category,
    )
    .filter((article) =>
      !tag ? true : article.tags.map((t) => t.toLowerCase()).includes(tag),
    );
  return visible.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export async function getArticle(
  slug: string,
  options?: { includeDrafts?: boolean },
): Promise<Article | null> {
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
    cover: input.cover?.trim() || existing?.cover,
    sourceUrl: input.sourceUrl?.trim() || existing?.sourceUrl,
    sourceName: input.sourceName?.trim() || existing?.sourceName,
    publishedAt: existing?.publishedAt || input.publishedAt || now,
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
