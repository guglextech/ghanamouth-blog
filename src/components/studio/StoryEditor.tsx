"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Bold,
  CalendarDays,
  Clapperboard,
  HeartPulse,
  Heading2,
  Italic,
  Link2,
  List,
  Newspaper,
  Quote,
  Sparkles,
  Trophy,
  Tag,
  UserRound,
} from "lucide-react";
import { categoryCatalog } from "@/lib/content/categories";
import type { Article } from "@/lib/content/types";
import type { CategorySlug } from "@/types/blog";
import { saveArticleAction, deleteArticleAction } from "@/app/studio/actions";

function insertMarkdown(
  textarea: HTMLTextAreaElement,
  before: string,
  after = "",
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.slice(start, end) || "text";
  const next =
    textarea.value.slice(0, start) + before + selected + after + textarea.value.slice(end);
  const cursor = start + before.length + selected.length + after.length;
  return { next, cursor };
}

const categoryIcons: Record<CategorySlug, LucideIcon> = {
  news: Newspaper,
  entertainment: Clapperboard,
  lifestyle: Sparkles,
  sports: Trophy,
  health: HeartPulse,
  events: CalendarDays,
};

function grow(element: HTMLTextAreaElement) {
  element.style.height = "auto";
  element.style.height = `${element.scrollHeight}px`;
}

export function StoryEditor({
  article,
  saved,
}: {
  article?: Article;
  saved?: boolean;
}) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState(article?.body ?? "");
  const [category, setCategory] = useState<CategorySlug>(
    article?.category ?? "news",
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (titleRef.current) grow(titleRef.current);
  }, [article?.title]);

  function onTitle(event: React.FormEvent<HTMLTextAreaElement>) {
    grow(event.currentTarget);
  }

  function apply(before: string, after = "") {
    const el = bodyRef.current;
    if (!el) return;
    const { next, cursor } = insertMarkdown(el, before, after);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }

  return (
    <>
    <form action={saveArticleAction} className="studio">
      <header className="studio-bar">
        <div className="studio-bar-label">
          <p className="studio-kicker">{article ? "Editing" : "New story"}</p>
          {mounted && saved ? (
            <span className="studio-saved">Saved</span>
          ) : null}
        </div>
        <div className="studio-bar-actions">
          <label className="studio-toggle">
            <input type="checkbox" name="draft" defaultChecked={article?.draft} />
            <span className="studio-toggle-track" aria-hidden />
            <span>Draft</span>
          </label>
          {article ? (
            <button
              type="submit"
              form="delete-story"
              className="studio-text studio-danger"
            >
              Delete
            </button>
          ) : null}
          <button type="submit" className="studio-publish">
            {article ? "Update" : "Publish"}
          </button>
        </div>
      </header>

      <div className="studio-sheet">
        <input type="hidden" name="currentSlug" value={article?.slug ?? ""} />
        <input type="hidden" name="body" value={body} />
        <input type="hidden" name="category" value={category} />

        <textarea
          ref={titleRef}
          name="title"
          required
          rows={1}
          defaultValue={article?.title}
          placeholder="Title"
          className="studio-title"
          aria-label="Title"
          onInput={onTitle}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
        <textarea
          name="description"
          required
          defaultValue={article?.description}
          placeholder="Subtitle — one sentence for search and social previews"
          className="studio-dek"
          rows={2}
          aria-label="Description"
        />

        <div className="studio-panel">
          <div className="studio-meta">
            <label className="studio-field">
              <UserRound size={16} strokeWidth={1.75} aria-hidden />
              <input
                name="author"
                defaultValue={article?.author ?? "GhanaMouth Desk"}
                placeholder="Author"
                aria-label="Author"
              />
            </label>
            <label className="studio-field">
              <Tag size={16} strokeWidth={1.75} aria-hidden />
              <input
                name="tags"
                defaultValue={article?.tags.join(", ") ?? ""}
                placeholder="Tags (politics, music, …)"
                aria-label="Tags"
              />
            </label>
            <label className="studio-field">
              <Link2 size={16} strokeWidth={1.75} aria-hidden />
              <input
                name="slug"
                defaultValue={article?.slug ?? ""}
                placeholder="Slug"
                aria-label="Slug"
              />
            </label>
            <label className="studio-field">
              <Link2 size={16} strokeWidth={1.75} aria-hidden />
              <input
                name="cover"
                defaultValue={article?.cover ?? ""}
                placeholder="Cover image URL"
                aria-label="Cover image URL"
              />
            </label>
          </div>

          <div className="studio-cats" role="group" aria-label="Category">
            {categoryCatalog.map((item) => {
              const Icon = categoryIcons[item.slug];
              return (
              <button
                key={item.slug}
                type="button"
                data-on={category === item.slug ? "true" : "false"}
                aria-pressed={category === item.slug}
                onClick={() => setCategory(item.slug)}
              >
                <span className="studio-cat-icon">
                  <Icon size={16} strokeWidth={1.75} />
                </span>
                <span>{item.name}</span>
              </button>
            );
            })}
          </div>
        </div>

        <div className="studio-tools" aria-label="Formatting">
          <button type="button" aria-label="Bold" onClick={() => apply("**", "**")}>
            <Bold size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="Italic" onClick={() => apply("*", "*")}>
            <Italic size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="Heading" onClick={() => apply("\n## ", "\n")}>
            <Heading2 size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="Quote" onClick={() => apply("\n> ", "\n")}>
            <Quote size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="List" onClick={() => apply("\n- ", "\n")}>
            <List size={16} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label="Link" onClick={() => apply("[", "](https://)")}>
            <Link2 size={16} strokeWidth={1.75} />
          </button>
        </div>

        <textarea
          ref={bodyRef}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Tell the story…"
          className="studio-body"
          aria-label="Story markdown"
        />
      </div>
    </form>
    {article ? (
      <form id="delete-story" action={deleteArticleAction}>
        <input type="hidden" name="slug" value={article.slug} />
      </form>
    ) : null}
    </>
  );
}
