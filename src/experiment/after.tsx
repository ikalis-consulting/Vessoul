import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { optionOrder } from "@/atlas/option-order";
import type { StepProps } from "./ExperimentPage";
import { buildGraph, KINDS, linksOf, personLabel, type Graph, type Kind } from "./graph";
import { answerWords, chosen, coverage, heard, origins } from "./measure";
import { ChangeLists, LiveWith, Next, OrderLine, Simulated, Title, cardOf } from "./parts";
import { RankList } from "./RankList";
import { Elsewhere, Label, OtherMix, SplitDone } from "./chapter";
import { fileName, openConcerns, planName, recordText, replyCounts, TALK } from "./record";
import { Scene } from "./Scene";
import { Why } from "./before";
import { AT, draftProblem, draftText, repliesOpen, reranked, ROOM } from "./state";

// Steps 6 to 10: what connects the plans, a new plan, and whether anyone could live with it.

const MapCanvas = lazy(() => import("./MapCanvas"));
/** If the map can't be loaded, the list still has everything. */
class MapGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  override render() {
    return this.state.failed ? (
      <p className="note">The map could not be loaded. The list has everything in it.</p>
    ) : (
      this.props.children
    );
  }
}

function Details({
  graph,
  id,
  onPick,
}: {
  graph: Graph;
  id: string;
  onPick: (id: string) => void;
}) {
  const node = graph.nodes.find((n) => n.id === id)!;
  return (
    <>
      {node.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <dl className="ng-links">
        {linksOf(graph, id).map(([says, list]) => (
          <div key={says}>
            <dt>{says}</dt>
            <dd>
              {list.map((n) => (
                <button key={n.id} type="button" className="lnk" onClick={() => onPick(n.id)}>
                  {n.title}
                </button>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function DisagreementMap({ s, state, act }: StepProps) {
  const graph = useMemo(() => buildGraph(s, state), [s, state]);
  const [picked, setPicked] = useState<string | null>(null);
  // Null until the browser says how wide it is. Phones start with the list.
  const [view, setView] = useState<"map" | "list" | null>(null);
  useEffect(() => setView(matchMedia("(min-width: 900px)").matches ? "map" : "list"), []);
  const node = graph.nodes.find((n) => n.id === picked);
  const pickInList = (id: string) => {
    setPicked(id);
    requestAnimationFrame(() => document.getElementById(`node-${id}`)?.focus());
  };
  return (
    <div className="in ng-in">
      <Title>What sits under the disagreement</Title>
      <p>
        People argue about plans. Follow the lines and you reach needs, and some of those are shared
        by people who want opposite plans. Every line comes from something a person said or a part
        of a plan. No AI guessed any of them. Choose anything to see what it connects to.
      </p>
      <div className="row" role="group" aria-label="Show as">
        {(["map", "list"] as const).map((v) => (
          <button
            key={v}
            type="button"
            className="chip"
            aria-pressed={view === v}
            onClick={() => setView(v)}
          >
            {v === "map" ? "Map" : "List"}
          </button>
        ))}
      </div>
      {view === "map" && (
        <div className="ng-mapwrap">
          <MapGuard>
            <Suspense fallback={<p className="ng-map ng-wait">Loading the map…</p>}>
              <MapCanvas graph={graph} picked={picked} onPick={setPicked} />
            </Suspense>
          </MapGuard>
          <section className="ng-panel" aria-live="polite">
            {node ? (
              <>
                <p className="ng-kick">{KINDS[node.kind]}</p>
                <h2>{node.title}</h2>
                <Details graph={graph} id={node.id} onPick={setPicked} />
              </>
            ) : (
              <>
                <h2>Choose a box</h2>
                <p>
                  Plans are on the left and needs are on the right. In between are the people and
                  their concerns.
                </p>
              </>
            )}
          </section>
        </div>
      )}
      {view === "list" &&
        (Object.keys(KINDS) as Kind[]).map((kind) => {
          const list = graph.nodes.filter((n) => n.kind === kind);
          if (!list.length) return null;
          return (
            <section key={kind} className="ng-list">
              <h2 className="ng-rule">
                {KINDS[kind]} <span className="soft">({list.length})</span>
              </h2>
              {list.map((n) => (
                <div key={n.id} className={`k-${kind}`}>
                  <h3>
                    <button
                      type="button"
                      id={`node-${n.id}`}
                      aria-expanded={picked === n.id}
                      onClick={() => setPicked(picked === n.id ? null : n.id)}
                    >
                      {n.title}
                    </button>
                  </h3>
                  {picked === n.id && <Details graph={graph} id={n.id} onPick={pickInList} />}
                </div>
              ))}
            </section>
          );
        })}
      {state.reached === AT.end ? (
        <Next onClick={() => act({ do: "go", step: AT.end })}>Back to the history</Next>
      ) : (
        <Next onClick={() => act({ do: "next" })}>
          {state.versions.length ? "Back to the Morph Studio" : "Build a plan of your own"}
        </Next>
      )}
    </div>
  );
}

export function MorphStudio({ s, state, act }: StepProps) {
  const { draft, versions } = state;
  const from = origins(s, state.own.idea);
  const parts = chosen(from, draft.parts);
  const text = draftText(s, state.own, draft);
  const full = draft.parts.length >= ROOM;
  const [problem, setProblem] = useState("");
  const keep = () => {
    const wrong = draftProblem(s, state.own, draft, text);
    setProblem(wrong);
    if (!wrong) act({ do: "keep", text });
  };
  return (
    <div className="in ng-in">
      <Title>Morph Studio</Title>
      <p>
        A Morph is a new plan made from parts of the others. {s.room.has} {ROOM} parts, so something
        has to stay out. The three first plans are kept as they were.
      </p>
      <div className="ng-studio">
        <div className="ng-pick">
          <p role="status" className="ng-room">
            <b>
              {draft.parts.length} of {ROOM}
            </b>{" "}
            parts {s.room.on}.{full ? " It’s full. Take one off to swap it." : ""}
          </p>
          {from.map((o) => (
            <fieldset key={o.id}>
              <legend>From {o.id === "own" ? "you" : o.name}</legend>
              {o.parts.map((p) => {
                const on = draft.parts.includes(p.id);
                return (
                  <label key={p.id}>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={full && !on}
                      onChange={() => {
                        setProblem("");
                        act({ do: "part", id: p.id });
                      }}
                    />
                    <span>
                      <b>{p.name}</b>
                      <small>
                        {p.needs.length
                          ? p.needs.map((n) => s.needs.find((x) => x.id === n)!.name).join(" · ")
                          : "Your own idea"}
                      </small>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          ))}
        </div>
        <div className="ng-build">
          <div className="ng-pic">
            <Scene s={s} parts={draft.parts} crop />
          </div>
          <div>
            <label htmlFor="mname">Name your Morph</label>
            <input
              id="mname"
              maxLength={50}
              autoComplete="off"
              value={draft.name}
              onChange={(e) => act({ do: "draft", change: { name: e.target.value } })}
            />
          </div>
          <div>
            <label htmlFor="mtext">What is it, in a sentence?</label>
            <textarea
              id="mtext"
              maxLength={260}
              value={text}
              onChange={(e) => act({ do: "draft", change: { text: e.target.value } })}
            />
            {draft.text !== null && (
              <button
                type="button"
                className="lnk"
                onClick={() => act({ do: "draft", change: { text: null } })}
              >
                Write it from the parts again
              </button>
            )}
          </div>
          <section aria-labelledby="needs">
            <h2 id="needs">Which needs have a part</h2>
            <ul className="ng-needs">
              {coverage(s, parts).map((c) => (
                <li key={c.need.id} className={c.parts.length ? "on" : ""}>
                  <b>{c.need.name}</b>
                  <span>
                    {c.parts.length
                      ? c.parts.map((p) => p.name).join(", ")
                      : `No part yet. Needed by ${c.people.map((p) => p.name).join(" and ")}.`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="soft">A part is not a promise. Nobody has said they accept this plan.</p>
          </section>
          {problem && (
            <p className="note" role="alert">
              {problem}
            </p>
          )}
          <Next onClick={keep}>{versions.length ? "Use this version" : "Use this Morph"}</Next>
          {reranked(state) && (
            <p className="soft">
              If you change it, you rank and answer again. Your earlier answers stay in the history.
            </p>
          )}
        </div>
      </div>
      {versions.length > 1 && (
        <section>
          <h2 className="ng-rule">Earlier versions</h2>
          <ul className="ng-lines">
            {versions.slice(0, -1).map((v) => (
              <li key={v.id}>
                <b>{v.name}.</b> {v.text}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function Rerank({ s, state, act }: StepProps) {
  const morph = state.versions.at(-1)!;
  const before = state.rounds[0]!;
  if (reranked(state)) {
    const round = state.rounds.at(-1)!;
    return (
      <div className="in ng-in ng-narrow">
        <Title>Your new order is locked in</Title>
        <OrderLine s={s} state={state} round={round} />
        <p>To try another mix, change the Morph. That starts a new ranking and keeps this one.</p>
        <div className="row">
          <button className="b" type="button" onClick={() => act({ do: "go", step: AT.morph })}>
            Change the Morph
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="in ng-in ng-narrow">
      <Title>Rank again, with {morph.name}</Title>
      <p>
        There is room for three plans in a ranking, so one of the first three sits this one out.
      </p>
      <fieldset className="ng-chips">
        <legend>Which plan should {morph.name} replace?</legend>
        {s.plans.map((p) => (
          <label key={p.id}>
            <input
              type="radio"
              name="out"
              checked={state.out === p.id}
              onChange={() => {
                const ids = [...s.plans.map((x) => x.id).filter((id) => id !== p.id), morph.id];
                act({ do: "out", id: p.id, order: optionOrder(`${s.id}/${morph.id}`, ids) });
              }}
            />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>
      {state.out && (
        <>
          <RankList
            key={state.out}
            cards={state.order.map((id) => cardOf(s, state, id))}
            order={state.order}
            onPlace={(id, to) => act({ do: "place", id, to })}
          />
          <Why state={state} act={act} />
          <div className="ng-confirm">
            <p>
              <b>Before:</b>{" "}
              {before.order.map((id, i) => `${i + 1}. ${planName(s, state, id)}`).join("  ")}
            </p>
            <p>
              <b>Now:</b>{" "}
              {state.order.map((id, i) => `${i + 1}. ${planName(s, state, id)}`).join("  ")}
            </p>
            <Next onClick={() => act({ do: "lock" })}>Confirm my ranking</Next>
          </div>
        </>
      )}
    </div>
  );
}

export function AcceptAgain({ s, state, act }: StepProps) {
  const name = (id: string) => planName(s, state, id);
  const round = state.rounds.at(-1)!;
  const unhappy = round.order.some((id) =>
    ["change", "no"].includes(round.replies[id]?.answer ?? ""),
  );
  return (
    <div className="in ng-in ng-narrow">
      <Title kick="Your new order is locked in">Could you live with each plan now?</Title>
      <section>
        <h2 className="ng-rule">What changed since your first ranking</h2>
        <ChangeLists s={s} state={state} />
      </section>
      <p>
        Your order doesn’t answer this question, so here it is again for the plans in this round.
      </p>
      <LiveWith s={s} state={state} act={act} />
      <Next onClick={() => act({ do: "next" })}>See how it unfolded</Next>
      {repliesOpen(state) && unhappy && (
        <button className="lnk" type="button" onClick={() => act({ do: "go", step: AT.morph })}>
          Change the Morph first
        </button>
      )}
      <p className="soft">An empty answer counts as no answer, never as a yes.</p>
    </div>
  );
}

function CopyRecord({ text, file }: { text: string; file: string }) {
  const [say, setSay] = useState("");
  const box = useRef<HTMLDetailsElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSay("Copied. Paste it into a message or a document.");
    } catch {
      if (box.current) box.current.open = true;
      setSay("Your browser blocked copying. Select the text below instead.");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    a.click();
    URL.revokeObjectURL(url);
    setSay("Downloaded as a text file.");
  };
  return (
    <div className="ng-copy">
      <Next onClick={() => void copy()}>Copy my record</Next>
      <button type="button" className="b" onClick={download}>
        Download it
      </button>
      <p role="status">{say}</p>
      <details ref={box}>
        <summary>Read it as text</summary>
        <pre tabIndex={0}>{text}</pre>
      </details>
    </div>
  );
}

export function History({ s, state, act }: StepProps) {
  const name = (id: string) => planName(s, state, id);
  const first = state.rounds[0]!;
  const last = state.rounds.at(-1)!;
  const morph = state.versions.at(-1)!;
  const from = origins(s, state.own.idea);
  const shared = heard(s, state.ratings).filter((h) => h.kind === "shared");
  const own = Object.entries(state.own).filter(([, t]) => t.trim());
  const open = openConcerns(s, state);
  const all = [...new Set([...last.order, ...first.order])];
  const facts: [string, (i: number) => string][] = [
    [
      "Rankings counted",
      (i) => (i ? "1, yours" : `${s.people.length + 1}, ${s.people.length} made up`),
    ],
    ["Plans ranked", (i) => `${state.rounds[i]!.order.length}`],
    ["Different plans so far", (i) => `${s.plans.length + i}`],
    ["Plans you could live with", (i) => of(i, "accept")],
    ["Plans you wanted changed or refused", (i) => of(i, "against")],
    ["Plans you needed to know more about", (i) => of(i, "info")],
    ["Plans you gave no answer on", (i) => of(i, "none")],
  ];
  const of = (i: number, key: "accept" | "against" | "info" | "none") => {
    const c = replyCounts(state.rounds[i]!);
    return `${c[key]} of ${c.of}`;
  };
  return (
    <div className="in ng-in">
      <Title>How it unfolded</Title>
      <Simulated>
        This is your record, not a group decision. The four made-up people were never asked about{" "}
        {morph.name}, so nothing here says they accept it.
      </Simulated>
      <ol className="ng-time">
        <li>
          <h2>Three plans were on the table</h2>
          <p>{s.plans.map((p) => p.name).join(" · ")}</p>
          {own.map(([k, t]) => (
            <p key={k}>
              Your {k}: “{t.trim()}”
            </p>
          ))}
        </li>
        <li>
          <h2>You ranked them {s.chapter && <Label is="Contributed" />}</h2>
          <OrderLine s={s} state={state} round={first} />
          {first.why && <p>“{first.why}”</p>}
        </li>
        {s.chapter?.split && <SplitDone s={s} split={s.chapter.split} state={state} />}
        <li>
          <h2>You found common ground</h2>
          <ul className="ng-lines">
            {shared.map((h) => (
              <li key={h.thought.id}>
                “{h.thought.says}” Important to {h.important} of {h.of}.
              </li>
            ))}
            {!shared.length && <li>No thought was important to nearly everyone.</li>}
          </ul>
          {state.surprise.trim() && <p>What surprised you: “{state.surprise.trim()}”</p>}
        </li>
        {state.versions.map((v, i) => {
          const round = state.rounds.find((r) => r.order.includes(v.id));
          return (
            <li key={v.id}>
              <h2>{i ? `You changed it: ${v.name}` : `You built ${v.name}`}</h2>
              <div className="ng-grow">
                <div className="ng-pic">
                  <Scene s={s} parts={v.parts} crop />
                </div>
                <div>
                  <p>{v.text}</p>
                  <ul className="ng-lines">
                    {from.flatMap((o) =>
                      o.parts
                        .filter((p) => v.parts.includes(p.id))
                        .map((p) => (
                          <li key={p.id}>
                            {p.name}, <b>from {o.id === "own" ? "you" : o.name}</b>
                          </li>
                        )),
                    )}
                  </ul>
                  {round ? (
                    <>
                      <p>Then you ranked again, without {name(round.out!)}:</p>
                      <OrderLine s={s} state={state} round={round} />
                      {round.why && <p>“{round.why}”</p>}
                    </>
                  ) : (
                    <p>You changed it again before ranking it.</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        <li>
          <h2>What changed for you</h2>
          <ChangeLists s={s} state={state} />
          <table className="ng-table">
            <caption>Could you live with it?</caption>
            <thead>
              <tr>
                <th scope="col">Plan</th>
                <th scope="col">Before</th>
                <th scope="col">Now</th>
              </tr>
            </thead>
            <tbody>
              {all.map((id) => (
                <tr key={id}>
                  <th scope="row">{name(id)}</th>
                  {[first, last].map((r, i) => (
                    <td key={i}>
                      {r.order.includes(id)
                        ? answerWords(r.replies[id]?.answer)
                        : i
                          ? "Not in this round"
                          : "Not built yet"}
                      {r.replies[id]?.answer && r.replies[id].note.trim() && (
                        <small>“{r.replies[id].note.trim()}”</small>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </li>
        <li>
          <h2>Still open: {open.length} concerns</h2>
          <p>A part can speak to a concern. Only the person who raised it can say it is settled.</p>
          <ul className="ng-lines">
            {open.map((c) => (
              <li key={c.who}>
                “{c.says}” <b>{personLabel({ name: c.who })}.</b>{" "}
                {c.parts.length
                  ? `${morph.name} has a part for the need behind it: ${c.parts.map((p) => p.name.toLowerCase()).join(", ")}.`
                  : c.who === "you"
                    ? "Only you can say if this is settled."
                    : `${morph.name} has no part for the need behind it.`}
              </li>
            ))}
          </ul>
        </li>
      </ol>
      <div className="ng-scroll" tabIndex={0} role="region" aria-label="Round by round">
        <table className="ng-table">
          <caption>Round by round</caption>
          <thead>
            <tr>
              <td />
              {state.rounds.map((_, i) => (
                <th key={i} scope="col">
                  Round {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {facts.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {state.rounds.map((_, i) => (
                  <td key={i}>{value(i)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {s.chapter && <OtherMix mix={s.chapter.mix} />}
      <section className="ng-voice" aria-labelledby="talk">
        <h2 id="talk">Three questions to talk about</h2>
        <ol>
          {TALK.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </section>
      <CopyRecord text={recordText(s, state)} file={fileName(s)} />
      <div className="row">
        <button className="b" type="button" onClick={() => act({ do: "go", step: AT.morph })}>
          Change the Morph
        </button>
        <button className="b" type="button" onClick={() => act({ do: "go", step: AT.morph - 1 })}>
          See it on the map
        </button>
      </div>
      {s.chapter && <Elsewhere next={s.chapter.next} />}
    </div>
  );
}
