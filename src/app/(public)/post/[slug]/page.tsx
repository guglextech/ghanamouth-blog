import { Suspense } from "react";
import type { Metadata } from "next";
import { categoryLabel } from "@/lib/content/categories";
import { getArticle } from "@/lib/content/repository";
import { articlePath } from "@/lib/content/paths";
import { ArticleGuide } from "@/components/article/ArticleGuide";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Story" };
  const url = articlePath(article.slug);
  const keywords = Array.from(
    new Set([
      ...article.tags,
      categoryLabel(article.category),
      "Ghana",
      "GhanaMouth",
    ]),
  );

  return {
    title: article.title,
    description: article.description,
    keywords,
    authors: [{ name: article.author }],
    category: categoryLabel(article.category),
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      tags: article.tags,
      section: categoryLabel(article.category),
      images: article.cover
        ? [{ url: article.cover, alt: article.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: article.cover ? [article.cover] : undefined,
    },
  };
}

async function PostContent({ params }: Props) {
  const { slug } = await params;
  return <ArticleGuide slug={slug} />;
}

export default function PostPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="article-page">
          <div className="article-wrap">
            <p className="blog-count">Loading story…</p>
          </div>
        </div>
      }
    >
      <PostContent params={params} />
    </Suspense>
  );
}
