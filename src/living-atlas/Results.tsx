// Screen 6: watch five perspectives become one proposal, then see the counts.
import { useMemo, useRef, useState, type CSSProperties } from "react";
import type { Node } from "@xyflow/react";
import { at, Canvas, edge, Pin, still, sized, tween, useWidth, type Drawn } from "./flow";
import { Pier } from "./art";
import { Person } from "./Reveal";
import { Later } from "./Story";
import {
  ANSWERS,
  groupOrder,
  isYes,
  need,
  NEEDS,
  PEOPLE,
  PIECES,
  plan,
  reply,
  sharedNeeds,
  tally,
  type Answer,
  type PlanId,
  type State,
} from "./data";

const nodeTypes = {
  person: Person,
  need: ({ data }: Drawn) => (
    <div className={"needbox" + (data.dim ? " dim" : "")} style={{ opacity: data.fade }}>
      <Pin />
      <b>{data.name}</b>
    </div>
  ),
  idea: ({ data }: Drawn) => (
    <div className={`idea ${data.from}${data.dim ? " dim" : ""}`} style={{ opacity: data.fade }}>
      <Pin />
      {data.name}
    </div>
  ),
  card: ({ data }: Drawn) => (
    <div
      className="final"
      style={{ opacity: data.fade, transform: `scale(${0.7 + 0.3 * data.fade})` }}
    >
      <Pin />
      <Pier pieces={data.pieces} title={"The pier as the group rebuilt it"} />
      <b>{data.name}</b>
    </div>
  ),
};
const STOPS = ["Five perspectives", "What they need", "Which ideas help", "One new proposal"];
const mix = (k: number[], t: number) => {
  const i = Math.min(k.length - 2, Math.floor(t)),
    f = t - i,
    e = f * f * (3 - 2 * f);
  return k[i]! + (k[i + 1]! - k[i]!) * e;
};
type Tab = "mine" | "other" | "concerns" | "later";

export default function Results({
  s,
  reopen,
  again,
}: {
  s: State;
  reopen: () => void;
  again: () => void;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [t, setT] = useState(0),
    [tab, setTab] = useState<Tab>("mine"),
    run = useRef<{ stop: () => void } | null>(null);
  const v = s.versions[s.versions.length - 1]!,
    after = tally(v.pieces, v.you);
  const lead = groupOrder([...PEOPLE.map((p) => p.order), s.order])[0]!.id,
    before = tally(plan(lead).pieces, s.round1[lead]);
  const go = (to: number) => {
    run.current?.stop();
    if (still()) return setT(to);
    run.current = tween(t, to, 380, setT);
  };
  const all = [
    ...PEOPLE.map((p) => ({
      id: p.id as string,
      role: p.role,
      thing: p.id as string,
      first: p.order[0]!,
      needs: Object.keys(p.needs),
    })),
    {
      id: "you",
      role: "You",
      thing: (s.token ?? "you") as string,
      first: s.order[0]!,
      needs: s.needs as string[],
    },
  ];
  const used = NEEDS.filter((n) => all.some((p) => p.needs.includes(n.id)));
  const mine = tab === "mine" && t > 0.3 && t < 2.9;
  const myPieces = v.pieces.filter((p) => PIECES[p].needs.some((n) => s.needs.includes(n)));
  const narrow = w < 560,
    H = narrow ? 540 : 560;
  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = [],
      X = (f: number) => f * w,
      Y = (f: number) => f * H,
      pw = narrow ? 64 : 110;
    const pent = narrow
      ? [
          [0.2, 0.2],
          [0.8, 0.2],
          [0.18, 0.72],
          [0.82, 0.72],
          [0.5, 0.46],
        ]
      : [
          [0.2, 0.2],
          [0.8, 0.22],
          [0.14, 0.76],
          [0.86, 0.76],
          [0.5, 0.5],
        ];
    const slot = [0, 1, 3, 4, 2];
    all.forEach((p, i) =>
      nodes.push(
        at(
          p.id,
          "person",
          mix(
            [
              X(pent[i]![0]!),
              X(0.1 + slot[i]! * 0.2),
              X(0.1 + slot[i]! * 0.2),
              X(0.1 + slot[i]! * 0.2),
            ],
            t,
          ),
          mix([Y(pent[i]![1]!), 58, 58, 58], t),
          pw,
          100,
          {
            role: p.role,
            thing: p.thing,
            you: p.id === "you",
            sub: narrow ? plan(p.first).short : plan(p.first).name,
            subFade: Math.max(0, 1 - t * 2.5),
          },
          { zIndex: 4 },
        ),
      ),
    );
    const nf = mix([0, 1, 1, 0], t),
      nw = narrow ? w * 0.235 : Math.min(180, w * 0.22);
    used.forEach((n, i) =>
      nodes.push(
        at(
          "n-" + n.id,
          "need",
          X((i + 0.5) / used.length),
          mix([Y(0.5), Y(0.5), Y(0.45), Y(0.52)], t),
          nw,
          narrow ? 92 : 74,
          { name: n.name, fade: nf, dim: mine && !s.needs.includes(n.id) },
          { zIndex: 2, hidden: nf < 0.02 },
        ),
      ),
    );
    const pf = mix([0, 0, 1, 0], t),
      per = narrow ? 3 : Math.min(v.pieces.length, w > 700 ? 6 : 4),
      iw = Math.min(150, w / per - 8),
      cardY = narrow ? 0.62 : 0.6;
    v.pieces.forEach((p, i) => {
      const r = Math.floor(i / per),
        inRow = Math.min(per, v.pieces.length - r * per);
      nodes.push(
        at(
          "i-" + p,
          "idea",
          mix([X(0.5), X(0.5), X(((i % per) + 0.5) / inRow), X(0.5)], t),
          mix([H, H, Y(narrow ? 0.72 : 0.78) + r * 58, Y(cardY)], t),
          iw,
          50,
          {
            name: PIECES[p].name,
            from: PIECES[p].from,
            fade: pf,
            dim: mine && !myPieces.includes(p),
          },
          { zIndex: 3, hidden: pf < 0.02 },
        ),
      );
    });
    const cf = mix([0, 0, 0, 1], t),
      cw = Math.min(440, w - 24);
    nodes.push(
      at(
        "card",
        "card",
        X(0.5),
        Y(cardY),
        cw,
        cw / 2 + 58,
        { pieces: v.pieces, name: v.name, fade: cf },
        { zIndex: 3, hidden: cf < 0.02 },
      ),
    );
    const edges = [
      ...all.flatMap((p) =>
        p.needs.map((n) =>
          edge(`${p.id}-${n}`, p.id, "n-" + n, {
            look: "you",
            fade: nf,
            dim: mine && p.id !== "you",
          }),
        ),
      ),
      ...v.pieces.flatMap((p) =>
        PIECES[p].needs
          .filter((n) => used.some((u) => u.id === n))
          .map((n) =>
            edge(`${n}-${p}`, "n-" + n, "i-" + p, {
              look: "morph",
              fade: pf,
              dim: mine && !s.needs.includes(n),
            }),
          ),
      ),
      ...all.map((p) => edge("c-" + p.id, p.id, "card", { look: "morph", fade: cf })),
    ];
    return { nodes, edges };
  }, [t, w, H, narrow, tab, v]);
  const measured = useRef<Record<string, { width?: number; height?: number }>>({});
  const [, bump] = useState(0);
  const live = nodes.map((n) => ({ ...n, ...sized(measured.current[n.id]) }));

  const rows: { label: string; r: ReturnType<typeof tally> }[] = [
    { label: `${plan(lead).name}, first in the group order`, r: before },
    ...s.versions.map((x) => ({
      label: s.versions.length > 1 ? `${x.name}, version ${x.n}` : x.name,
      r: tally(x.pieces, x.you),
    })),
  ];
  const shared = sharedNeeds(s.needs).filter((n) => n.count > 1).length;
  const swaps = (["homes", "park", "trade"] as PlanId[]).map((p) => {
    const c = PEOPLE.filter((x) => isYes(reply(x.id, plan(p).pieces).a)).length;
    return { p, c };
  });
  const delta = after.yes - before.yes;
  return (
    <section className="board results">
      <div className="head">
        <div>
          <h1>
            {delta > 0
              ? `${after.yes} of 5 can accept this. It was ${before.yes}.`
              : delta === 0
                ? `Still ${after.yes} of 5. The plan changed, the count didn’t.`
                : `${after.yes} of 5, down from ${before.yes}.`}
          </h1>
          <p className="lead">
            {after.waiting
              ? "You haven’t answered this version, so you’re counted as waiting."
              : after.no
                ? "It isn’t settled. What’s still in the way is listed below."
                : "Everyone answered this exact version."}
          </p>
        </div>
      </div>
      <div className="dna" ref={ref}>
        {w > 0 && (
          <Canvas
            nodes={live}
            edges={edges}
            nodeTypes={nodeTypes}
            height={H}
            label="How the proposal formed"
            onNodesChange={(c) => {
              let hit = false;
              for (const x of c)
                if (x.type === "dimensions" && x.dimensions) {
                  measured.current[x.id] = x.dimensions;
                  hit = true;
                }
              if (hit) bump((n) => n + 1);
            }}
          />
        )}
        <div className="scrub">
          <input
            type="range"
            id="scrub"
            min={0}
            max={3}
            step={0.01}
            value={t}
            aria-label="How the proposal formed"
            aria-valuetext={STOPS[Math.round(t)]}
            onChange={(e) => {
              run.current?.stop();
              setT(+e.target.value);
            }}
            onKeyDown={(e) => {
              const d =
                e.key === "ArrowRight" || e.key === "ArrowUp"
                  ? 1
                  : e.key === "ArrowLeft" || e.key === "ArrowDown"
                    ? -1
                    : 0;
              if (d) {
                e.preventDefault();
                go(Math.max(0, Math.min(3, Math.round(t) + d)));
              }
            }}
            style={{ "--p": `${(t / 3) * 100}%` } as CSSProperties}
          />
          <div className="stops">
            {STOPS.map((n, i) => (
              <button key={n} aria-pressed={Math.round(t) === i} onClick={() => go(i)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <p className="hint center">
          Drag the slider to watch five perspectives become a proposal none of them started with.
        </p>
      </div>
      <Later pieces={v.pieces} name={v.name} />
      <div className="twocol">
        <div>
          <h2>Who can accept what</h2>
          {rows.map(({ label, r }, i) => (
            <div className="la-tally" key={i}>
              <p>
                <span>{label}</span>
                <b>{r.yes} of 5</b>
              </p>
              <div
                className="la-seats"
                role="img"
                aria-label={
                  ANSWERS.map((a) => `${a.name} ${r.by[a.id]}`).join(", ") +
                  `, not answered ${r.waiting}`
                }
              >
                {ANSWERS.flatMap((a) =>
                  [...Array(r.by[a.id])].map((_, k) => (
                    <span key={a.id + k} className={a.id}>
                      {a.name}
                    </span>
                  )),
                )}
                {r.waiting > 0 && <span className="la-wait">No answer</span>}
              </div>
            </div>
          ))}
          <dl className="nums">
            <div>
              <dt>Open concerns</dt>
              <dd>
                {before.no} <i>then</i> {after.no}
              </dd>
            </div>
            <div>
              <dt>Needs shared by two or more</dt>
              <dd>{shared}</dd>
            </div>
            <div>
              <dt>Versions asked about</dt>
              <dd>{s.versions.length}</dd>
            </div>
          </dl>
        </div>
        <div>
          <div className="modes" role="group" aria-label="Look closer">
            {(
              [
                ["mine", "My contribution"],
                ["other", "Other outcomes"],
                ["concerns", "Remaining concerns"],
                ["later", "In 30 days"],
              ] as [Tab, string][]
            ).map(([k, n]) => (
              <button
                key={k}
                aria-pressed={tab === k}
                onClick={() => {
                  setTab(k);
                  if (k === "mine") go(2);
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="tabbody" aria-live="polite">
            {tab === "mine" &&
              (s.needs.length ? (
                <>
                  <p>
                    {myPieces.length} of the {v.pieces.length} ideas in this proposal speak to
                    something you said matters:
                  </p>
                  <ul>
                    {s.needs.map((n) => (
                      <li key={n}>
                        <b>{need(n).name}.</b>{" "}
                        {v.pieces
                          .filter((p) => PIECES[p].needs.includes(n))
                          .map((p) => PIECES[p].name)
                          .join(", ") || "Nothing in this version."}
                      </li>
                    ))}
                  </ul>
                  <p>Your order also put {plan(lead).name.toLowerCase()} in front in round one.</p>
                </>
              ) : (
                <p>
                  You skipped the question about reasons, so no lines lead from you. Your order did
                  put {plan(lead).name.toLowerCase()} in front in round one.
                </p>
              ))}
            {tab === "other" && (
              <>
                <p>
                  Before you ranked, the three plans were level. Whichever you put first would have
                  led.
                </p>
                <ul>
                  {swaps.map((x) => (
                    <li key={x.p}>
                      <b>
                        {plan(x.p).name}
                        {x.p === lead ? " (yours)" : ""}.
                      </b>{" "}
                      {x.c} of the other 4 could accept it.
                    </li>
                  ))}
                </ul>
              </>
            )}
            {tab === "concerns" &&
              (after.concerns.length ? (
                <>
                  <ul className="concerns">
                    {after.concerns.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                  <p>
                    Someone still has to answer each of these in writing before the decision closes.
                  </p>
                </>
              ) : (
                <p>
                  {after.waiting
                    ? "The other four raised none. You haven’t answered yet."
                    : "Nobody raised one for this version. Change the plan and everyone gets asked again."}
                </p>
              ))}
            {tab === "later" && (
              <>
                <p>In 30 days, everyone would get three questions:</p>
                <ul>
                  <li>Did what we agreed to happen?</li>
                  <li>Can you still live with it?</li>
                  <li>What changed that we didn’t expect?</li>
                </ul>
                <p className="hint">This prototype doesn’t set a reminder or save your answers.</p>
              </>
            )}
          </div>
          <div className="la-row">
            <button className="go" onClick={reopen}>
              Reopen this decision
            </button>
            <button className="ghost" onClick={again}>
              Start over
            </button>
          </div>
        </div>
      </div>
      <details className="how">
        <summary>How we counted this</summary>
        <ul>
          <li>
            <b>The group order</b> averages the place each plan was given. The lowest average leads,
            and a tie goes to the plan with more first choices. This is the rule the Community Atlas
            uses now.
          </li>
          <li>
            <b>“Can accept”</b> adds up Support and Accept. Needs changes and Cannot accept don’t
            count, and a blank is never a yes.
          </li>
          <li>
            <b>Each count belongs to one version.</b> Change the plan and everyone is asked again.
          </li>
          <li>
            <b>The other four answer from rules we wrote.</b> These numbers show how the method
            works. They don’t show what real people would say.
          </li>
        </ul>
      </details>
    </section>
  );
}
