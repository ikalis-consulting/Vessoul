import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CircleCheck,
  CircleDot,
  FileText,
  FlaskConical,
  Layers,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PencilLine,
  Plus,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { studio } from "./source";
import type { Decision, Status } from "./types";

export type Show = "all" | "active" | "draft" | "completed" | "reports";
export const SHOWS: readonly Show[] = ["all", "active", "draft", "completed", "reports"];
export const STATUS: Record<Status, string> = {
  draft: "Draft",
  open: "Round open",
  closed: "Results shown",
  decided: "Decided",
};
const VIEWS = [
  ["all", "All decisions", Layers],
  ["active", "Active", CircleDot],
  ["draft", "Drafts", PencilLine],
  ["completed", "Completed", CircleCheck],
  ["reports", "Reports", FileText],
] as const;

export const inShow = (d: Decision, show: Show) =>
  show === "all" ||
  (show === "active" && (d.status === "open" || d.status === "closed")) ||
  (show === "draft" && d.status === "draft") ||
  (show === "completed" && d.status === "decided") ||
  (show === "reports" && (d.status === "closed" || d.status === "decided"));

export const useDecisions = () =>
  useQuery({ queryKey: ["studio", "list"], queryFn: () => studio.list(), retry: false });

/** The frame around every Studio page. `show` and `org` are set only on the workspace itself. */
export function Shell(props: { show?: Show; org?: string; children: ReactNode }) {
  const [slim, setSlim] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const all = useDecisions().data ?? [];
  const org = props.org ?? "";
  const orgs = [...new Set(all.map((d) => d.organization.trim()).filter(Boolean))].sort();
  const mine = org ? all.filter((d) => d.organization.trim() === org) : all;
  return (
    <div className="st" data-slim={slim}>
      <div className="st-side" data-open={open}>
        <div className="st-name">
          <Link to="/studio">Decision Studio</Link>
          <button
            type="button"
            className="st-icon st-slim"
            aria-expanded={!slim}
            aria-label={slim ? "Show the menu’s words" : "Hide the menu’s words"}
            onClick={() => setSlim(!slim)}
          >
            {slim ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="b st-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Menu aria-hidden="true" /> Menu
          </button>
        </div>
        <div className="st-org">
          <label htmlFor="st-org">Organization</label>
          <select
            id="st-org"
            value={org}
            onChange={(e) =>
              void navigate({
                to: "/studio",
                search: { show: props.show ?? "all", org: e.target.value },
              })
            }
          >
            <option value="">All organizations</option>
            {orgs.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <nav className="st-nav" aria-label="Studio">
          <ul>
            {VIEWS.map(([id, words, Icon]) => (
              <li key={id}>
                <Link
                  to="/studio"
                  search={{ show: id, org }}
                  aria-current={props.show === id ? "page" : undefined}
                  activeProps={{}}
                  onClick={() => setOpen(false)}
                >
                  <Icon aria-hidden="true" />
                  <span>{words}</span>
                  <b>{mine.filter((d) => inShow(d, id)).length}</b>
                </Link>
              </li>
            ))}
            <li>
              <Link to="/studio/new" activeProps={{}} onClick={() => setOpen(false)}>
                <Plus aria-hidden="true" />
                <span>Create a decision</span>
              </Link>
            </li>
            <li>
              <a href="/experiment/common-ground" onClick={() => setOpen(false)}>
                <FlaskConical aria-hidden="true" />
                <span>Experiment</span>
              </a>
            </li>
          </ul>
        </nav>
        <nav className="st-nav st-end" aria-label="Community Atlas">
          <a href="/">
            <ArrowLeft aria-hidden="true" />
            <span>Community Atlas</span>
          </a>
        </nav>
      </div>
      <main id="main" className="st-main">
        {props.children}
        <footer>
          <p>
            Working prototype. Decisions you write stay in this browser. Nothing is sent, and nobody
            is invited.
          </p>
        </footer>
      </main>
    </div>
  );
}

export function Failed({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="st-quiet" role="alert">
      <h2>This didn’t load</h2>
      <p>{error.message}</p>
      <button type="button" className="b" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
export const Loading = () => (
  <p className="st-quiet" role="status">
    Loading…
  </p>
);
export function Missing() {
  return (
    <div className="st-quiet">
      <h1>This decision isn’t here</h1>
      <p>
        Decisions you write are kept in the browser where you wrote them. It may be in another
        browser, or it was deleted.
      </p>
      <Link className="b" to="/studio">
        See all decisions
      </Link>
    </div>
  );
}
export const Tag = ({ status }: { status: Status }) => (
  <span className="st-tag" data-s={status}>
    {STATUS[status]}
  </span>
);
/** "Tern Landing Schools" already says where it is, so the place is added only when it is news. */
export const where = (d: Pick<Decision, "organization" | "area">) =>
  [d.organization, d.organization.includes(d.area) ? "" : d.area].filter(Boolean).join(", ");
const DAY = { month: "short", day: "numeric", year: "numeric" } as const;
/** The day something happened, on the reader's own calendar. */
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", DAY);
/** A date someone picked, such as 2027-02-15. It is the same day everywhere. */
export const dayOnly = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...DAY, timeZone: "UTC" });
export const ExampleNote = ({ d }: { d: Decision }) =>
  d.source === "example" ? (
    <p className="st-note">Simulated example. The town, the people and every answer are made up.</p>
  ) : d.status === "draft" ? null : (
    <p className="st-note">
      Test answers only. They come from trying this decision out, not from a community, and they
      disappear when this page reloads.
    </p>
  );
