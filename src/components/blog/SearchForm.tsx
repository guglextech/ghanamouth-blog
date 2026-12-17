"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Camera01Icon,
  Mic01Icon,
  MultiplicationSignIcon,
  Search02Icon,
} from "@hugeicons/core-free-icons";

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

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  function pushQuery(nextRaw: string) {
    const params = new URLSearchParams();
    const next = nextRaw.trim();
    if (next) params.set("q", next);
    if (category) params.set("category", category);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${actionPath}?${qs}` : actionPath);
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushQuery(query);
  }

  function clearQuery() {
    setQuery("");
    pushQuery("");
  }

  return (
    <form className="blog-search" onSubmit={onSubmit} role="search">
      <input
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search articles"
        aria-label="Search articles"
        autoComplete="off"
      />

      <div className="blog-search-tools">
        {query ? (
          <button
            type="button"
            className="blog-search-tool"
            onClick={clearQuery}
            aria-label="Clear search"
          >
            <HugeiconsIcon
              icon={MultiplicationSignIcon}
              size={18}
              strokeWidth={1.8}
            />
          </button>
        ) : null}

        {query ? <span className="blog-search-divider" aria-hidden /> : null}

        <span className="blog-search-tool" aria-hidden title="Voice">
          <HugeiconsIcon icon={Mic01Icon} size={20} strokeWidth={1.7} />
        </span>
        <span className="blog-search-tool" aria-hidden title="Lens">
          <HugeiconsIcon icon={Camera01Icon} size={20} strokeWidth={1.7} />
        </span>
        <button
          type="submit"
          className="blog-search-tool blog-search-submit"
          aria-label="Search"
          disabled={pending}
        >
          <HugeiconsIcon icon={Search02Icon} size={20} strokeWidth={1.7} />
        </button>
      </div>
    </form>
  );
}
