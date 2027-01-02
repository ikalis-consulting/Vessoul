import { createFileRoute, redirect } from "@tanstack/react-router";

// There is one experiment so far, so the short address opens it.
export const Route = createFileRoute("/experiment/")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/experiment/common-ground" });
  },
});
