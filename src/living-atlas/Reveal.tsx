// Screen 4: one group, four ways to look at it.
import { useMemo, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import { Thing } from "./scene";
import { at, Canvas, edge, Pin, useGlide, useWidth, type Drawn, type ThreadData } from "./flow";
import {
  groupOrder,
  isYes,
  NEEDS,
  need,
  PEOPLE,
  plan,
  PLANS,
  reply,
  sharedNeeds,
  type NeedId,
  type PersonId,
  type State,
} from "./data";

type Mode = "preferences" | "priorities" | "tensions" | "common";
const MODES: { id: Mode; name: string; line: string }[] = [
  {
    id: "preferences",
    name: "Preferences",
    line: "What each person wants most. The thick line is a first choice and the thin line a second.",
  },
  {
    id: "priorities",
    name: "Priorities",
    line: "Why they want it. Different first choices often rest on the same reason.",
  },
  {
    id: "tensions",
    name: "Tensions",
    line: "Who couldn’t accept which plan. A dashed line has a condition. A solid one is a no.",
  },
  {
    id: "common",
    name: "Common ground",
    line: "The need most people named. Sharing a need isn’t the same as agreeing on a plan.",
  },
];
export const Person = ({ data }: Drawn) => (
  <div className={`person${data.you ? " la-you" : ""}${data.dim ? " dim" : ""}`}>
    <Pin />
    <span className="la-dot">
      <Thing id={data.thing} />
    </span>
    <b>{data.role}</b>
    {data.sub && <small style={{ opacity: data.subFade }}>{data.sub}</small>}
  </div>
);
const nodeTypes = {
  person: Person,
  plan: ({ data }: Drawn) => (
    <div className={`planbox${data.lead ? " lead" : ""}`}>
      <Pin />
      <b>{data.name}</b>
    </div>
  ),
  need: ({ data }: Drawn) => (
    <div className={`needbox${data.big ? " la-big" : ""}`}>
      <Pin />
      <b>{data.name}</b>
      {data.big && <span>{data.count} of 5 named this</span>}
    </div>
  ),
};
type Link = {
  id: string;
  from: string;
  to: string;
  who: string;
  what: string;
  quote: string;
  e: Edge;
};

export default function Reveal({ s, next }: { s: State; next: () => void }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [mode, setMode] = useState<Mode>("preferences");
  const [sel, setSel] = useState<string | null>(
    s.read.length ? null : "preferences-renter-p-homes",
  ); // Without the story, meet one person before the whole group.
  const narrow = w < 560,
    H = narrow ? 560 : 600;
  const group = groupOrder([...PEOPLE.map((p) => p.order), s.order]);
  const all = [
    ...PEOPLE.map((p) => ({ ...p, you: false })),
    {
      id: "you",
      role: "You",
      order: s.order,
      why: "Your own order.",
      needs: Object.fromEntries(s.needs.map((n) => [n, "You picked this."])) as Partial<
        Record<NeedId, string>
      >,
      you: true,
    },
  ];
  const top = sharedNeeds(s.needs)[0]!;
  const ally = PEOPLE.filter((p) => p.order[0] !== s.order[0])
    .map((p) => ({ p, both: s.needs.filter((n) => p.needs[n]) }))
    .filter((x) => x.both.length)
    .sort((a, b) => b.both.length - a.both.length)[0];

  const links: Link[] = useMemo(() => {
    const L: Link[] = [];
    for (const [i, p] of all.entries()) {
      const add = (to: string, what: string, quote: string, data: ThreadData) => {
        const id = `${mode}-${p.id}-${to}`;
        L.push({
          id,
          from: p.id,
          to,
          who: p.role,
          what,
          quote,
          e: edge(id, p.id, to, { ...data, on: sel === id, dim: !!sel && sel !== id }),
        });
      };
      if (mode === "preferences")
        p.order.slice(0, 2).forEach((o, i) =>
          add("p-" + o, `${i ? "second" : "first"} choice: ${plan(o).name}`, p.why, {
            look: i ? "plain" : "you",
          }),
        );
      if (mode === "priorities")
        NEEDS.forEach(
          (n) => p.needs[n.id] && add("n-" + n.id, n.name, p.needs[n.id]!, { look: "you" }),
        );
      if (mode === "tensions")
        PLANS.forEach((pl) => {
          const r = p.you
            ? { a: s.round1[pl.id], note: "You didn’t give a reason, and you don’t have to." }
            : reply(p.id as PersonId, pl.pieces);
          if (r.a && !isYes(r.a))
            add(
              "p-" + pl.id,
              `${r.a === "cannot" ? "can’t accept" : "needs changes to"} ${pl.name}`,
              r.note,
              {
                look: r.a === "cannot" ? "no" : "open",
                tag: narrow ? undefined : r.a === "cannot" ? "No" : "Only if",
                at: 0.34 + i * 0.09,
              },
            );
        });
      if (mode === "common" && p.needs[top.id])
        add("n-" + top.id, top.name, p.needs[top.id]!, { look: "shared", ring: true });
    }
    return L;
  }, [mode, sel, s, narrow]);

  const nodes: Node[] = useMemo(() => {
    const out: Node[] = [],
      pw = narrow ? 64 : 104,
      X = (f: number) => f * w,
      Y = (f: number) => f * H;
    const person = (p: (typeof all)[number], x: number, y: number) =>
      out.push(
        at(
          p.id,
          "person",
          x,
          y,
          pw,
          92,
          {
            role: p.role,
            thing: p.you ? (s.token ?? "you") : p.id,
            you: p.you,
            dim: !!sel && !links.some((l) => l.id === sel && l.from === p.id),
          },
          { zIndex: 3 },
        ),
      );
    const cols = [0.17, 0.5, 0.83];
    if (mode === "preferences") {
      const seen: Record<string, number> = {};
      PLANS.forEach((p, i) =>
        out.push(
          at(
            "p-" + p.id,
            "plan",
            X(cols[i]!),
            Y(0.47),
            Math.min(190, w * 0.3),
            66,
            { name: p.name, lead: group[0]!.id === p.id },
            { zIndex: 2 },
          ),
        ),
      );
      all.forEach((p) => {
        const i = PLANS.findIndex((x) => x.id === p.order[0]),
          k = (seen[i] = (seen[i] ?? 0) + 1);
        person(
          p,
          X(cols[i]!) + (k > 1 && !narrow ? (k === 2 ? -58 : 58) : 0),
          Y(narrow ? [0.24, 0.7, 0.9][k - 1]! : [0.18, 0.79, 0.79][k - 1]!),
        );
      });
    } else if (mode === "common") {
      out.push(
        at(
          "n-" + top.id,
          "need",
          X(0.5),
          Y(0.48),
          narrow ? 170 : 250,
          narrow ? 130 : 150,
          { name: top.name, big: true, count: top.count },
          { zIndex: 2 },
        ),
      );
      const ring = narrow
        ? [
            [0.17, 0.2],
            [0.83, 0.2],
            [0.17, 0.78],
            [0.83, 0.78],
            [0.5, 0.89],
          ]
        : [
            [0.17, 0.26],
            [0.83, 0.26],
            [0.13, 0.72],
            [0.87, 0.72],
            [0.5, 0.86],
          ];
      all.forEach((p, i) => person(p, X(ring[i]![0]!), Y(ring[i]![1]!)));
    } else {
      all.forEach((p, i) => person(p, X(0.1 + i * 0.2), Y(0.17)));
      if (mode === "priorities")
        NEEDS.forEach((n, i) =>
          out.push(
            at(
              "n-" + n.id,
              "need",
              X(narrow ? 0.16 + i * 0.226 : 0.13 + i * 0.247),
              Y(narrow && i % 2 ? 0.86 : 0.7),
              narrow ? w * 0.29 : Math.min(180, w * 0.22),
              narrow ? 78 : 82,
              { name: n.name },
              { zIndex: 2 },
            ),
          ),
        );
      else
        PLANS.forEach((p, i) =>
          out.push(
            at(
              "p-" + p.id,
              "plan",
              X(cols[i]!),
              Y(0.76),
              Math.min(190, w * 0.3),
              66,
              { name: p.name },
              { zIndex: 2 },
            ),
          ),
        );
    }
    return out;
  }, [mode, w, H, sel, links, narrow]);
  const { nodes: live, onNodesChange } = useGlide(nodes, w);
  const chosen = links.find((l) => l.id === sel),
    m = MODES.find((x) => x.id === mode)!;
  const tied = `Before you, the three plans had the same average. Your order put ${plan(group[0]!.id).name.toLowerCase()} in front.`;
  return (
    <section className="board">
      <div className="head">
        <h1>Five orders, one picture</h1>
        <div className="modes" role="group" aria-label="Choose a view">
          {MODES.map((x) => (
            <button
              key={x.id}
              aria-pressed={mode === x.id}
              onClick={() => {
                setMode(x.id);
                setSel(null);
              }}
            >
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="split">
        <div ref={ref}>
          {w > 0 && (
            <Canvas
              nodes={live}
              edges={links.map((l) => l.e)}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              height={H}
              controls={!narrow}
              label={`${m.name} map`}
              onEdgeClick={(id) => setSel(sel === id ? null : id)}
            />
          )}
        </div>
        <aside className="la-side">
          <p className="line">{m.line}</p>
          {chosen ? (
            <blockquote aria-live="polite">
              <p>{chosen.quote}</p>
              <footer>
                {chosen.who}, {chosen.what}
              </footer>
              <button className="ghost small" onClick={() => setSel(null)}>
                Show everyone
              </button>
            </blockquote>
          ) : (
            <p className="hint">
              Pick a line on the map or in this list to see the reason behind it.
            </p>
          )}
          {mode === "preferences" && !sel && (
            <div className="fact">
              <h2>The group order</h2>
              <ol className="order">
                {group.map((g) => (
                  <li key={g.id}>
                    <b>{plan(g.id).name}</b>
                    <span>average place {g.avg.toFixed(1)}</span>
                  </li>
                ))}
              </ol>
              <p>{tied} It’s an order, not an agreement.</p>
            </div>
          )}
          {mode === "common" && ally && (
            <div className="fact">
              <h2>An unexpected ally</h2>
              <p>
                The {ally.p.role.toLowerCase()} put {plan(ally.p.order[0]!).name.toLowerCase()}{" "}
                first and you didn’t. You both named{" "}
                {ally.both.map((n) => need(n).name.toLowerCase()).join(" and ")}.
              </p>
            </div>
          )}
          {mode === "tensions" && (
            <p className="hint">
              Roles show here only because these people are made up. A real group wouldn’t see who
              said what.
            </p>
          )}
          {mode === "common" && !s.needs.includes(top.id) && (
            <p className="hint">
              You didn’t pick this one, so no line joins you to it. That’s fine.
            </p>
          )}
          <details open={!narrow} key={mode + narrow}>
            <summary>{links.length} connections</summary>
            <ul className="links">
              {links.map((l) => (
                <li key={l.id}>
                  <button
                    aria-pressed={sel === l.id}
                    onClick={() => setSel(sel === l.id ? null : l.id)}
                  >
                    <b>{l.who}</b> {l.what}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </aside>
      </div>
      <div className="la-row end">
        <button className="go" onClick={next}>
          Build a fourth option
        </button>
        <p className="hint">{`${plan(group[0]!.id).name} is in front, and ${PEOPLE.filter((p) => isYes(reply(p.id, plan(group[0]!.id).pieces).a)).length + (isYes(s.round1[group[0]!.id]) ? 1 : 0)} of 5 said they could accept it.`}</p>
      </div>
    </section>
  );
}
