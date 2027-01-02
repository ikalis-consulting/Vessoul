import { createFileRoute } from "@tanstack/react-router";
import { shareImage } from "@/lib/share-image";
import { LivingAtlas } from "@/living-atlas/LivingAtlas";
import livingAtlasCss from "@/living-atlas/living-atlas.css?url";

const title = "The Living Atlas | VESSOUL Community Atlas";
const description =
  "A made-up story about an old pier. Rank three plans, unwrap four strangers’ stories, and build a fourth plan that more people can live with.";

// Kept out of search engines while it is a trial.
export const Route = createFileRoute("/living-atlas")({
  staticData: { sitemap: false },
  head: () => ({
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
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
      { rel: "stylesheet", href: livingAtlasCss },
    ],
  }),
  component: LivingAtlas,
});
