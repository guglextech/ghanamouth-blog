import type { CategorySlug } from "@/types/blog";
import type { NewsSource } from "@/lib/ingest/sources";

const RULES: Array<{ category: CategorySlug; tag: string; pattern: RegExp }> = [
  {
    category: "sports",
    tag: "ghana-sports",
    pattern: /\b(black stars|premier league|football|soccer|afcon|basketball|athletics|boxing|tennis|cricket)\b/i,
  },
  {
    category: "entertainment",
    tag: "music",
    pattern: /\b(music|song|album|actress|actor|movie|film|celebrity|entertainment|concert|afrobeats|highlife)\b/i,
  },
  {
    category: "health",
    tag: "wellness",
    pattern: /\b(health|hospital|doctor|disease|malaria|vaccine|wellness|mental health|clinic)\b/i,
  },
  {
    category: "lifestyle",
    tag: "relationships",
    pattern: /\b(relationship|wedding|lifestyle|fashion|food|travel|dating)\b/i,
  },
  {
    category: "events",
    tag: "festival",
    pattern: /\b(festival|homowo|event|summit|conference|launch|concert date)\b/i,
  },
  {
    category: "news",
    tag: "business",
    pattern: /\b(business|economy|bank|cedi|market|trade|fintech|investment|inflation)\b/i,
  },
  {
    category: "news",
    tag: "politics",
    pattern: /\b(parliament|minister|election|government|president|npp|ndc|politics|mp\b)\b/i,
  },
  {
    category: "news",
    tag: "africa",
    pattern: /\b(nigeria|kenya|africa|ecowas|au summit|african union)\b/i,
  },
  {
    category: "news",
    tag: "world",
    pattern: /\b(world|global|us |uk |europe|china|united nations)\b/i,
  },
];

export function categorizeItem(
  source: NewsSource,
  title: string,
  description: string,
) {
  const haystack = `${title} ${description}`;
  for (const rule of RULES) {
    if (rule.pattern.test(haystack)) {
      return { category: rule.category, tag: rule.tag };
    }
  }
  return {
    category: source.defaultCategory,
    tag: source.defaultTag,
  };
}
