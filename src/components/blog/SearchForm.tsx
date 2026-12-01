"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  initialQuery?: string;
  actionPath?: string;
  category?: string;
};

export function SearchForm({
  initialQuery = "",
  actionPath = "/",
  category,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    const next = query.trim();
    if (next) params.set("q", next);
    if (category) params.set("category", category);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${actionPath}?${qs}` : actionPath);
    });
  }

  return (
    <form className="blog-search" onSubmit={onSubmit} role="search">
      <span className="blog-search-icon" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M20 20l-3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search articles"
        aria-label="Search articles"
        autoComplete="off"
      />
      {pending ? <span className="blog-search-status">Searching…</span> : null}
    </form>
  );
}
