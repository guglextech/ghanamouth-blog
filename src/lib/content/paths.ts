export function articlePath(slug: string) {
  return `/post/${slug}`;
}

/** @deprecated use articlePath */
export function guidePath(slug: string) {
  return articlePath(slug);
}
