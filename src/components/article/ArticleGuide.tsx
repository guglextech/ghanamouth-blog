import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { categoryLabel } from "@/lib/content/categories";
import { getArticle, listArticles } from "@/lib/content/repository";
import { articlePath } from "@/lib/content/paths";
import { buildArticleSummary, buildKeyPoints } from "@/lib/content/search";
import { articleJsonLd } from "@/lib/seo/jsonld";
import { formatGuideDate, readingMinutes } from "@/components/TimeAgo";
import { MarkdownBody } from "@/components/article/MarkdownBody";
import { AiTools } from "@/components/article/AiTools";
import { PostListItem } from "@/components/blog/PostListItem";
import { CoverImage } from "@/components/media/CoverImage";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import {
  articleHasUssdEmbed,
  UssdEmbed,
  ussdEmbedHint,
} from "@/components/article/UssdEmbed";
import { SITE_NAME, siteUrl } from "@/lib/site";
import type { CategorySlug } from "@/types/blog";

function hostLabel() {
  try {
    return new URL(siteUrl()).host.replace(/^www\./, "");
  } catch {
    return "ghanamouth.com";
  }
}

async function RelatedStories({
  slug,
  category,
}: {
  slug: string;
  category: CategorySlug;
}) {
  const related = (await listArticles({ category }))
    .filter((item) => item.slug !== slug)
    .slice(0, 3);
  if (related.length === 0) return null;

  return (
    <section className="related">
      <h2 className="section-title">More like this</h2>
      <div className="result-list related-panel">
        {related.map((item) => (
          <PostListItem key={item.slug} article={item} />
        ))}
      </div>
    </section>
  );
}

export async function ArticleGuide({ slug }: { slug: string }) {
  const article = await getArticle(slug);
  if (!article) notFound();

  const jsonLd = articleJsonLd(article, articlePath(article.slug));
  const minutes = readingMinutes(article.body);
  const label = categoryLabel(article.category);
  const summary = buildArticleSummary(article);
  const points = buildKeyPoints(article);
  const host = hostLabel();

  return (
    <div className="article-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="feed-top article-chrome">
        <Link href="/" className="blog-brand">
          {SITE_NAME}
        </Link>
        <div className="article-toolbar">
          <Link href="/" className="article-back" aria-label="Back to results">
            <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={1.8} />
            <span>Results</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <article className="article-wrap">
        <p className="article-source-path">
          <Link href="/">{host}</Link>
          <span aria-hidden> › </span>
          <Link href={`/category/${article.category}`}>{label}</Link>
        </p>

        <h1 className="article-title">{article.title}</h1>
        <p className="article-dek">{article.description}</p>

        <div className="article-byline">
          <span>{article.author}</span>
          <span aria-hidden>·</span>
          <time dateTime={article.publishedAt}>
            {formatGuideDate(article.publishedAt)}
          </time>
          <span aria-hidden>·</span>
          <span>{minutes} min read</span>
          {article.sourceUrl ? (
            <>
              <span aria-hidden>·</span>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="article-source"
              >
                {article.sourceName || "Source"}
              </a>
            </>
          ) : null}
        </div>

        {articleHasUssdEmbed(article) ? (
          <UssdEmbed hint={ussdEmbedHint(article)} />
        ) : null}

        {article.cover ? (
          <div className="article-hero-media">
            <CoverImage src={article.cover} alt="" priority />
          </div>
        ) : null}

        <AiTools
          title={article.title}
          summary={summary}
          points={points}
          body={article.body}
        />

        <div className="article-body">
          <MarkdownBody source={article.body} />
        </div>

        <Suspense fallback={null}>
          <RelatedStories slug={article.slug} category={article.category} />
        </Suspense>
      </article>
    </div>
  );
}
