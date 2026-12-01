import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-bar">
        <Link href="/" className="footer-brand">
          {SITE_NAME}
        </Link>
        <p className="footer-copy">© 2026</p>
      </div>
    </footer>
  );
}
