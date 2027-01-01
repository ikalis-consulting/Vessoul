import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/studio/Dashboard";
import { studioHead } from "@/studio/head";

export const Route = createFileRoute("/dashboard/$id")({
  staticData: { sitemap: false },
  head: () => studioHead("Dashboard", "What people said, in counts."),
  component: function DashboardRoute() {
    const { id } = Route.useParams();
    return <DashboardPage key={id} id={id} />;
  },
});
