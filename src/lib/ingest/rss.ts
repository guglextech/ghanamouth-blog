import { extractImages, htmlToMarkdown, stripHtml } from "@/lib/ingest/html";

export type RssItem = {
  title: string;
  link: string;
  description: string;
  contentHtml: string;
  contentMarkdown: string;
  image?: string;
  images: string[];
  publishedAt: string;
};

function decodeEntities(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCharCode(Number.parseInt(code, 16)),
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function tagValue(block: string, tag: string) {
  const cdata = block.match(
    new RegExp(
      `<${tag}[^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`,
      "i",
    ),
  );
  if (cdata?.[1]) return decodeEntities(cdata[1]);
  const plain = block.match(
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"),
  );
  if (plain?.[1]) return decodeEntities(plain[1]);
  return "";
}

function linkValue(block: string) {
  const atom = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  if (atom?.[1]) return atom[1].trim();
  const rss = tagValue(block, "link");
  if (rss) return rss.trim();
  const guid = tagValue(block, "guid");
  if (/^https?:\/\//i.test(guid)) return guid.trim();
  return "";
}

function mediaImage(block: string) {
  const media =
    block.match(/<media:content[^>]+url=["']([^"']+)["'][^>]*>/i)?.[1] ||
    block.match(/<media:thumbnail[^>]+url=["']([^"']+)["'][^>]*>/i)?.[1] ||
    block.match(
      /<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["'][^>]*>/i,
    )?.[1] ||
    block.match(
      /<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image\/[^"']+["'][^>]*>/i,
    )?.[1];
  return media ? decodeEntities(media) : "";
}

function toIso(value: string) {
  const parsed = Date.parse(value);
  if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
  return new Date().toISOString();
}

export function parseRss(xml: string): RssItem[] {
  const blocks = [
    ...xml.matchAll(/<item[\s\S]*?<\/item>/gi),
    ...xml.matchAll(/<entry[\s\S]*?<\/entry>/gi),
  ].map((match) => match[0]);

  const items: RssItem[] = [];
  for (const block of blocks) {
    const title = stripHtml(tagValue(block, "title"));
    const link = linkValue(block);
    if (!title || !link) continue;

    const contentHtml =
      tagValue(block, "content:encoded") ||
      tagValue(block, "content") ||
      tagValue(block, "description") ||
      tagValue(block, "summary") ||
      "";

    const descriptionHtml =
      tagValue(block, "description") || tagValue(block, "summary") || contentHtml;
    const description = stripHtml(descriptionHtml);
    const images = [
      mediaImage(block),
      ...extractImages(contentHtml),
      ...extractImages(descriptionHtml),
    ].filter((src, index, all) => src && all.indexOf(src) === index);

    items.push({
      title,
      link,
      description,
      contentHtml,
      contentMarkdown: htmlToMarkdown(contentHtml || descriptionHtml),
      image: images[0],
      images,
      publishedAt: toIso(
        tagValue(block, "pubDate") ||
          tagValue(block, "published") ||
          tagValue(block, "updated") ||
          "",
      ),
    });
  }
  return items;
}

export async function fetchRss(feedUrl: string): Promise<RssItem[]> {
  const response = await fetch(feedUrl, {
    headers: {
      Accept:
        "application/rss+xml, application/atom+xml, application/xml, text/xml",
      "User-Agent": "GhanaMouthBot/1.0 (+https://www.ghanamouth.blog)",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Feed failed ${response.status}: ${feedUrl}`);
  }
  const xml = await response.text();
  return parseRss(xml);
}
