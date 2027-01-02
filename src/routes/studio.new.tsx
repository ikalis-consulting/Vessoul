import { createFileRoute } from "@tanstack/react-router";
import { BuilderPage } from "@/studio/Builder";
import { studioHead } from "@/studio/head";

export const Route = createFileRoute("/studio/new")({
  staticData: { sitemap: false },
  validateSearch: (raw: Record<string, unknown>): { draft?: string; start?: string } => ({
    ...(typeof raw["draft"] === "string" ? { draft: raw["draft"] } : {}),
    ...(typeof raw["start"] === "string" ? { start: raw["start"] } : {}),
  }),
  head: () => studioHead("Create a decision", "Write one question and three alternatives."),
  component: function NewRoute() {
    const { draft, start } = Route.useSearch();
    return <BuilderPage draft={draft} start={start} />;
  },
});
