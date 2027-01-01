import { createFileRoute } from "@tanstack/react-router";
import experimentCss from "@/experiment/experiment.css?url";
import { ExperimentPage } from "@/experiment/ExperimentPage";
import { TERN_LANDING } from "@/experiment/story";
import { shareImage } from "@/lib/share-image";

const title = "The option nobody chose | VESSOUL Community Atlas";
const description =
  "A made-up waterfront, three plans and four neighbors. Rank, listen, build a new plan, and see what you could live with.";

// Kept out of search engines while it is a trial.
export const Route = createFileRoute("/experiment/common-ground")({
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
    links: [{ rel: "stylesheet", href: experimentCss }],
  }),
  component: () => <ExperimentPage scenario={TERN_LANDING} />,
});
