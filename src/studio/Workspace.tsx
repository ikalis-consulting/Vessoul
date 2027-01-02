import { useQueries, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { participation, percent } from "./analytics";
import { day, Failed, inShow, Loading, Shell, Tag, useDecisions, where, type Show } from "./Shell";
import { copyOf, newId, studio } from "./source";
import { titleOf, type Decision } from "./types";

const GROUPS = [
  ["active", "Active", "Nothing is running. Open a draft to start a round."],
  ["draft", "Drafts", "No drafts yet. Create a decision, or copy an example."],
  ["completed", "Completed", "No decision has been recorded yet."],
] as const;

export function Workspace({ show, org }: { show: Show; org: string }) {
  const [find, setFind] = useState("");
  const list = useDecisions();
  const words = find.trim().toLowerCase();
  const shown = (list.data ?? []).filter(
    (d) =>
      (!org || d.organization.trim() === org) &&
      inShow(d, show) &&
      `${d.title} ${d.question} ${d.organization} ${d.area}`.toLowerCase().includes(words),
  );
  const titles: Record<Show, string> = {
    all: "Set up a decision for your group",
    active: "Active decisions",
    draft: "Drafts",
    completed: "Completed decisions",
    reports: "Decision reports",
  };
  return (
    <Shell show={show} org={org}>
      <header className="st-head">
        <div>
          <h1>{titles[show]}</h1>
          <p className="st-sub">
            Ask one question, hear people out separately, and keep a record you can explain.
          </p>
        </div>
        <Link className="b p" to="/studio/new">
          <Plus aria-hidden="true" /> Create a decision
        </Link>
      </header>
      {list.isPending ? (
        <Loading />
      ) : list.error ? (
        <Failed error={list.error} onRetry={() => void list.refetch()} />
      ) : (
        <div className="st-home">
          <div>
            <div className="st-find">
              <label htmlFor="st-find">Find a decision</label>
              <input
                id="st-find"
                type="search"
                value={find}
                placeholder="Title, question, organization or place"
                onChange={(e) => setFind(e.target.value)}
              />
              <p className="st-sub" role="status">
                {shown.length === 1 ? "1 decision" : `${shown.length} decisions`}
                {words && ` for “${find.trim()}”`}
              </p>
            </div>
            {show === "reports" ? (
              <section className="st-group" aria-label="Reports">
                {shown.length ? (
                  <ul>
                    {shown.map((d) => (
                      <Row key={d.id} d={d} report />
                    ))}
                  </ul>
                ) : (
                  <p className="st-quiet">
                    {words
                      ? "No report matches that search."
                      : "A report is ready once a round has closed."}
                  </p>
                )}
              </section>
            ) : (
              GROUPS.filter(([id]) => show === "all" || show === id).map(([id, name, empty]) => {
                const rows = shown.filter((d) => inShow(d, id));
                return (
                  <section className="st-group" key={id} aria-labelledby={`g-${id}`}>
                    <h2 id={`g-${id}`}>
                      {name} <span>{rows.length}</span>
                    </h2>
                    {rows.length ? (
                      <ul>
                        {rows.map((d) => (
                          <Row key={d.id} d={d} />
                        ))}
                      </ul>
                    ) : (
                      <p className="st-sub" style={{ paddingBlock: 16 }}>
                        {words ? "Nothing here matches that search." : empty}
                      </p>
                    )}
                  </section>
                );
              })
            )}
          </div>
          <Aside all={shown} />
        </div>
      )}
    </Shell>
  );
}

function Row({ d, report }: { d: Decision; report?: boolean }) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const [ask, setAsk] = useState(false);
  const [problem, setProblem] = useState("");
  const act = async (work: () => Promise<unknown>) => {
    try {
      await work();
      await client.invalidateQueries({ queryKey: ["studio"] });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That didn’t work. Try again.");
    }
  };
  const copy = () =>
    act(async () => {
      const next = await studio.save(copyOf(d, newId(), new Date().toISOString()));
      await navigate({ to: "/studio/new", search: { draft: next.id } });
    });
  const title = titleOf(d);
  return (
    <li className="st-row">
      <h3>
        {d.status === "draft" ? (
          <Link to="/studio/new" search={{ draft: d.id }}>
            {title}
          </Link>
        ) : report ? (
          <Link to="/report/$id" params={{ id: d.id }}>
            {title}
          </Link>
        ) : (
          <Link to="/dashboard/$id" params={{ id: d.id }}>
            {title}
          </Link>
        )}
      </h3>
      <Tag status={d.status} />
      <p style={{ gridColumn: "1 / -1" }}>
        {d.question || "No question yet."}
        <br />
        {where(d) || "No organization yet"}.{" "}
        {d.source === "example" ? "Simulated example." : `Changed ${day(d.updated)}.`}
      </p>
      <div className="row">
        {(d.status === "closed" || d.status === "decided") &&
          (report ? (
            <Link className="lnk" to="/dashboard/$id" params={{ id: d.id }}>
              Dashboard<span className="sronly"> for {title}</span>
            </Link>
          ) : (
            <Link className="lnk" to="/report/$id" params={{ id: d.id }}>
              Report<span className="sronly"> for {title}</span>
            </Link>
          ))}
        <button type="button" className="lnk" onClick={() => void copy()}>
          Copy as a draft<span className="sronly">: {title}</span>
        </button>
        {d.source === "yours" && !ask && (
          <button type="button" className="lnk" onClick={() => setAsk(true)}>
            Delete<span className="sronly"> {title}</span>
          </button>
        )}
        {ask && (
          <span role="alert" className="row">
            Delete this for good?
            <button type="button" className="b" onClick={() => void act(() => studio.remove(d.id))}>
              Delete it
            </button>
            <button type="button" className="b" onClick={() => setAsk(false)}>
              Keep it
            </button>
          </span>
        )}
      </div>
      {problem && (
        <p className="st-err" role="alert">
          {problem}
        </p>
      )}
    </li>
  );
}

/** How many people have finished, and what happened last. Never who is ahead (DR-03). */
function Aside({ all }: { all: Decision[] }) {
  const running = all.filter((d) => d.status !== "draft");
  const answers = useQueries({
    queries: running.map((d) => ({
      queryKey: ["studio", "answers", d.id],
      queryFn: () => studio.answers(d.id),
    })),
  });
  const events = all
    .flatMap((d) => d.history.map((h) => ({ ...h, d })))
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, 6);
  return (
    <div className="st-aside">
      <section aria-labelledby="h-part">
        <h2 id="h-part">Participation</h2>
        {running.length ? (
          <ul>
            {running.map((d, i) => {
              const a = answers[i]?.data;
              const p = a && participation(d, a);
              return (
                <li key={d.id}>
                  <b>{titleOf(d)}</b>
                  {!p
                    ? "Loading…"
                    : p.expected === null
                      ? `${p.took} took part`
                      : `${p.took} of ${p.expected} took part`}
                  {p?.expected ? (
                    <span className="st-bar" aria-hidden="true">
                      <i style={{ width: `${Math.min(100, percent(p.took, p.expected))}%` }} />
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="st-sub">Shown once a round opens.</p>
        )}
      </section>
      <section aria-labelledby="h-act">
        <h2 id="h-act">Recent activity</h2>
        {events.length ? (
          <ul>
            {events.map((e) => (
              <li key={`${e.d.id}${e.at}${e.text}`}>
                <time dateTime={e.at}>{day(e.at)}</time>
                <b>{e.text}</b>
                {titleOf(e.d)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="st-sub">Nothing has happened yet.</p>
        )}
      </section>
    </div>
  );
}
