import Link from "next/link";

export default function NotFound() {
  return (
    <div className="blog-page">
      <p className="blog-eyebrow">404</p>
      <h1 className="blog-title">Page not found</h1>
      <p className="blog-dek">The link may be broken, or the story may have been removed.</p>
      <p style={{ marginTop: "1.25rem" }}>
        <Link href="/" className="blog-filter" data-active="true">
          Back to blog
        </Link>
      </p>
    </div>
  );
}
