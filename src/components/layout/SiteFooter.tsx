import Link from "next/link";
import { navTree } from "@/lib/content/categories";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">{SITE_NAME}</div>
          <p className="footer-dek">{SITE_TAGLINE}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          {navTree.map((item) => (
            <Link key={item.slug} href={`/category/${item.slug}`}>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container">
        <p className="footer-copy">© 2026 {SITE_NAME}</p>
      </div>
    </footer>
  );
}
