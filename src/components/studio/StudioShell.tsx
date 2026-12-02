import Link from "next/link";
import { redirect } from "next/navigation";
import { isStudioAuthed } from "@/lib/studio/auth";
import { listArticles } from "@/lib/content/repository";
import { categoryLabel } from "@/lib/content/categories";
import { logoutAction } from "@/app/studio/actions";
import { formatPostDate } from "@/components/TimeAgo";
import { FetchNewsButton } from "@/components/studio/FetchNewsButton";

type StudioShellProps = {
  children: React.ReactNode;
  activeSlug?: string | null;
  mode?: "list" | "edit" | "new";
};

export async function StudioShell({
  children,
  activeSlug = null,
  mode = "list",
}: StudioShellProps) {
  if (!(await isStudioAuthed())) redirect("/studio/login");
  const articles = await listArticles({ includeDrafts: true });

  return (
    <div className="studio-desk" data-mode={mode}>
      <header className="studio-topbar">
        <div className="studio-topbar-start">
          {mode !== "list" ? (
            <Link href="/studio" className="studio-back-link">
              Stories
            </Link>
          ) : null}
          <Link href="/studio" className="studio-brand">
            <span className="studio-brand-full">GhanaMouth Studio</span>
            <span className="studio-brand-short">Studio</span>
          </Link>
        </div>
        <div className="studio-topbar-actions">
          <FetchNewsButton />
          <form action={logoutAction}>
            <button type="submit" className="studio-text">
              <span className="studio-label-full">Sign out</span>
              <span className="studio-label-short">Out</span>
            </button>
          </form>
          <Link
            href="/studio/new"
            className="studio-publish"
            data-active={mode === "new" ? "true" : "false"}
          >
            <span className="studio-label-full">New story</span>
            <span className="studio-label-short">New</span>
          </Link>
        </div>
      </header>

      <div className="studio-split">
        <aside className="studio-rail" aria-label="Stories">
          <div className="studio-rail-head">
            <div>
              <h1>Stories</h1>
              <p>{articles.length} total</p>
            </div>
          </div>
          <ul className="studio-rail-list">
            {articles.length === 0 ? (
              <li className="studio-empty">No stories yet.</li>
            ) : (
              articles.map((article) => {
                const active = article.slug === activeSlug;
                return (
                  <li key={article.slug}>
                    <Link
                      href={`/studio/${article.slug}`}
                      className="studio-rail-item"
                      data-active={active ? "true" : "false"}
                      aria-current={active ? "page" : undefined}
                    >
                      <strong>{article.title}</strong>
                      <span>
                        {categoryLabel(article.category)} ·{" "}
                        {formatPostDate(article.publishedAt)}
                        {article.draft ? " · Draft" : ""}
                      </span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        <section className="studio-stage" aria-label="Editor">
          {children}
        </section>
      </div>
    </div>
  );
}
