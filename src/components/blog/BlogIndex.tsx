import { Suspense } from "react";
import { connection } from "next/server";
import { categoryCatalog, isCategory } from "@/lib/content/categories";
import { listArticles } from "@/lib/content/repository";
import { searchArticles } from "@/lib/content/search";
import {
  PAGE_SIZE,
  pageCount,
  pageWindow,
  parsePage,
} from "@/lib/content/pagination";
import { SearchForm } from "@/components/blog/SearchForm";
import { CategoryFilter } from "@/components/blog/CategoryFilter";
import { PostListItem } from "@/components/blog/PostListItem";
import Link from "next/link";

type Props = {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
  eyebrow?: string;
  title?: string;
  description?: string;
  lockedCategory?: string;
};

export async function BlogIndex({
  searchParams,
  eyebrow = "Blog",
  title = "Stories shaping Ghana today.",
  description = "News, culture, sport, and wellness — written clearly, without the clutter.",
  lockedCategory,
}: Props) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const requested = lockedCategory || params.category || "all";
  const category =
    requested === "all" || !isCategory(requested) ? "all" : requested;

  const all = await listArticles({
    category: category === "all" ? "all" : category,
  });
  const matched = query ? searchArticles(all, query) : all;
  const pages = pageCount(matched.length);
  const page = parsePage(params.page, pages);
  const start = (page - 1) * PAGE_SIZE;
  const visible = matched.slice(start, start + PAGE_SIZE);
  const end = matched.length === 0 ? 0 : Math.min(start + visible.length, matched.length);
  const categoryName =
    category === "all"
      ? null
      : categoryCatalog.find((item) => item.slug === category)?.name;

  return (
    <div className="blog-page">
      <div className="blog-hero">
        <p className="blog-eyebrow">{eyebrow}</p>
        <h1 className="blog-title">{title}</h1>
        <p className="blog-dek">{description}</p>

        <Suspense fallback={<div className="blog-search" />}>
          <SearchForm
            initialQuery={query}
            actionPath={lockedCategory ? `/category/${lockedCategory}` : "/"}
            category={lockedCategory}
          />
        </Suspense>

        {!lockedCategory ? (
          <CategoryFilter active={category} query={query} />
        ) : (
          <div className="blog-filters">
            <Link href="/" className="blog-filter">
              All
            </Link>
            <span className="blog-filter" data-active="true">
              {categoryName}
            </span>
          </div>
        )}
      </div>

      <p className="blog-count">
        {matched.length === 0
          ? "No matches"
          : `${start + 1}–${end} of ${matched.length}`}
        {query ? ` for “${query}”` : null}
      </p>

      <div className="post-panel">
        {visible.map((article) => (
          <PostListItem key={article.slug} article={article} />
        ))}
        {visible.length === 0 ? (
          <p className="post-empty">Try another search or category.</p>
        ) : null}
      </div>

      {pages > 1 ? (
        <div className="pager">
          {pageWindow(page, pages).map((item, index) => {
            if (item === "gap") {
              return (
                <span key={`gap-${index}`} className="pager-gap" aria-hidden>
                  …
                </span>
              );
            }

            const paramsNext = new URLSearchParams();
            if (query) paramsNext.set("q", query);
            if (!lockedCategory && category !== "all") {
              paramsNext.set("category", category);
            }
            if (item > 1) paramsNext.set("page", String(item));
            const base = lockedCategory ? `/category/${lockedCategory}` : "/";
            const qs = paramsNext.toString();
            return (
              <Link
                key={item}
                href={qs ? `${base}?${qs}` : base}
                data-active={page === item}
              >
                {item}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
