import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/content/categories";
import { getArticle, listArticles } from "@/lib/content/repository";
import { articlePath } from "@/lib/content/paths";
import { buildArticleSummary, buildKeyPoints } from "@/lib/content/search";
import { articleJsonLd } from "@/lib/seo/jsonld";
import { formatGuideDate, readingMinutes } from "@/components/TimeAgo";
import { MarkdownBody } from "@/components/article/MarkdownBody";
import { AiTools } from "@/components/article/AiTools";
import { PostListItem } from "@/components/blog/PostListItem";

export async function ArticleGuide({ slug }: { slug: string }) {
  await connection();
  const article = await getArticle(slug);
  if (!article) notFound();

  const related = (await listArticles({ category: article.category }))
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);
  const jsonLd = articleJsonLd(article, articlePath(article.slug));
  const minutes = readingMinutes(article.body);
  const label = categoryLabel(article.category);
  const summary = buildArticleSummary(article);
  const points = buildKeyPoints(article);

  return (
    <div className="article-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="article-wrap">
        <p className="article-kicker">
          <Link href={`/category/${article.category}`}>{label}</Link>
        </p>
        <h1 className="article-title">{article.title}</h1>
        <p className="article-dek">{article.description}</p>
        <div className="article-byline">
          <span>
            By <strong>{article.author}</strong>
          </span>
          <span>
            {formatGuideDate(article.publishedAt)} · {minutes} min read
          </span>
          {article.sourceUrl ? (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="article-source"
            >
              Source{article.sourceName ? `: ${article.sourceName}` : ""}
            </a>
          ) : null}
        </div>

        <AiTools
          title={article.title}
          summary={summary}
          points={points}
          body={article.body}
        />

        {article.cover ? (
          <div className="article-hero-media">
            <Image
              src={article.cover}
              alt=""
              width={1200}
              height={675}
              sizes="(max-width: 720px) 100vw, 720px"
              priority
            />
          </div>
        ) : null}

        <div className="article-body">
          <MarkdownBody source={article.body} />
        </div>

        {related.length > 0 ? (
          <section className="related">
            <h2 className="section-title">Read next</h2>
            <div className="post-panel related-panel">
              {related.map((item) => (
                <PostListItem key={item.slug} article={item} />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
