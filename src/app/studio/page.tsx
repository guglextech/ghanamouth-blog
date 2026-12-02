import { Suspense } from "react";
import Link from "next/link";
import { StudioShell } from "@/components/studio/StudioShell";

export const metadata = {
  title: "Stories · Studio",
  robots: { index: false, follow: false },
};

async function StudioHome() {
  return (
    <StudioShell mode="list">
      <div className="studio-empty-stage">
        <p className="studio-kicker">Editor</p>
        <h2>Select a story</h2>
        <p>Pick something from the left, or start a new one.</p>
        <Link href="/studio/new" className="studio-publish">
          New story
        </Link>
      </div>
    </StudioShell>
  );
}

export default function StudioHomePage() {
  return (
    <Suspense
      fallback={<div className="studio-desk studio-desk-loading">Loading studio…</div>}
    >
      <StudioHome />
    </Suspense>
  );
}
