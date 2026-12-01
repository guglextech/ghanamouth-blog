export type CategorySlug =
  | "news"
  | "entertainment"
  | "lifestyle"
  | "sports"
  | "health"
  | "events";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  posts: number;
};

export type NavChild = {
  name: string;
  tag: string;
};

export type NavItem = {
  slug: CategorySlug;
  name: string;
  description: string;
  children?: NavChild[];
};
