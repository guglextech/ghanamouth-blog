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
  return {
    title: article.title,
    description: article.description,
    keywords: article.tags,
    authors: [{ name: article.author }],
    alternates: { canonical: url },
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
      images: article.cover ? [{ url: article.cover }] : undefined,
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
        <div className="container section">
          <p className="story-meta">Loading story…</p>
        </div>
      }
    >
      <PostContent params={params} />
    </Suspense>
  );
}
