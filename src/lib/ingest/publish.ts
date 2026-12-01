import { saveArticle } from "@/lib/content/repository";
import { slugify } from "@/lib/content/slug";
import { categorizeItem } from "@/lib/ingest/categorize";
import { fetchRss } from "@/lib/ingest/rss";
import { getSeenLinks, rememberLinks } from "@/lib/ingest/state";
import {
  INGEST_LIMIT_PER_RUN,
  INGEST_LIMIT_PER_SOURCE,
  NEWS_SOURCES,
  type NewsSource,
} from "@/lib/ingest/sources";

export type IngestResult = {
  published: Array<{ slug: string; title: string; source: string }>;
  skipped: number;
  errors: string[];
};

function buildBody(args: {
  source: NewsSource;
  description: string;
  link: string;
}) {
  const excerpt =
    args.description ||
    `A new briefing from ${args.source.name}. Open the source for the full report.`;

  return [
    `> Via [${args.source.name}](${args.link}). GhanaMouth publishes an attributed briefing — not a full reprint.`,
    "",
    excerpt,
    "",
    `**Source:** [${args.source.name}](${args.link})`,
    "",
    `[Read the full story on ${args.source.name}](${args.link})`,
  ].join("\n");
}

export async function ingestGhanaNews(options?: {
  dryRun?: boolean;
}): Promise<IngestResult> {
  const dryRun = Boolean(options?.dryRun);
  const seen = await getSeenLinks();
  const published: IngestResult["published"] = [];
  const errors: string[] = [];
  let skipped = 0;
  const newlySeen: string[] = [];

  for (const source of NEWS_SOURCES) {
    if (published.length >= INGEST_LIMIT_PER_RUN) break;

    let items = [];
    try {
      items = await fetchRss(source.feedUrl);
    } catch (error) {
      errors.push(
        `${source.id}: ${error instanceof Error ? error.message : "feed error"}`,
      );
      continue;
    }

    let taken = 0;
    for (const item of items) {
      if (published.length >= INGEST_LIMIT_PER_RUN) break;
      if (taken >= INGEST_LIMIT_PER_SOURCE) break;
      if (seen.has(item.link) || newlySeen.includes(item.link)) {
        skipped += 1;
        continue;
      }

      const { category, tag } = categorizeItem(
        source,
        item.title,
        item.description,
      );
      const description =
        item.description.slice(0, 220) ||
        `Attributed briefing from ${source.name}.`;
      const slugBase = slugify(`${source.id}-${item.title}`);

      if (!dryRun) {
        const article = await saveArticle({
          title: item.title,
          description,
          body: buildBody({
            source,
            description: item.description,
            link: item.link,
          }),
          category,
          tags: [tag, "wire", source.id],
          author: `${source.name} via GhanaMouth`,
          publishedAt: item.publishedAt,
          draft: false,
          slug: slugBase,
          cover: undefined,
          sourceUrl: item.link,
          sourceName: source.name,
        });
        published.push({
          slug: article.slug,
          title: article.title,
          source: source.name,
        });
      } else {
        published.push({
          slug: slugBase,
          title: item.title,
          source: source.name,
        });
      }

      newlySeen.push(item.link);
      taken += 1;
    }
  }

  if (!dryRun && newlySeen.length) {
    await rememberLinks(newlySeen);
  }

  return { published, skipped, errors };
}
