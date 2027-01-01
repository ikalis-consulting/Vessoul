import { createFileRoute } from "@tanstack/react-router";
import { SHOWS, type Show } from "@/studio/Shell";
import { studioHead } from "@/studio/head";
import { Workspace } from "@/studio/Workspace";

type Search = { show: Show; org: string };
export const Route = createFileRoute("/studio/")({
  staticData: { sitemap: false },
  validateSearch: (raw: Record<string, unknown>): Partial<Search> => ({
    ...(SHOWS.includes(raw["show"] as Show) ? { show: raw["show"] as Show } : {}),
    ...(typeof raw["org"] === "string" && raw["org"] ? { org: raw["org"] } : {}),
  }),
  head: () =>
    studioHead("Decision Studio", "Set up a decision, hear from people, and keep a record."),
  component: function StudioRoute() {
    const { show = "all", org = "" } = Route.useSearch();
    return <Workspace show={show} org={org} />;
  },
});
