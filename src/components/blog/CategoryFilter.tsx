import Link from "next/link";
import { categoryCatalog } from "@/lib/content/categories";

type Props = {
  active?: string | "all";
  query?: string;
};

export function CategoryFilter({ active = "all", query }: Props) {
  const q = query?.trim();

  function hrefFor(slug: string | "all") {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (slug !== "all") params.set("category", slug);
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <div className="blog-filters" role="navigation" aria-label="Categories">
      <Link href={hrefFor("all")} className="blog-filter" data-active={active === "all"}>
        All
      </Link>
      {categoryCatalog.map((category) => (
        <Link
          key={category.slug}
          href={hrefFor(category.slug)}
          className="blog-filter"
          data-active={active === category.slug}
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
