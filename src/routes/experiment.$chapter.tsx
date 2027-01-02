import { createFileRoute, notFound } from "@tanstack/react-router";
import { loadChapter } from "@/experiment/chapters";
import experimentCss from "@/experiment/experiment.css?url";
import { ExperimentPage } from "@/experiment/ExperimentPage";
import { shareImage } from "@/lib/share-image";

// A chapter from a regional book. Kept out of search engines while it is a trial.
export const Route = createFileRoute("/experiment/$chapter")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const scenario = await loadChapter(params.chapter);
    if (!scenario) throw notFound();
    return scenario;
  },
  head: ({ loaderData: s }) => {
    const title = `${s?.title ?? "Chapter not found"} | VESSOUL Community Atlas`;
    const description = `${s?.sub ?? ""} A made-up place, modelled on a real question.`.trim();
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
      links: [{ rel: "stylesheet", href: experimentCss }],
    };
  },
  component: Page,
});

function Page() {
  const scenario = Route.useLoaderData();
  return <ExperimentPage key={scenario.id} scenario={scenario} />;
}
