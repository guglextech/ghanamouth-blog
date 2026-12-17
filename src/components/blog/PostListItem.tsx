import Link from "next/link";
import type { Article } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/categories";
import { articlePath } from "@/lib/content/paths";
import { formatRelativeDate, readingMinutes } from "@/components/TimeAgo";
import { CoverImage } from "@/components/media/CoverImage";
import { SITE_NAME, siteUrl } from "@/lib/site";

function hostLabel() {
  try {
    return new URL(siteUrl()).host.replace(/^www\./, "");
  } catch {
    return "ghanamouth.com";
  }
}

export function PostListItem({ article }: { article: Article }) {
  const href = articlePath(article.slug);
  const category = categoryLabel(article.category);
  const minutes = readingMinutes(article.body);
  const host = hostLabel();

  return (
    <article className="result-item">
      <div className="result-source">
        <span className="result-source-path">
          {host}
          <span aria-hidden> › </span>
          {category}
        </span>
      </div>

      <h2 className="result-title">
        <Link href={href}>{article.title}</Link>
      </h2>

      <div className="result-body" data-has-media={article.cover ? "true" : "false"}>
        {article.cover ? (
          <Link href={href} className="result-thumb" tabIndex={-1} aria-hidden>
            <CoverImage src={article.cover} alt="" />
            <span className="result-play">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <path fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5z" />
              </svg>
            </span>
            <span className="result-dur">{minutes} min</span>
          </Link>
        ) : null}

        <div className="result-copy">
          <p className="result-snippet">{article.description}</p>
          <p className="result-meta">
            <span>{SITE_NAME}</span>
            <span aria-hidden>·</span>
            <span>{category}</span>
            <span aria-hidden>·</span>
            <time dateTime={article.publishedAt}>
              {formatRelativeDate(article.publishedAt)}
            </time>
          </p>
        </div>
      </div>
    </article>
  );
}
