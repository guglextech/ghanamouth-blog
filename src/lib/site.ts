const LIVE_SITE_URL = "https://www.ghanamouth.blog";

export const SITE_NAME = "GhanaMouth";
export const SITE_TAGLINE = "Clear stories from Ghana";

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured && !/localhost|127\.0\.0\.1/i.test(configured)) return configured;
  return LIVE_SITE_URL;
}
