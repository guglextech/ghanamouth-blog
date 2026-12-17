import { Suspense } from "react";
import { connection } from "next/server";
import { categoryCatalog, isCategory } from "@/lib/content/categories";
import { listArticles } from "@/lib/content/repository";
import { searchArticles } from "@/lib/content/search";
import { PAGE_SIZE, pageCount, parsePage } from "@/lib/content/pagination";
import { SearchForm } from "@/components/blog/SearchForm";
import { CategoryFilter } from "@/components/blog/CategoryFilter";
import { Pagination } from "@/components/blog/Pagination";
import { PostListItem } from "@/components/blog/PostListItem";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

type Props = {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
  eyebrow?: string;
  title?: string;
  description?: string;
  lockedCategory?: string;
};

export async function BlogIndex({
  searchParams,
  title = SITE_NAME,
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
  const end =
    matched.length === 0 ? 0 : Math.min(start + visible.length, matched.length);
  const categoryName =
    category === "all"
      ? null
      : categoryCatalog.find((item) => item.slug === category)?.name;
  const basePath = lockedCategory ? `/category/${lockedCategory}` : "/";
  const heading = lockedCategory && categoryName ? categoryName : title;

  return (
    <div className="feed-shell">
      <header className="feed-top">
        <Link href="/" className="blog-brand">
          {SITE_NAME}
        </Link>

        <div className="feed-search">
          <Suspense fallback={<div className="blog-search" />}>
            <SearchForm
              initialQuery={query}
              actionPath={lockedCategory ? `/category/${lockedCategory}` : "/"}
              category={lockedCategory}
            />
          </Suspense>
        </div>

        <div className="feed-actions">
          <ThemeToggle />
        </div>
      </header>

      <div className="feed-body">
        {lockedCategory ? (
          <h1 className="blog-title">{heading}</h1>
        ) : (
          <h1 className="sr-only">{SITE_NAME}</h1>
        )}

        {!lockedCategory ? (
          <CategoryFilter active={category} query={query} />
        ) : (
          <div className="blog-filters" role="navigation" aria-label="Categories">
            <Link href="/" className="blog-filter">
              All
            </Link>
            <span className="blog-filter" data-active="true">
              {categoryName}
            </span>
          </div>
        )}

        <p className="blog-count">
          {matched.length === 0
            ? "No matches"
            : `About ${matched.length.toLocaleString()} results`}
          {query ? ` for “${query}”` : null}
          {matched.length > 0 ? (
            <span className="blog-count-range">
              {" "}
              · showing {start + 1}–{end}
            </span>
          ) : null}
        </p>

        <div className="result-list">
          {visible.map((article) => (
            <PostListItem key={article.slug} article={article} />
          ))}
          {visible.length === 0 ? (
            <p className="post-empty">Try another search or category.</p>
          ) : null}
        </div>

        {matched.length > 0 ? (
          <Pagination
            page={page}
            pages={pages}
            total={matched.length}
            basePath={basePath}
            query={query}
            category={lockedCategory ? undefined : category}
          />
        ) : null}
      </div>
    </div>
  );
}
