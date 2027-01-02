import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/studio/Dashboard";
import experimentCss from "@/experiment/experiment.css?url";
import { studioHead } from "@/studio/head";

export const Route = createFileRoute("/dashboard/$id")({
  staticData: { sitemap: false },
  head: () => {
    const { meta, links } = studioHead("Dashboard", "What people said, in counts.");
    // The decision map uses the experiment's drawing and its styles.
    return { meta, links: [{ rel: "stylesheet", href: experimentCss }, ...links] };
  },
  component: function DashboardRoute() {
    const { id } = Route.useParams();
    return <DashboardPage key={id} id={id} />;
  },
});
