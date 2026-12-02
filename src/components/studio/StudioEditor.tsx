"use client";

import dynamic from "next/dynamic";
import type { Article } from "@/lib/content/types";

const StoryEditor = dynamic(
  () => import("@/components/studio/StoryEditor").then((mod) => mod.StoryEditor),
  {
    ssr: false,
    loading: () => <div className="studio-empty-stage">Loading editor…</div>,
  },
);

export function StudioEditor({
  article,
  saved,
}: {
  article?: Article;
  saved?: boolean;
}) {
  return <StoryEditor article={article} saved={saved} />;
}
