import { createFileRoute } from "@tanstack/react-router";
import { BuilderPage } from "@/studio/Builder";
import { studioHead } from "@/studio/head";

export const Route = createFileRoute("/studio/new")({
  staticData: { sitemap: false },
  validateSearch: (raw: Record<string, unknown>): { draft?: string } =>
    typeof raw["draft"] === "string" ? { draft: raw["draft"] } : {},
  head: () => studioHead("Create a decision", "Write one question and three alternatives."),
  component: function NewRoute() {
    return <BuilderPage draft={Route.useSearch().draft} />;
  },
});
