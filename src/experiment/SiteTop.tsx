import { useState } from "react";
import { PageLinks, PAGES } from "@/components/SiteNavigation";

export { PAGES };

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
            <PageLinks current={HERE} />
          </nav>
        </div>
      </div>
    </header>
  );
}
