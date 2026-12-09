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

  const keywords = [
    `Ghana ${category.name}`,
    category.name,
    "GhanaMouth",
    "Ghana news",
    ...(category.slug === "lifestyle"
      ? ["ECG prepaid", "ECG top up", "USSD codes", "eWale"]
      : []),
  ];

  return {
    title: `${category.name} — Ghana stories`,
    description: category.description,
    keywords,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: {
      type: "website",
      title: `${category.name} · GhanaMouth`,
      description: category.description,
      url: `/category/${category.slug}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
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
