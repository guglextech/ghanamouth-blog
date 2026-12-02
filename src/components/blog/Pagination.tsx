"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { pageWindow } from "@/lib/content/pagination";

type Props = {
  page: number;
  pages: number;
  total: number;
  basePath: string;
  query?: string;
  category?: string;
};

export function Pagination({
  page,
  pages,
  total,
  basePath,
  query = "",
  category,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [jump, setJump] = useState(String(page));

  useEffect(() => {
    setJump(String(page));
  }, [page]);

  function hrefFor(target: number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (category && category !== "all") next.set("category", category);
    if (target > 1) next.set("page", String(target));
    const qs = next.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  function onJump(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = Math.min(pages, Math.max(1, Math.floor(Number(jump)) || 1));
    setJump(String(next));
    startTransition(() => {
      router.push(hrefFor(next));
    });
  }

  if (total === 0) return null;

  return (
    <nav className="pager" aria-label="Pagination">
      <div className="pager-row">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} rel="prev" className="pager-step">
            Previous
          </Link>
        ) : (
          <span className="pager-step" aria-disabled="true">
            Previous
          </span>
        )}

        <div className="pager-pages">
          {pageWindow(page, pages).map((item, index) => {
            if (item === "gap") {
              return (
                <span key={`gap-${index}`} className="pager-gap" aria-hidden>
                  …
                </span>
              );
            }

            return (
              <Link
                key={item}
                href={hrefFor(item)}
                className="pager-page"
                data-active={page === item}
                aria-current={page === item ? "page" : undefined}
              >
                {item}
              </Link>
            );
          })}
        </div>

        {page < pages ? (
          <Link href={hrefFor(page + 1)} rel="next" className="pager-step">
            Next
          </Link>
        ) : (
          <span className="pager-step" aria-disabled="true">
            Next
          </span>
        )}
      </div>

      <div className="pager-meta">
        <p className="pager-status">
          Page {page} of {pages}
          <span aria-hidden> · </span>
          {total} total
        </p>

        {pages > 1 ? (
          <form className="pager-jump" onSubmit={onJump}>
            <label htmlFor="pager-jump-input" className="pager-jump-label">
              Go to
            </label>
            <input
              id="pager-jump-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={pages}
              value={jump}
              onChange={(event) => setJump(event.target.value)}
              aria-label="Jump to page"
              disabled={pending}
            />
            <button type="submit" disabled={pending}>
              Go
            </button>
          </form>
        ) : null}
      </div>
    </nav>
  );
}
