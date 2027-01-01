import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import localCss from "../local/local-questions.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { AccountBar } from "@/atlas/AccountBar";

function NotFoundHeader() {
  const [open, setOpen] = useState(false);
  const pages = [
    ["/", "Bookshelf"],
    ["/map", "Map"],
    ["/rank", "Rank"],
    ["/decision-room", "Decision room"],
    ["/results", "Results"],
  ] as const;
  return (
    <header
      className={`top${open ? " mo" : ""}`}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        document.getElementById("nf-menub")?.focus();
      }}
    >
      <div className="in">
        <Link className="brand" to="/"><span className="bm" aria-hidden="true" /><span className="bw" aria-hidden="true" /><span className="sronly">Vessoul</span></Link>
        <button
          type="button"
          className="b menub"
          id="nf-menub"
          aria-expanded={open}
          aria-controls="nf-menu"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <div className="topmenu" id="nf-menu">
          <nav aria-label="Pages">
            {pages.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </nav>
          <div id="acct"></div>
        </div>
      </div>
    </header>
  );
}

function NotFoundComponent() {
  return (
    <>
      <NotFoundHeader />
      <AccountBar />
      <main className="open">
        <div className="in">
          <section className="box nf-box" aria-labelledby="nf-title">
            <p className="eyebrow">404</p>
            <h1 id="nf-title">Page not found</h1>
            <p className="nf-copy">The page you’re looking for doesn’t exist or has been moved.</p>
            <div className="row">
              <Link to="/" className="b p nf-home">Go home</Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="b p inline-flex items-center no-underline"
          >
            Try again
          </button>
          <a
            href="/"
            className="b inline-flex items-center no-underline"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "VESSOUL Community Atlas" },
      { name: "description", content: "Explore community decisions, rank options together, and find a way forward." },
      { name: "author", content: "VESSOUL Community Atlas" },
      { name: "theme-color", content: "#0c0c1d" },
      { name: "apple-mobile-web-app-title", content: "VESSOUL" },
      { property: "og:title", content: "VESSOUL Community Atlas" },
      { property: "og:description", content: "Explore community decisions, rank options together, and find a way forward." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600&family=Outfit:wght@400;500;600;700&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: localCss },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "64x64", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  // The one place that reacts to signing in or out; the atlas listens for "atlas-auth".
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      window.dispatchEvent(new Event("atlas-auth"));
      void router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
