import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isStudioAuthed } from "@/lib/studio/auth";
import { listArticles } from "@/lib/content/repository";
import { categoryLabel } from "@/lib/content/categories";
import { logoutAction } from "@/app/studio/actions";
import { formatPostDate } from "@/components/TimeAgo";
import { FetchNewsButton } from "@/components/studio/FetchNewsButton";

export const metadata = {
  title: "Stories · Studio",
  robots: { index: false, follow: false },
};

async function StoryList() {
  if (!(await isStudioAuthed())) redirect("/studio/login");
  const articles = await listArticles({ includeDrafts: true });

  return (
    <main className="studio-list">
      <header>
        <div>
          <p className="studio-kicker">GhanaMouth Studio</p>
          <h1>Your stories</h1>
        </div>
        <div className="studio-list-actions">
          <FetchNewsButton />
          <form action={logoutAction}>
            <button type="submit" className="studio-text">
              Sign out
            </button>
          </form>
          <Link href="/studio/new" className="studio-publish">
            New story
          </Link>
        </div>
      </header>
      <ul>
        {articles.length === 0 ? (
          <li className="studio-empty">No stories yet. Write the first one.</li>
        ) : (
          articles.map((article) => (
            <li key={article.slug}>
              <Link href={`/studio/${article.slug}`}>
                <strong>{article.title}</strong>
                <span>
                  {categoryLabel(article.category)} · {formatPostDate(article.publishedAt)}
                  {article.draft ? " · Draft" : ""}
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </main>
  );
}

export default function StudioHomePage() {
  return (
    <Suspense fallback={<main className="studio-list">Loading stories…</main>}>
      <StoryList />
    </Suspense>
  );
}
