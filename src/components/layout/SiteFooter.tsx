import Link from "next/link";
import { categoryCatalog } from "@/lib/content/categories";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link href="/" className="footer-brand">
          {SITE_NAME}
        </Link>

        <nav className="footer-nav" aria-label="Footer">
          <Link href="/" className="footer-link">
            Home
          </Link>
          {categoryCatalog.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="footer-link"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <p className="footer-copy">© {year} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
