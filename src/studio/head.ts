import { shareImage } from "@/lib/share-image";
import reportCss from "./report.css?url";
import studioCss from "./studio.css?url";

/** Results and group work stay out of search engines (PAGE-01). */
export const studioHead = (name: string, description: string) => {
  const title = `${name} | VESSOUL Community Atlas`;
  return {
    meta: [
      { name: "robots", content: "noindex" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...shareImage,
    ],
    links: [
      { rel: "stylesheet", href: studioCss },
      { rel: "stylesheet", href: reportCss },
    ],
  };
};
