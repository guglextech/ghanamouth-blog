import Link from "next/link";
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
  function hrefFor(target: number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (category && category !== "all") next.set("category", category);
    if (target > 1) next.set("page", String(target));
    const qs = next.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  if (total === 0 || pages <= 1) return null;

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
    </nav>
  );
}
