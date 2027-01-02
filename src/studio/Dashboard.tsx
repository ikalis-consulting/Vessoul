import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { groupLines } from "@/experiment/measure";
import {
  byDay,
  CUTOFFS,
  MIN_TO_SHOW,
  percent,
  share,
  shownBefore,
  type Priority,
} from "./analytics";
import { DayBars, PLACES, placeLines, SAID, saidLines, SplitBars } from "./charts";
import { DecisionMap } from "./DecisionMap";
import { MorphStudio } from "./Morph";
import { Outcome, RecordDecision } from "./Outcome";
import { ParticipantDialog } from "./Participant";
import { rankingAdapter } from "./ranking-adapter";
import { findings, type Findings } from "./report";
import { day, ExampleNote, Failed, Loading, Missing, Shell, Tag, where } from "./Shell";
import { closeRound, openRound, studio } from "./source";
import { useDecision } from "./useDecision";
import { altName, latestRound, titleOf, type Answers, type Decision } from "./types";

export function DashboardPage({ id }: { id: string }) {
  const found = useDecision(id);
  return (
    <Shell>
      {found.isPending ? (
        <Loading />
      ) : found.error ? (
        <Failed error={found.error} onRetry={() => void found.refetch()} />
      ) : !found.data ? (
        <Missing />
      ) : found.data.d.status === "draft" ? (
        <div className="st-quiet">
          <h1>{titleOf(found.data.d)}</h1>
          <p>This is still a draft. Its dashboard starts when round 1 opens.</p>
          <Link className="b p" to="/studio/new" search={{ draft: id }}>
            Go on with the draft
          </Link>
        </div>
      ) : (
        <Dashboard d={found.data.d} a={found.data.a} />
      )}
    </Shell>
  );
}

function Dashboard({ d, a }: { d: Decision; a: Answers }) {
  const f = findings(d, a);
  const sections: [string, string][] = f.ready
    ? [
        ["change", "What would need to change"],
        ["live", "Acceptance"],
        ["order", "Preferences"],
        ["common", "Common ground"],
        ["next", "Alternatives"],
        ["objections", "Objections"],
        ["map", "Map"],
        ...(d.status === "closed" ? [["morph", "Revise"] as [string, string]] : []),
        ["who", "Participation"],
        ["decision", "Decision"],
        ["history", "History"],
      ]
    : [];
  const testing = d.source === "yours" && d.status !== "decided" && a.rankings.length > 0;
  useEffect(() => {
    if (!testing) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [testing]);
  return (
    <>
      <header className="st-head">
        <div>
          <p className="row">
            <Tag status={d.status} />
            <span className="st-sub">{where(d)}</span>
          </p>
          <h1>{titleOf(d)}</h1>
          <p>{d.question}</p>
        </div>
        {f.ready && (
          <Link className="b p" to="/report/$id" params={{ id: d.id }}>
            <FileText aria-hidden="true" /> Open the decision report
          </Link>
        )}
      </header>
      <ExampleNote d={d} />
      {f.ready ? (
        <>
          <Figures d={d} f={f} />
          <nav className="st-toc" aria-label="On this page">
            {sections.map(([id, words]) => (
              <a key={id} href={`#${id}`}>
                {words}
              </a>
            ))}
          </nav>
          <WhatWouldChange d={d} f={f} />
          <AcceptanceSection d={d} f={f} />
          <Preferences d={d} f={f} />
          <CommonGround d={d} f={f} />
          <Lineage d={d} a={a} />
          <Objections d={d} a={a} f={f} />
          <Section
            id="map"
            title="How it all connects"
            lead="Alternatives, the concerns about them, what the concerns led to, and the priorities every group shares. Every link comes from an answer or a revision. No AI guessed any of them."
          >
            <DecisionMap d={d} a={a} />
          </Section>
          {d.status === "closed" && (
            <Section
              id="morph"
              title="Morph Studio: make a revised alternative"
              lead="Combine parts of the alternatives into a new one, then ask everyone again. The ones people already ranked stay as they were."
            >
              <MorphStudio key={latestRound(d)?.id} d={d} a={a} />
            </Section>
          )}
        </>
      ) : (
        <>
          <Waiting d={d} a={a} f={f} />
          <Earlier d={d} a={a} />
        </>
      )}
      <Participation d={d} a={a} f={f} />
      {(f.ready || d.outcome) && (
        <Section id="decision" title={d.outcome ? "The decision" : "Record the decision"}>
          {d.outcome ? (
            <Outcome d={d} />
          ) : d.source === "example" ? (
            <p className="st-quiet">
              No decision has been recorded for this example. In a decision of your own, this is
              where you choose, reply to every concern and say who does what.
            </p>
          ) : (
            <RecordDecision d={d} a={a} />
          )}
        </Section>
      )}
      <Section id="history" title="Decision history">
        <ol className="st-time">
          {d.history.map((h) => (
            <li key={h.at + h.text}>
              <time dateTime={h.at}>{day(h.at)}</time>
              <span>{h.text}</span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

/** While a later round is open, what earlier rounds showed can still be read (DR-04). */
function Earlier({ d, a }: { d: Decision; a: Answers }) {
  const past = latestRound(d)?.state === "open" ? shownBefore(d, a) : null;
  if (!past) return null;
  const f = findings(past.d, past.a);
  return (
    <>
      <p className="st-sub">
        Below is what round {latestRound(past.d)?.n} showed. Nothing from the open round is in it.
      </p>
      <Preferences d={past.d} f={f} />
      <AcceptanceSection d={past.d} f={f} />
    </>
  );
}

export function Section(props: {
  id: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="st-sec" id={props.id} aria-labelledby={`${props.id}-h`}>
      <header>
        <h2 id={`${props.id}-h`}>{props.title}</h2>
        {props.lead && <p className="st-sub">{props.lead}</p>}
      </header>
      {props.children}
    </section>
  );
}

function Figures({ d, f }: { d: Decision; f: Findings }) {
  const { part, focus } = f;
  const revised = d.alternatives.filter((x) => x.from.length).length;
  const big = (n: number, of: number) =>
    of >= CUTOFFS.minPercent ? `${percent(n, of)}%` : `${n} of ${of}`;
  return (
    <dl className="st-figs">
      <div>
        <dt>Took part</dt>
        <dd className="n">{part.took}</dd>
        <dd className="s">
          {part.expected === null ? "Nobody set a number" : `of ${part.expected} expected`}
        </dd>
      </div>
      <div>
        <dt>Could live with it</dt>
        <dd className="n">{focus ? big(focus.all.accepted, focus.all.of) : "No lead"}</dd>
        <dd className="s">
          {focus
            ? `${focus.all.accepted} of ${focus.all.of}, for ${focus.name}`
            : "No single alternative had the most yes answers"}
        </dd>
      </div>
      <div>
        <dt>Concerns raised</dt>
        <dd className="n">{f.concerns.length}</dd>
        <dd className="s">
          {!f.concerns.length
            ? "Nobody gave a reason"
            : f.unanswered.length
              ? `${f.unanswered.length} without a reply`
              : "All have a reply"}
        </dd>
      </div>
      <div>
        <dt>Alternatives</dt>
        <dd className="n">{d.alternatives.length}</dd>
        <dd className="s">
          {revised ? `${revised} made along the way` : "None made along the way"}
        </dd>
      </div>
    </dl>
  );
}

function WhatWouldChange({ d, f }: { d: Decision; f: Findings }) {
  const { focus } = f;
  const left = focus ? focus.all.counts.change + focus.all.counts.no + focus.all.counts.info : 0;
  return (
    <section className="st-big" id="change" aria-labelledby="change-h">
      <h2 id="change-h">What would need to change for more people to accept it?</h2>
      {!focus ? (
        <p style={{ marginTop: 12 }}>
          No single alternative had the most people who could live with it, so there isn’t one plan
          to ask this about. Compare them under Acceptance.
        </p>
      ) : (
        <>
          <p style={{ marginBlock: "12px 16px" }}>
            {left === 0
              ? `Everyone who answered about ${focus.name} accepts it.`
              : `${left === 1 ? "1 person" : `${left} people`} answered about ${focus.name} without accepting it. These are the reasons given.`}
          </p>
          {focus.needs.length ? (
            <ol>
              {focus.needs.map((n) => (
                <li key={n.concern?.id ?? "none"}>
                  <b>{n.people}</b>
                  <div>
                    <p>{n.concern ? `“${n.concern.text}”` : "Gave no reason"}</p>
                    <p>
                      {n.cannot
                        ? `${n.cannot} of them cannot accept the plan as it is.`
                        : "None of them ruled the plan out."}
                      {n.concern && (d.replies[n.concern.id] ? " Answered." : " Not answered yet.")}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
          <p style={{ marginTop: 14, fontSize: 15 }}>
            This is what people said, not a forecast. Only they can say whether a change settles it.
          </p>
        </>
      )}
    </section>
  );
}

function RoundPicker(props: {
  rounds: { id: string; n: number }[];
  at: string;
  onPick: (id: string) => void;
  what: string;
}) {
  if (props.rounds.length < 2) return null;
  return (
    <div className="st-tabs" role="group" aria-label={`Round shown for ${props.what}`}>
      {props.rounds.map((r) => (
        <button
          key={r.id}
          type="button"
          className="chip"
          aria-pressed={r.id === props.at}
          onClick={() => props.onPick(r.id)}
        >
          Round {r.n}
        </button>
      ))}
    </div>
  );
}

function AcceptanceSection({ d, f }: { d: Decision; f: Findings }) {
  const asked = f.rounds.filter((r) => r.live.length);
  const [at, setAt] = useState(asked.at(-1)?.round.id ?? "");
  const now = asked.find((r) => r.round.id === at);
  const name = (id: string) => altName(d, id);
  const { focus } = f;
  return (
    <Section
      id="live"
      title="Who could live with it"
      lead="A separate question from ranking. Someone who gave no answer is shown, and never counted as a yes."
    >
      {!now ? (
        <p className="st-quiet">Nobody answered this question.</p>
      ) : (
        <div className="st-two">
          <div className="st-card">
            <RoundPicker
              rounds={asked.map((r) => r.round)}
              at={at}
              onPick={setAt}
              what="acceptance"
            />
            <SplitBars
              title={`Answers in round ${now.round.n}`}
              head="Alternative"
              parts={SAID}
              lines={saidLines(now.live, name)}
            />
            <ul>
              {now.live.map((r) => (
                <li key={r.option}>
                  <b>{name(r.option)}:</b> {share(r.accepted, r.of)} support it or can live with it.
                </li>
              ))}
            </ul>
          </div>
          {focus && focus.byFirst.length > 0 && (
            <div className="st-card">
              <h3>{focus.name}, by what people wanted first</h3>
              <p className="st-sub">
                Grouped by first choice in round 1. It shows whether people accept a plan that
                wasn’t theirs.
              </p>
              {focus.byFirstSafe ? (
                <ul className="st-list">
                  {focus.byFirst.map(({ option, result }) => (
                    <li key={option}>
                      <b>First chose {name(option)}</b>
                      <p>
                        {result.of ? `${share(result.accepted, result.of)} accept it` : "Nobody"}
                      </p>
                      {result.of > 0 && (
                        <span className="st-bar" aria-hidden="true">
                          <i style={{ width: `${percent(result.accepted, result.of)}%` }} />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  Not shown, because some groups have fewer than {CUTOFFS.minGroup} people. The
                  count could show what one person said.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </Section>
  );
}

function Preferences({ d, f }: { d: Decision; f: Findings }) {
  const [at, setAt] = useState(f.rounds[0]?.round.id ?? "");
  const now = f.rounds.find((r) => r.round.id === at);
  const name = (id: string) => altName(d, id);
  const order = useQuery({
    queryKey: ["studio", "order", d.id, at, now?.places.length],
    queryFn: () =>
      rankingAdapter.groupOrder({
        options: now?.round.options ?? [],
        ballots: (now?.places[0]?.places.flat() ?? []).map((b) => ({
          participant: b.id,
          order: b.order,
        })),
      }),
  });
  return (
    <Section
      id="order"
      title="What people preferred"
      lead="How many people put each alternative first, second and third."
    >
      {now && (
        <div className="st-two">
          <div className="st-card">
            <RoundPicker
              rounds={f.rounds.map((r) => r.round)}
              at={at}
              onPick={setAt}
              what="preferences"
            />
            <SplitBars
              title={`Rankings in round ${now.round.n}`}
              head="Alternative"
              parts={PLACES}
              lines={placeLines(now.places, name)}
            />
          </div>
          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div>
              <h3>What stands out</h3>
              <ul className="st-list" style={{ marginTop: 8 }}>
                {groupLines(now.places, name).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
            <div className="st-quiet">
              <h3>Group order</h3>
              {order.data?.status === "ready" ? (
                <>
                  <ol>
                    {order.data.places.map((ids, i) => (
                      <li key={ids.join()}>
                        {i + 1}. {ids.map(name).join(" and ")}
                      </li>
                    ))}
                  </ol>
                  <p>
                    {order.data.method}, version {order.data.version}
                  </p>
                </>
              ) : order.error ? (
                <p>The ranking method didn’t answer. The counts here don’t depend on it.</p>
              ) : order.data ? (
                <>
                  <p>
                    <b>Unavailable.</b>
                  </p>
                  <p>{order.data.reason}</p>
                </>
              ) : (
                <p>Loading…</p>
              )}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}

const KINDS: [Priority["kind"], string, string][] = [
  ["shared", "Shared priorities", "Important to most people in every group."],
  ["different", "Where groups differ", "Important to one group and much less to another."],
  ["mixed", "No clear pattern", "Neither shared nor sharply different."],
  [
    "few",
    "Not enough scores to say",
    "At least one group is too small to compare. Only the count for everyone is shown, from 3 scores up.",
  ],
];
function CommonGround({ d, f }: { d: Decision; f: Findings }) {
  return (
    <Section
      id="common"
      title="Common ground"
      lead="How many people found each statement important, by what they first chose. A skipped statement is left out, not counted as a low score."
    >
      {!f.priorities.length ? (
        <p className="st-quiet">
          Nobody has scored statements in this decision, so there is nothing to compare yet.
        </p>
      ) : (
        <>
          {KINDS.map(([kind, title, more]) => {
            const rows = f.priorities.filter((p) => p.kind === kind);
            if (!rows.length) return null;
            return (
              <div key={kind}>
                <h3>{title}</h3>
                <p className="st-sub">{more}</p>
                <PriorityTable d={d} rows={rows} title={title} />
              </div>
            );
          })}
          <p className="st-sub">
            Important means a score of {CUTOFFS.important} or 5 out of 5. Shared means at least{" "}
            {CUTOFFS.shared * 100}% in every group. Different means a gap of {CUTOFFS.gap * 100}{" "}
            points or more. A group needs {CUTOFFS.minGroup} scores to count. These cut-offs are
            working guesses.
          </p>
        </>
      )}
    </Section>
  );
}
export function PriorityTable(props: { d: Decision; rows: Priority[]; title: string }) {
  const { d, rows, title } = props;
  return (
    <div className="st-scroll" tabIndex={0} role="region" aria-label={title}>
      <table className="st-table">
        <caption className="sronly">{title}</caption>
        <thead>
          <tr>
            <th scope="col">Statement</th>
            {rows[0]!.groups.map((g) => (
              <th scope="col" key={g.option}>
                First chose {altName(d, g.option)}
              </th>
            ))}
            <th scope="col">Everyone</th>
            <th scope="col">Scored by</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.statement.id}>
              <th scope="row">{p.statement.text}</th>
              {p.groups.map((g) => (
                <td key={g.option}>
                  {g.rated < CUTOFFS.minGroup
                    ? `Too few (${g.rated})`
                    : share(g.important, g.rated)}
                </td>
              ))}
              <td>
                {p.rated < MIN_TO_SHOW ? `Too few (${p.rated})` : share(p.important, p.rated)}
              </td>
              <td>
                {p.rated} of {p.groups.reduce((t, g) => t + g.size, 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Lineage({ d, a }: { d: Decision; a: Answers }) {
  const made = d.alternatives.filter((x) => x.from.length);
  return (
    <Section
      id="next"
      title="How the alternatives changed"
      lead={
        made.length ? "Each revision, what it kept, and what it was written to answer." : undefined
      }
    >
      {!made.length ? (
        <p className="st-quiet">
          Nobody has combined or revised an alternative yet. The three starting ones are the only
          ones.
        </p>
      ) : (
        <ol className="st-list">
          {d.alternatives.map((x) => (
            <li key={x.id}>
              <h3>
                {x.letter}. {x.name}
              </h3>
              <p>{x.does}</p>
              {x.from.length ? (
                <p>
                  Kept{" "}
                  {x.from
                    .map(
                      (o) =>
                        `${o.keeps.charAt(0).toLowerCase()}${o.keeps.slice(1)} (from ${d.alternatives.find((y) => y.id === o.id)?.letter})`,
                    )
                    .join(", ")}
                  .
                </p>
              ) : (
                <p className="st-sub">A starting alternative.</p>
              )}
              {x.answers.length > 0 && (
                <p>
                  Written to answer:{" "}
                  {x.answers
                    .map((id) => `“${a.concerns.find((c) => c.id === id)?.text ?? ""}”`)
                    .join(" ")}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

function Objections({ d, a, f }: { d: Decision; a: Answers; f: Findings }) {
  const round = latestRound(d);
  const rows = a.concerns
    .map((c) => ({
      c,
      people: a.acceptance.filter((r) => r.round === round?.id && r.concern === c.id).length,
    }))
    .filter((r) => r.people)
    .sort((x, y) => y.people - x.people);
  return (
    <Section
      id="objections"
      title="Outstanding objections"
      lead="An objection calls for a written reply. It isn’t a veto, and a reply doesn’t mean the person is satisfied."
    >
      {!rows.length ? (
        <p className="st-quiet">
          Nobody gave a reason in round {round?.n}.{" "}
          {f.focus?.all.counts.no ? "Some people still said no without one." : ""}
        </p>
      ) : (
        <ul className="st-list">
          {rows.map(({ c, people }) => (
            <li key={c.id}>
              <b>“{c.text}”</b>
              <p className="st-sub">
                {people === 1 ? "1 person" : `${people} people`}, about {altName(d, c.about)}
              </p>
              {d.replies[c.id] ? (
                <p className="st-reply">
                  <b>{d.owner} replied:</b> {d.replies[c.id]}
                </p>
              ) : (
                <p className="st-err">No reply yet</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function Participation({ d, a, f }: { d: Decision; a: Answers; f: Findings }) {
  const [at, setAt] = useState(latestRound(d)?.id ?? "");
  const days = byDay(a, at);
  return (
    <Section id="who" title="Participation">
      <div className="st-two">
        <ul className="st-list">
          {f.part.rounds.map(({ round, finished }) => (
            <li key={round.id}>
              <b>Round {round.n}</b>
              <p>
                {d.expected === null
                  ? `${finished} finished`
                  : `${share(finished, d.expected)} finished`}
              </p>
              <p className="st-sub">
                {day(round.opened)} to {round.closed ? day(round.closed) : "now"}
              </p>
            </li>
          ))}
          {f.part.missing !== null && f.part.missing > 0 && (
            <li>
              <b>Not heard from</b>
              <p>
                {f.part.missing} of the people expected {f.part.missing === 1 ? "has" : "have"} not
                taken part.
              </p>
            </li>
          )}
          {d.groups.length > 0 && (
            <li>
              <b>Groups to hear from</b>
              <p>{d.groups.join(", ")}</p>
              <p className="st-sub">People aren’t asked which group they belong to yet.</p>
            </li>
          )}
        </ul>
        <div className="st-card">
          <h3>Finished each day</h3>
          <RoundPicker rounds={d.rounds} at={at} onPick={setAt} what="participation" />
          {days.length ? (
            <DayBars days={days} />
          ) : (
            <p className="st-sub">Nobody has finished yet.</p>
          )}
        </div>
      </div>
    </Section>
  );
}

/** One chair for each answer a result needs. It says how many are in, never who or what they chose (DR-03). */
function Needed({ finished }: { finished: number }) {
  return (
    <ul className="st-need" aria-hidden="true">
      {Array.from({ length: MIN_TO_SHOW }, (_, i) => (
        <li key={i} data-in={i < finished}>
          {i < finished ? "✓" : i + 1}
        </li>
      ))}
      <li className="w">
        {finished < MIN_TO_SHOW
          ? `${MIN_TO_SHOW - finished} more and you can see results`
          : "Enough to see results"}
      </li>
    </ul>
  );
}

/** One test person. Who they are is fixed when the visit starts, so saving their answer can't swap them mid-visit. */
function Visit(
  props: Omit<Parameters<typeof ParticipantDialog>[0], "tally" | "onAnswer"> & {
    finished: number;
    onAnswer: NonNullable<Parameters<typeof ParticipantDialog>[0]["onAnswer"]>;
  },
) {
  const { finished, ...rest } = props;
  const [who] = useState(props.who ?? null);
  const left = MIN_TO_SHOW - finished;
  return (
    <ParticipantDialog
      {...rest}
      who={who}
      tally={
        left > 0
          ? `${finished} of ${MIN_TO_SHOW} answers are in. Add ${left} more to see results.`
          : `${finished} answers are in. That is enough to close the round and see results.`
      }
    />
  );
}

/** While a round is open, or when its answers are gone. Shows how many have finished and nothing else (DR-03). */
function Waiting({ d, a, f }: { d: Decision; a: Answers; f: Findings }) {
  const client = useQueryClient();
  /** Which visit is open. A new number is a new person, with a clean form. */
  const [answering, setAnswering] = useState(0);
  const [problem, setProblem] = useState("");
  const round = latestRound(d);
  const yours = d.source === "yours";
  const open = round?.state === "open";
  const finished = f.part.rounds.find((r) => r.round === round)?.finished ?? 0;
  // People who answered before and haven't answered this round yet. They are asked again one at a time.
  const back = [...new Set(a.rankings.map((r) => r.participant))].filter(
    (p) => !a.rankings.some((r) => r.participant === p && r.round === round?.id),
  );
  const [who, setWho] = useState("");
  const next = who === "new" ? null : back.includes(who) ? who : (back[0] ?? null);
  const save = async (next: Decision, clear = false) => {
    try {
      if (clear) await studio.clearAnswers(d.id);
      await studio.save(next);
      setProblem("");
      await client.invalidateQueries({ queryKey: ["studio"] });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That didn’t work. Try again.");
    }
  };
  const now = () => new Date().toISOString();
  return (
    <div className="st-quiet">
      {open ? (
        <>
          <h2>
            {finished === 1 ? "1 person has" : `${finished} people have`} finished
            {round.n > 1 && ` round ${round.n}`}
            {f.part.expected !== null && `, of ${f.part.expected} expected`}
          </h2>
          <p>
            Results stay hidden while the round is open, from organizers too. That way nobody can be
            swayed by who is ahead.
          </p>
          {yours ? (
            <>
              {back.length > 0 && (
                <div className="st-field">
                  <label htmlFor="who">Who is answering?</label>
                  <select id="who" value={next ?? "new"} onChange={(e) => setWho(e.target.value)}>
                    {back.map((p) => (
                      <option key={p} value={p}>
                        Test person {p.replace("test-", "")}, from an earlier round
                      </option>
                    ))}
                    <option value="new">Someone new</option>
                  </select>
                </div>
              )}
              <Needed finished={finished} />
              <div className="row">
                <button
                  type="button"
                  className={finished < MIN_TO_SHOW ? "b p" : "b"}
                  onClick={() => setAnswering(1)}
                >
                  Add a test answer
                </button>
                <button
                  type="button"
                  className={finished < MIN_TO_SHOW ? "b" : "b p"}
                  disabled={finished < MIN_TO_SHOW}
                  onClick={() => void save(closeRound(d, now()))}
                >
                  Close round {round.n} and show results
                </button>
              </div>
              {finished < MIN_TO_SHOW && (
                <p>
                  Results need at least {MIN_TO_SHOW} answers. A closed round can’t be reopened.
                </p>
              )}
              <p className="st-sub">
                Invitations aren’t available yet. Other people can’t answer until the Studio is
                connected to a shared database.
              </p>
            </>
          ) : (
            <p>This example stays open, to show what an organizer sees during a round.</p>
          )}
        </>
      ) : (
        <>
          <h2>The test answers are gone</h2>
          <p>
            Test answers are never stored, so they were cleared when the page reloaded. What you
            wrote is still here.
            {d.alternatives.length > 3 &&
              " Starting again goes back to the three alternatives you began with."}
            {d.outcome && " It also clears the decision recorded below."}
          </p>
          <button
            type="button"
            className="b p"
            onClick={() =>
              void save(openRound({ ...d, rounds: [], outcome: null, history: [] }, now()), true)
            }
          >
            Start round 1 again
          </button>
        </>
      )}
      {problem && (
        <p className="st-err" role="alert">
          {problem}
        </p>
      )}
      {answering > 0 && (
        <Visit
          key={answering}
          d={d}
          a={a}
          who={next}
          finished={finished}
          onClose={() => setAnswering(0)}
          onAnother={() => setAnswering(answering + 1)}
          onAnswer={async (answer) => {
            await studio.addAnswer(d.id, answer);
            await client.invalidateQueries({ queryKey: ["studio"] });
          }}
        />
      )}
    </div>
  );
}
