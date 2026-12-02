import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";
import { StudioEditor } from "@/components/studio/StudioEditor";

export const metadata = {
  title: "New story · Studio",
  robots: { index: false, follow: false },
};

async function NewStory() {
  return (
    <StudioShell mode="new">
      <StudioEditor />
    </StudioShell>
  );
}

export default function NewStoryPage() {
  return (
    <Suspense
      fallback={<div className="studio-desk studio-desk-loading">Loading editor…</div>}
    >
      <NewStory />
    </Suspense>
  );
}
