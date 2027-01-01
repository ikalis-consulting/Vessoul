import { Link } from "@tanstack/react-router";
import { ChevronLeft, Download, FileCode, Printer } from "lucide-react";
import { useRef, useState } from "react";
import { ANSWERS, groupLines } from "@/experiment/measure";
import { percent, share, type Acceptance, type Priority } from "./analytics";
import { useDecision } from "./useDecision";
import { UNAVAILABLE } from "./ranking-adapter";
import { csv, fileName, findings, limitations, nextSteps, summary, type Findings } from "./report";
import reportCss from "./report.css?raw";
import { safeLink } from "./checks";
import { day, Failed, Loading, Missing, Shell, where } from "./Shell";
import { altName, latestRound, titleOf, type Answers, type Decision } from "./types";

export function ReportPage({ id }: { id: string }) {
  const found = useDecision(id);
  const data = found.data;
  const f = data && findings(data.d, data.a);
  return (
    <Shell>
      {found.isPending ? (
        <Loading />
      ) : found.error ? (
        <Failed error={found.error} onRetry={() => void found.refetch()} />
      ) : !data || !f ? (
        <Missing />
      ) : f.ready ? (
        <Report d={data.d} a={data.a} f={f} />
      ) : (
        <div className="st-quiet">
          <h1>There is no report yet</h1>
          <p>
            A report is made from the results, and “{titleOf(data.d)}” has none to show. Close a
            round with at least three answers first.
          </p>
          {data.d.status === "draft" ? (
            <Link className="b p" to="/studio/new" search={{ draft: id }}>
              Go on with the draft
            </Link>
          ) : (
            <Link className="b p" to="/dashboard/$id" params={{ id }}>
              Go to the dashboard
            </Link>
          )}
        </div>
      )}
    </Shell>
  );
}

function download(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const escape = (t: string) =>
  t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function Report({ d, a, f }: { d: Decision; a: Answers; f: Findings }) {
  const page = useRef<HTMLElement>(null);
  const [done, setDone] = useState("");
  const name = (id: string) => altName(d, id);
  const round = latestRound(d);
  const revised = d.alternatives.filter((x) => x.from.length);
  const shared = f.priorities.filter((p) => p.kind === "shared");
  const split = f.priorities.filter((p) => p.kind === "different");
  const steps = nextSteps(d, f);
  const simulated = d.source === "example";
  const others = f.concerns.filter((c) => c.about !== f.focus?.option);
  return (
    <>
      <div className="st-head rp-tools">
        <Link className="lnk" to="/dashboard/$id" params={{ id: d.id }}>
          <ChevronLeft aria-hidden="true" /> Dashboard
        </Link>
        <div className="row">
          <button type="button" className="b p" onClick={() => window.print()}>
            <Printer aria-hidden="true" /> Print or save as PDF
          </button>
          <button
            type="button"
            className="b"
            onClick={() => {
              // The mark at the start tells Excel that the file is UTF-8.
              download(fileName(d, "csv"), "text/csv;charset=utf-8", `\uFEFF${csv(d, f)}`);
              setDone("The spreadsheet file is in your downloads.");
            }}
          >
            <Download aria-hidden="true" /> Spreadsheet (CSV)
          </button>
          <button
            type="button"
            className="b"
            onClick={() => {
              download(
                fileName(d, "html"),
                "text/html;charset=utf-8",
                `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(titleOf(d))}: decision report</title><style>body{margin:0}${reportCss}</style></head><body>${page.current!.outerHTML}</body></html>`,
              );
              setDone("The web page file is in your downloads.");
            }}
          >
            <FileCode aria-hidden="true" /> Web page (HTML)
          </button>
        </div>
      </div>
      <p className="st-sub rp-tools" role="status">
        {done || "To get a PDF, choose “Save as PDF” in the print window."}
      </p>

      <article className="rp" ref={page}>
        <p className="rp-flag">
          {simulated
            ? "Simulated example. The town, the people and every answer are made up."
            : "Test answers only. These do not come from a community."}
        </p>
        <header className="rp-head">
          <p>Decision report</p>
          <h1>{titleOf(d)}</h1>
          <p className="rp-q">{d.question}</p>
          <dl>
            <div>
              <dt>For</dt>
              <dd>{where(d)}</dd>
            </div>
            <div>
              <dt>Final say</dt>
              <dd>{d.owner}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{d.outcome ? `Decided ${day(d.outcome.at)}` : "No decision recorded"}</dd>
            </div>
          </dl>
        </header>

        <Part n={1} title="Summary">
          {d.outcome && <p className="rp-lead">The decision: {name(d.outcome.option)}.</p>}
          <ul>
            {summary(d, f).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Part>

        <Part n={2} title="Context">
          {d.background && <p>{d.background}</p>}
          <p>{d.authority}</p>
          {d.documents.length > 0 && (
            <ul>
              {d.documents.map((x, i) => (
                <li key={i}>
                  {safeLink(x.url) ? <a href={safeLink(x.url)}>{x.title}</a> : x.title}
                </li>
              ))}
            </ul>
          )}
        </Part>

        <Part n={3} title="Who took part, and how">
          <ul>
            {f.part.rounds.map(({ round: r, finished }) => (
              <li key={r.id}>
                Round {r.n}, {day(r.opened)} to {r.closed ? day(r.closed) : "now"}:{" "}
                {d.expected === null ? finished : share(finished, d.expected)} finished.
              </li>
            ))}
            {!!f.part.missing && (
              <li>{f.part.missing} of the people expected did not take part.</li>
            )}
          </ul>
          <p>
            {d.access === "invited"
              ? "Set up for invited people only."
              : "Set up for anyone with the link."}{" "}
            Each person ranked the alternatives on their own, then said whether they could live with
            them. Nobody saw results until the round closed.
          </p>
          {d.groups.length > 0 && (
            <p>
              The organizer wanted to hear from: {d.groups.join(", ")}. People were not asked which
              group they belong to, so this report can’t say who was missed.
            </p>
          )}
        </Part>

        <Part n={4} title="The alternatives">
          <Table
            head={["", "What it does", "Helps", "Costs"]}
            rows={d.alternatives.map((x) => [`${x.letter}. ${x.name}`, x.does, x.helps, x.costs])}
          />
        </Part>

        <Part n={5} title="What people preferred">
          {f.rounds.map(({ round: r, places }) => (
            <div key={r.id} className="rp-keep">
              <h3>Round {r.n}</h3>
              <Table
                head={["", "First", "Second", "Third"]}
                rows={places.map((t) => [name(t.id), ...t.places.map((p) => String(p.length))])}
              />
              {groupLines(places, name).map((l) => (
                <p key={l}>{l}</p>
              ))}
            </div>
          ))}
          <p className="rp-box">
            <b>Group order: unavailable.</b> {UNAVAILABLE}
          </p>
        </Part>

        <Part n={6} title="Common ground">
          {shared.length ? (
            <>
              <p>Important to most people in every group, whatever they chose first:</p>
              <Priorities d={d} rows={shared} />
            </>
          ) : (
            <p>
              {f.priorities.length
                ? "No statement was important to most people in every group."
                : "People were not asked to score statements, so this report can’t show shared priorities."}
            </p>
          )}
        </Part>

        <Part n={7} title="Where people still differ">
          {split.length ? (
            <>
              <p>Important to one group and much less to another:</p>
              <Priorities d={d} rows={split} />
            </>
          ) : (
            <p>
              {f.priorities.length
                ? "No statement split the groups sharply."
                : "There are no scored statements to compare."}
            </p>
          )}
        </Part>

        <Part n={8} title="How the alternatives changed">
          {revised.length ? (
            <ul>
              {revised.map((x) => (
                <li key={x.id}>
                  <b>
                    {x.letter}. {x.name}
                  </b>{" "}
                  came from{" "}
                  {x.from
                    .map((o) => `${d.alternatives.find((y) => y.id === o.id)?.letter} (${o.keeps})`)
                    .join(", ")}
                  .
                  {x.answers.length > 0 &&
                    ` Written to answer: ${x.answers.map((id) => `“${a.concerns.find((c) => c.id === id)?.text ?? ""}”`).join(" ")}`}
                </li>
              ))}
            </ul>
          ) : (
            <p>No alternative was combined or revised.</p>
          )}
        </Part>

        <Part n={9} title="Who could live with it">
          {f.rounds.some((r) => r.live.length) ? (
            f.rounds
              .filter((r) => r.live.length)
              .map(({ round: r, live }) => (
                <div key={r.id} className="rp-keep">
                  <h3>Round {r.n}</h3>
                  {live.map((x) => (
                    <Bar key={x.option} name={name(x.option)} r={x} />
                  ))}
                  <Table
                    head={["", ...ANSWERS.map(([, w]) => w), "No answer"]}
                    rows={live.map((x) => [
                      name(x.option),
                      ...ANSWERS.map(([k]) => String(x.counts[k])),
                      String(x.none),
                    ])}
                  />
                </div>
              ))
          ) : (
            <p>Nobody answered this question.</p>
          )}
          {f.focus?.byFirstSafe && (
            <div className="rp-keep">
              <h3>{f.focus.name}, by first choice in round 1</h3>
              {f.focus.byFirst
                .filter((g) => g.result.of)
                .map((g) => (
                  <Bar key={g.option} name={`First chose ${name(g.option)}`} r={g.result} />
                ))}
            </div>
          )}
        </Part>

        <Part n={10} title="Unresolved concerns">
          {f.focus?.needs.length ? (
            <ul>
              {f.focus.needs.map((n) => (
                <li key={n.concern?.id ?? "none"}>
                  <b>{n.concern ? `“${n.concern.text}”` : "No reason given"}</b>{" "}
                  {n.people === 1 ? "1 person" : `${n.people} people`}
                  {n.cannot ? `, of whom ${n.cannot} cannot accept the plan as it is` : ""}.
                  {n.concern && (
                    <span className="rp-reply">
                      {d.replies[n.concern.id]
                        ? `Reply: ${d.replies[n.concern.id]}`
                        : "No reply yet."}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {f.focus
                ? `Nobody asked for a change to ${f.focus.name} in round ${round?.n}.`
                : "No single alternative had the most yes answers, so concerns are not listed against one."}
            </p>
          )}
          {others.length > 0 && (
            <>
              <h3>About other alternatives</h3>
              <ul>
                {others.map((c) => (
                  <li key={c.id}>
                    <b>“{c.text}”</b> About {name(c.about)}.
                    <span className="rp-reply">
                      {d.replies[c.id] ? `Reply: ${d.replies[c.id]}` : "No reply yet."}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p>A reply records an answer. It does not mean the person is satisfied.</p>
        </Part>

        <Part n={11} title="Who does what next">
          {d.outcome ? (
            <>
              {d.outcome.reasons && <p>{d.outcome.reasons}</p>}
              {d.outcome.tasks.length ? (
                <Table
                  head={["Task", "Who", "By"]}
                  rows={d.outcome.tasks.map((t) => [
                    t.what,
                    t.who || "Not named",
                    t.by ? day(`${t.by}T00:00:00Z`) : "No date",
                  ])}
                />
              ) : (
                <p>Nobody has been named to carry this out yet.</p>
              )}
              {d.outcome.followUp && <p>Follow-up: {day(`${d.outcome.followUp}T00:00:00Z`)}.</p>}
            </>
          ) : (
            <p>No decision has been recorded, so nobody has been named yet.</p>
          )}
          {steps.length > 0 && (
            <>
              <h3>Suggested next steps</h3>
              <ul>
                {steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p>These come from fixed rules applied to the counts, not from AI.</p>
            </>
          )}
        </Part>

        <Part n={12} title="Limits of this report">
          <ul>
            {limitations(d, f).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Part>

        <Part n={13} title="History">
          <Table
            head={["Date", "What happened"]}
            rows={d.history.map((h) => [day(h.at), h.text])}
          />
        </Part>
        <footer>
          Made with VESSOUL Decision Studio, a working prototype. Counts only, with no names.
        </footer>
      </article>
    </>
  );
}

function Part(props: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>
        {props.n}. {props.title}
      </h2>
      {props.children}
    </section>
  );
}
function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div
      className="rp-scroll"
      tabIndex={0}
      role="region"
      aria-label={`Table: ${head.filter(Boolean).join(", ")}`}
    >
      <table>
        <thead>
          <tr>
            {head.map((h, i) =>
              h ? (
                <th key={i} scope="col">
                  {h}
                </th>
              ) : (
                <td key={i} />
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) =>
                j ? (
                  <td key={j}>{c}</td>
                ) : (
                  <th key={j} scope="row">
                    {c}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Bar({ name, r }: { name: string; r: Acceptance }) {
  return (
    <p className="rp-bar">
      <span>{name}</span>
      <b>{share(r.accepted, r.of)}</b>
      <i aria-hidden="true">
        <i style={{ width: `${percent(r.accepted, r.of)}%` }} />
      </i>
    </p>
  );
}
const Priorities = ({ d, rows }: { d: Decision; rows: Priority[] }) => (
  <Table
    head={["", ...rows[0]!.groups.map((g) => `First chose ${altName(d, g.option)}`)]}
    rows={rows.map((p) => [p.statement.text, ...p.groups.map((g) => share(g.important, g.rated))])}
  />
);
