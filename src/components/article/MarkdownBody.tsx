import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CoverImage } from "@/components/media/CoverImage";

export function MarkdownBody({ source }: { source: string }) {
  return (
    <div className="article-md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => {
            if (!src || typeof src !== "string") return null;
            return (
              <span className="article-md-figure">
                <CoverImage src={src} alt={alt || ""} />
              </span>
            );
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
