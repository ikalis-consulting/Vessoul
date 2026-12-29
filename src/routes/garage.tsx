import { createFileRoute } from "@tanstack/react-router";
import garageCss from "@/garage/garage.css?url";
import { GaragePage } from "@/garage/GaragePage";
import { shareImage } from "@/lib/share-image";

const title = "Garage prices in Biddeford | VESSOUL Community Atlas";
const description =
  "Rank three plans for Biddeford's garage prices, say which you could live with, and make one page for the council.";

// Kept out of search engines while it is a trial.
export const Route = createFileRoute("/garage")({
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
    links: [{ rel: "stylesheet", href: garageCss }],
  }),
  component: GaragePage,
});
