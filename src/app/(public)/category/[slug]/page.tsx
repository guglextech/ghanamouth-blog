import { Suspense } from "react";
import { notFound } from "next/navigation";
import { categoryCatalog, isCategory } from "@/lib/content/categories";
import { BlogIndex } from "@/components/blog/BlogIndex";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
};

export function generateStaticParams() {
  return categoryCatalog.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = categoryCatalog.find((item) => item.slug === slug);
  if (!category) return { title: "Category" };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

function CategoryFallback() {
  return (
    <div className="blog-page">
      <p className="blog-count">Loading…</p>
    </div>
  );
}

async function CategoryContent({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!isCategory(slug)) notFound();
  const category = categoryCatalog.find((item) => item.slug === slug)!;

  return (
    <BlogIndex
      searchParams={searchParams}
      eyebrow={category.name}
      title={category.name}
      description={category.description}
      lockedCategory={slug}
    />
  );
}

export default function CategoryPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<CategoryFallback />}>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
