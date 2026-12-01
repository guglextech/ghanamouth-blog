import { listArticles, saveArticle } from "@/lib/content/repository";
import { slugify } from "@/lib/content/slug";
import { categorizeItem } from "@/lib/ingest/categorize";
import { fetchRss } from "@/lib/ingest/rss";
import { getSeenLinks, rememberLinks } from "@/lib/ingest/state";
import { NEWS_SOURCES, type NewsSource } from "@/lib/ingest/sources";

export type IngestResult = {
  published: Array<{ slug: string; title: string; source: string }>;
  skipped: number;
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
  const seen = await getSeenLinks();
  const existing = dryRun ? [] : await listArticles({ includeDrafts: true });
  const bySourceUrl = new Map(
    existing
      .filter((article) => article.sourceUrl)
      .map((article) => [article.sourceUrl!, article.slug]),
  );

  const published: IngestResult["published"] = [];
  const errors: string[] = [];
  let skipped = 0;
  const newlySeen: string[] = [];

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
      const alreadySaved = bySourceUrl.has(item.link);
      if (!alreadySaved && (seen.has(item.link) || newlySeen.includes(item.link))) {
        skipped += 1;
        continue;
      }

      const { category, tag } = categorizeItem(
        source,
        item.title,
        item.description || item.contentMarkdown,
      );
      const description =
        item.description ||
        item.contentMarkdown.slice(0, 240) ||
        `Story via ${source.name}.`;
      const slugBase = slugify(`${source.id}-${item.title}`);
      const currentSlug = bySourceUrl.get(item.link);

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
            slug: currentSlug || slugBase,
            cover: item.image,
            sourceUrl: item.link,
            sourceName: source.name,
          },
          currentSlug,
        );
        published.push({
          slug: article.slug,
          title: article.title,
          source: source.name,
        });
      } else {
        published.push({
          slug: currentSlug || slugBase,
          title: item.title,
          source: source.name,
        });
      }

      newlySeen.push(item.link);
    }
  }

  if (!dryRun && newlySeen.length) {
    await rememberLinks(newlySeen);
  }

  return { published, skipped, errors };
}
