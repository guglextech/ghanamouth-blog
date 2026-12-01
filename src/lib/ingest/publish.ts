import {
  deleteArticle,
  listArticles,
  saveArticle,
} from "@/lib/content/repository";
import { slugify } from "@/lib/content/slug";
import { categorizeItem } from "@/lib/ingest/categorize";
import { fetchRss } from "@/lib/ingest/rss";
import { writeSeenLinks } from "@/lib/ingest/state";
import { NEWS_SOURCES, type NewsSource } from "@/lib/ingest/sources";

export type IngestResult = {
  published: Array<{ slug: string; title: string; source: string; action: "created" | "replaced" }>;
  removed: Array<{ slug: string; title: string }>;
  errors: string[];
};

function buildBody(args: {
  source: NewsSource;
  markdown: string;
  link: string;
  images: string[];
}) {
  const body = args.markdown.trim();
  const extraImages = args.images
    .filter((src) => !body.includes(src))
    .map((src) => `![](${src})`)
    .join("\n\n");

  return [
    `> Via [${args.source.name}](${args.link}). Full feed content with attribution.`,
    "",
    body || `Open the source for the full report on ${args.source.name}.`,
    extraImages ? `\n\n${extraImages}` : "",
    "",
    `**Source:** [${args.source.name}](${args.link})`,
    "",
    `[Read on ${args.source.name}](${args.link})`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function ingestGhanaNews(options?: {
  dryRun?: boolean;
}): Promise<IngestResult> {
  const dryRun = Boolean(options?.dryRun);
  const existing = await listArticles({ includeDrafts: true });
  const bySourceUrl = new Map(
    existing
      .filter((article) => article.sourceUrl)
      .map((article) => [article.sourceUrl!, article]),
  );

  const published: IngestResult["published"] = [];
  const removed: IngestResult["removed"] = [];
  const errors: string[] = [];
  const liveSourceUrls = new Set<string>();

  for (const source of NEWS_SOURCES) {
    let items = [];
    try {
      items = await fetchRss(source.feedUrl);
    } catch (error) {
      errors.push(
        `${source.id}: ${error instanceof Error ? error.message : "feed error"}`,
      );
      continue;
    }

    for (const item of items) {
      liveSourceUrls.add(item.link);

      const { category, tag } = categorizeItem(
        source,
        item.title,
        item.description || item.contentMarkdown,
      );
      const description =
        item.description ||
        item.contentMarkdown.slice(0, 240) ||
        `Story via ${source.name}.`;
      const current = bySourceUrl.get(item.link);
      const slugBase = slugify(`${source.id}-${item.title}`);
      const action = current ? "replaced" : "created";

      if (!dryRun) {
        const article = await saveArticle(
          {
            title: item.title,
            description,
            body: buildBody({
              source,
              markdown: item.contentMarkdown,
              link: item.link,
              images: item.images,
            }),
            category,
            tags: [tag, "wire", source.id],
            author: `${source.name} via GhanaMouth`,
            publishedAt: item.publishedAt,
            draft: false,
            slug: current?.slug || slugBase,
            cover: item.image || "",
            sourceUrl: item.link,
            sourceName: source.name,
          },
          current?.slug,
        );
        published.push({
          slug: article.slug,
          title: article.title,
          source: source.name,
          action,
        });
        bySourceUrl.set(item.link, article);
      } else {
        published.push({
          slug: current?.slug || slugBase,
          title: item.title,
          source: source.name,
          action,
        });
      }
    }
  }

  // Remove wire stories that disappeared from the live feeds.
  const wireArticles = existing.filter(
    (article) =>
      article.tags.includes("wire") ||
      Boolean(article.sourceUrl && article.sourceName),
  );

  for (const article of wireArticles) {
    if (!article.sourceUrl || liveSourceUrls.has(article.sourceUrl)) continue;
    if (!dryRun) {
      await deleteArticle(article.slug);
    }
    removed.push({ slug: article.slug, title: article.title });
  }

  if (!dryRun) {
    await writeSeenLinks(Array.from(liveSourceUrls));
  }

  return { published, removed, errors };
}
