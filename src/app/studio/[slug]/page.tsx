import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { isStudioAuthed } from "@/lib/studio/auth";
import { getArticle } from "@/lib/content/repository";
import { StudioShell } from "@/components/studio/StudioShell";
import { StudioEditor } from "@/components/studio/StudioEditor";

export const metadata = {
  title: "Edit story · Studio",
  robots: { index: false, follow: false },
};

async function EditStory({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  if (!(await isStudioAuthed())) redirect("/studio/login");
  const { slug } = await params;
  const { saved } = await searchParams;
  const article = await getArticle(slug, { includeDrafts: true });
  if (!article) notFound();

  return (
    <StudioShell mode="edit" activeSlug={article.slug}>
      <StudioEditor article={article} saved={saved === "1"} />
    </StudioShell>
  );
}

export default function EditStoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="studio-desk studio-desk-loading">Loading editor…</div>}
    >
      <EditStory params={params} searchParams={searchParams} />
    </Suspense>
  );
}
