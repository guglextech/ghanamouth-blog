import type { Article } from "@/lib/content/types";

export const USSD_CODE = "*714*22#";
export const USSD_TEL = `tel:${encodeURIComponent(USSD_CODE)}`;

export function articleHasUssdEmbed(article: Pick<Article, "tags">) {
  return article.tags.some((tag) => {
    const compact = tag.toLowerCase().replace(/\s/g, "");
    return compact.includes("714*22") || compact.includes("*714*22#");
  });
}

export function ussdEmbedHint(article: Pick<Article, "title" | "tags">) {
  const hay = `${article.title} ${article.tags.join(" ")}`.toLowerCase();
  if (hay.includes("bece")) return "Buy a BECE result checker PIN · SMS Serial & PIN";
  if (hay.includes("nedco") && hay.includes("ecg")) {
    return "ECG and NEDCo prepaid · token by SMS";
  }
  if (hay.includes("nedco")) return "NEDCo prepaid purchase · token by SMS";
  if (hay.includes("power app")) return "Skip the app — buy ECG prepaid on USSD";
  if (hay.includes("ecg")) return "Buy ECG prepaid · token by SMS";
  return "Top up · Airtime · Data · Results";
}

export function UssdEmbed({ hint }: { hint?: string }) {
  return (
    <aside className="ussd-embed" aria-label="Dial *714*22# to pay">
      <div className="ussd-embed-copy">
        <p className="ussd-embed-kicker">Pay on this phone</p>
        <a className="ussd-embed-code" href={USSD_TEL}>
          {USSD_CODE}
        </a>
        <p className="ussd-embed-hint">{hint ?? "MoMo on MTN · Telecel · AT · no data"}</p>
      </div>
      <a className="ussd-embed-cta" href={USSD_TEL}>
        Dial now
      </a>
    </aside>
  );
}
