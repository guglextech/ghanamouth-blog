"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type IngestResponse = {
  ok: boolean;
  error?: string;
  publishedCount?: number;
  created?: number;
  replaced?: number;
  errors?: string[];
};

export function FetchNewsButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function fetchNews() {
    if (busy) return;
    setBusy(true);
    setMessage(null);

    try {
      const response = await fetch("/api/ingest/news", { method: "POST" });
      const data = (await response.json()) as IngestResponse;

      if (!response.ok || !data.ok) {
        setMessage(data.error || "Fetch failed");
        return;
      }

      const created = data.created ?? 0;
      const replaced = data.replaced ?? 0;
      setMessage(
        created || replaced
          ? `${created} new · ${replaced} updated`
          : "No new stories",
      );
      router.refresh();
    } catch {
      setMessage("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="studio-fetch">
      <button
        type="button"
        className="studio-text"
        onClick={fetchNews}
        disabled={busy}
      >
        {busy ? (
          <>
            <span className="studio-label-full">Fetching…</span>
            <span className="studio-label-short">…</span>
          </>
        ) : (
          <>
            <span className="studio-label-full">Fetch news</span>
            <span className="studio-label-short">Fetch</span>
          </>
        )}
      </button>
      {message ? <span className="studio-fetch-status">{message}</span> : null}
    </div>
  );
}
