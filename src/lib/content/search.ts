import type { Article } from "@/lib/content/types";

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function scoreArticle(article: Article, terms: string[]) {
  const title = normalize(article.title);
  const description = normalize(article.description);
  const tags = normalize(article.tags.join(" "));
  const body = normalize(article.body.slice(0, 1200));
  let score = 0;

  for (const term of terms) {
    if (title.includes(term)) score += 8;
    if (description.includes(term)) score += 4;
    if (tags.includes(term)) score += 3;
    if (body.includes(term)) score += 1;
    if (title.startsWith(term)) score += 2;
  }

  return score;
}

export function searchArticles(articles: Article[], query: string) {
  const terms = normalize(query)
    .split(" ")
    .map((term) => term.trim())
    .filter((term) => term.length > 1);

  if (!terms.length) return articles;

  return articles
    .map((article) => ({ article, score: scoreArticle(article, terms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.article.publishedAt.localeCompare(a.article.publishedAt))
    .map((entry) => entry.article);
}

/** Short extractive summary for the AI summary widget. */
export function buildArticleSummary(article: Article) {
  const plain = article.body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/[*_`~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const sentences = plain
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 40);

  const picks = sentences.slice(0, 3);
  if (picks.length) return picks.join(" ");
  if (article.description) return article.description;
  return plain.slice(0, 220) + (plain.length > 220 ? "…" : "");
}

export function buildKeyPoints(article: Article) {
  const bullets = article.body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean)
    .slice(0, 4);

  if (bullets.length) return bullets;

  const summary = buildArticleSummary(article);
  return summary
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3);
}
