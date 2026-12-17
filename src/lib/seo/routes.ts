/** Stable public routes that should always appear in the sitemap. */
export const STATIC_PUBLIC_ROUTES = [
  {
    path: "/",
    changeFrequency: "hourly" as const,
    priority: 1,
  },
] as const;

/** High-intent guide posts boosted for search + AI discovery. */
export const PRIORITY_GUIDE_SLUGS = [
  "how-to-buy-nedco-prepaid-electricity-credit-phone-ghana",
  "how-to-buy-ecg-prepaid-credit-ghana-without-vendor",
  "how-to-buy-bece-result-checker-pin-ghana",
  "ecg-power-app-vs-ussd-buy-ecg-prepaid-credit",
  "electricity-bill-payment-ghana-ecg-nedco-prepaid-ussd",
  "5-fastest-ussd-codes-buy-ecg-prepaid-credit-ghana-2026",
  "how-to-buy-ecg-prepaid-online-ghana-2026",
  "ecg-prepaid-code-ghana-714-22-ewale",
  "ecg-top-up-ussd-instant-token-ghana",
  "buy-ecg-prepaid-mtn-telecel-at-ewale",
  "ecg-prepaid-meter-token-guide-ewale",
  "short-code-for-bece-checker-714-22-ewale",
  "bece-checker-code-2026-ewale",
  "how-to-buy-bece-result-checker-with-momo",
  "how-to-buy-bece-checker-online-ghana-2026",
  "buy-bece-result-checker-online-ewale",
  "bece-results-checker-pins-serial-guide",
  "bece-and-wassce-checker-waec-ewale",
  "cssps-bece-placement-checker-2026",
  "2026-bece-checker-results-how-to-check",
] as const;

const GUIDE_SIGNAL =
  /\b(ecg|nedco|ewale|prepaid|ussd|waec|bece|wassce|checker|top[\s-]?up|shortcode|meter|power app)\b/i;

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

export function isPriorityGuide(slug: string, title = "", tags: string[] = []) {
  if ((PRIORITY_GUIDE_SLUGS as readonly string[]).includes(slug)) return true;
  return GUIDE_SIGNAL.test(`${slug} ${title} ${tags.join(" ")}`);
}

export function articleSitemapPriority(input: {
  slug: string;
  title: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
}): number {
  if (isPriorityGuide(input.slug, input.title, input.tags)) return 0.98;

  const stamp = new Date(input.updatedAt || input.publishedAt).getTime();
  const ageDays = Number.isFinite(stamp)
    ? (Date.now() - stamp) / (1000 * 60 * 60 * 24)
    : 30;

  if (ageDays <= 1) return 0.92;
  if (ageDays <= 7) return 0.85;
  if (ageDays <= 30) return 0.75;
  return 0.65;
}

export function articleChangeFrequency(input: {
  slug: string;
  title: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
}): "hourly" | "daily" | "weekly" | "monthly" {
  if (isPriorityGuide(input.slug, input.title, input.tags)) return "daily";

  const stamp = new Date(input.updatedAt || input.publishedAt).getTime();
  const ageDays = Number.isFinite(stamp)
    ? (Date.now() - stamp) / (1000 * 60 * 60 * 24)
    : 30;

  if (ageDays <= 2) return "hourly";
  if (ageDays <= 14) return "daily";
  if (ageDays <= 60) return "weekly";
  return "monthly";
}
