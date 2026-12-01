import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/categories";
import { articlePath } from "@/lib/content/paths";
import { formatGuideDate, readingMinutes } from "@/components/TimeAgo";

export function PostListItem({ article }: { article: Article }) {
  return (
    <Link
      href={articlePath(article.slug)}
      className="post-row"
      data-has-media={article.cover ? "true" : "false"}
    >
      {article.cover ? (
        <div className="post-row-media">
          <Image
            src={article.cover}
            alt=""
            width={220}
            height={148}
            sizes="(max-width: 640px) 96px, 140px"
          />
        </div>
      ) : null}
      <div className="post-row-copy">
        <p className="post-row-meta">
          <span>{categoryLabel(article.category)}</span>
          <span aria-hidden>·</span>
          <time dateTime={article.publishedAt}>
            {formatGuideDate(article.publishedAt)}
          </time>
          <span aria-hidden>·</span>
          <span>{readingMinutes(article.body)} min read</span>
        </p>
        <h2 className="post-row-title">{article.title}</h2>
        <p className="post-row-dek">{article.description}</p>
      </div>
    </Link>
  );
}
