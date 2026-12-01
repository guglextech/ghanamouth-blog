/** Stable public routes that should always appear in the sitemap. */
export const STATIC_PUBLIC_ROUTES = [
  {
    path: "/",
    changeFrequency: "hourly" as const,
    priority: 1,
  },
  {
    path: "/explore",
    changeFrequency: "hourly" as const,
    priority: 0.9,
  },
  {
    path: "/waec-results-checker-ghana",
    changeFrequency: "weekly" as const,
    priority: 0.7,
  },
  {
    path: "/buy-bece-results-checker-online",
    changeFrequency: "weekly" as const,
    priority: 0.65,
  },
  {
    path: "/buy-bece-placement-checker-online",
    changeFrequency: "weekly" as const,
    priority: 0.65,
  },
  {
    path: "/buy-wassce-results-checker-online",
    changeFrequency: "weekly" as const,
    priority: 0.65,
  },
  {
    path: "/ecg/x",
    changeFrequency: "hourly" as const,
    priority: 0.6,
  },
] as const;

export function absoluteUrl(base: string, path: string): string {
  if (!path) return base;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

/** Escape URL text for sitemap XML (bare `&` breaks EntityRef parsing). */
export function sitemapXmlUrl(url: string): string {
  return url
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
