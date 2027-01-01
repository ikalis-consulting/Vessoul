import { createFileRoute } from "@tanstack/react-router";
import { studioHead } from "@/studio/head";
import { ReportPage } from "@/studio/Report";

export const Route = createFileRoute("/report/$id")({
  staticData: { sitemap: false },
  head: () => studioHead("Decision report", "A record of one decision."),
  component: function ReportRoute() {
    const { id } = Route.useParams();
    return <ReportPage key={id} id={id} />;
  },
});
