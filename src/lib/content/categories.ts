import type { Category, CategorySlug, NavItem } from "@/types/blog";

export const categoryCatalog: Omit<Category, "posts">[] = [
  {
    slug: "news",
    name: "News",
    description: "Politics, business, Africa, and world stories that move Ghana.",
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    description: "Music and culture from Accra to the diaspora.",
  },
  {
    slug: "lifestyle",
    name: "Lifestyle",
    description:
      "Everyday Ghana living — relationships, ECG and NEDCo prepaid, USSD shortcodes, BECE checker PINs, and practical how-tos.",
  },
  {
    slug: "sports",
    name: "Sports",
    description: "Black Stars, local leagues, and the international game.",
  },
  {
    slug: "health",
    name: "Health & Wellness",
    description: "Practical health stories for families and communities.",
  },
  {
    slug: "events",
    name: "Events",
    description: "Festivals, openings, and dates worth showing up for.",
  },
];

export const navTree: NavItem[] = [
  {
    slug: "news",
    name: "News",
    description: categoryCatalog[0].description,
    children: [
      { name: "Politics", tag: "politics" },
      { name: "Business", tag: "business" },
      { name: "Africa", tag: "africa" },
      { name: "World", tag: "world" },
    ],
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    description: categoryCatalog[1].description,
    children: [{ name: "Music", tag: "music" }],
  },
  {
    slug: "lifestyle",
    name: "Lifestyle",
    description: categoryCatalog[2].description,
    children: [{ name: "Relationships", tag: "relationships" }],
  },
  {
    slug: "sports",
    name: "Sports",
    description: categoryCatalog[3].description,
    children: [
      { name: "Ghana Sports", tag: "ghana-sports" },
      { name: "International", tag: "international-sports" },
    ],
  },
  {
    slug: "health",
    name: "Health & Wellness",
    description: categoryCatalog[4].description,
  },
  {
    slug: "events",
    name: "Events",
    description: categoryCatalog[5].description,
  },
];

export function isCategory(value: string): value is CategorySlug {
  return categoryCatalog.some((category) => category.slug === value);
}

export function categoryLabel(slug: CategorySlug): string {
  return categoryCatalog.find((category) => category.slug === slug)?.name ?? slug;
}

export function findNavChild(slug: CategorySlug, tag?: string) {
  if (!tag) return undefined;
  return navTree
    .find((item) => item.slug === slug)
    ?.children?.find((child) => child.tag === tag);
}
