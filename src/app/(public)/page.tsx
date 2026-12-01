import { Suspense } from "react";
import { BlogIndex } from "@/components/blog/BlogIndex";

type Props = {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
};

export default function HomePage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <div className="blog-page">
          <p className="blog-count">Loading…</p>
        </div>
      }
    >
      <BlogIndex searchParams={searchParams} />
    </Suspense>
  );
}
