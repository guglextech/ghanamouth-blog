import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isStudioAuthed } from "@/lib/studio/auth";
import { StudioEditor } from "@/components/studio/StudioEditor";

export const metadata = {
  title: "New story · Studio",
  robots: { index: false, follow: false },
};

async function NewStory() {
  if (!(await isStudioAuthed())) redirect("/studio/login");
  return <StudioEditor />;
}

export default function NewStoryPage() {
  return (
    <Suspense fallback={<main className="studio-login">Loading editor…</main>}>
      <NewStory />
    </Suspense>
  );
}
