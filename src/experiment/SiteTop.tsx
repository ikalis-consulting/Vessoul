import { useState } from "react";

/** The same pages, in the same order, as the menu in src/atlas/shell.html. A test keeps the two alike. */
export const PAGES = [
  ["/", "Bookshelf"],
  ["/map", "Map"],
  ["/rank", "Rank"],
  ["/decision-room", "Decision room"],
  ["/results", "Results"],
  ["/experiment/common-ground", "Experiment"],
  ["/studio", "Studio"],
] as const;
const HERE = "/experiment/common-ground";

// Plain links, so the browser asks before a click throws away unsaved answers.
export function SiteTop() {
  const [open, setOpen] = useState(false);
  return (
    <header
      className={open ? "top mo" : "top"}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        document.getElementById("menub")?.focus();
      }}
    >
      <div className="in">
        <a className="brand" href="/">
          <span className="bm" aria-hidden="true" />
          <span className="bw" aria-hidden="true" />
          <span className="sronly">Vessoul</span>
        </a>
        <button
          className="b menub"
          id="menub"
          type="button"
          aria-expanded={open}
          aria-controls="topmenu"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <div className="topmenu" id="topmenu">
          <nav aria-label="Pages">
            {PAGES.map(([href, name]) => (
              <a key={href} href={href} aria-current={href === HERE ? "page" : undefined}>
                {name}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
