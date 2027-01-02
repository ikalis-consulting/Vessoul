import { useMemo, useRef, useState } from "react";
import { at, Canvas, edge, Pin, still, useGlide, useWidth, type Drawn } from "./flow";
import { Green, Pier, School } from "./art";
import { PLANS } from "./data";
import { Thing } from "./scene";

type Q = "pier" | "bell" | "green";
const QUESTIONS: Record<
  Q,
  {
    name: string;
    place: string;
    ask: string;
    mins: number;
    story: string;
    topics: string[];
    color: string;
  }
> = {
  pier: {
    name: "The Waterfront",
    place: "Lowtide, a made-up town",
    ask: "What should we build?",
    mins: 3,
    topics: ["housing", "environment", "resources"],
    color: "cobalt",
    story:
      "The last ferry left years ago, and now the pier has to become something. Five people each leave one thing on the bench. One of them is you.",
  },
  bell: {
    name: "The School Bell",
    place: "Education",
    ask: "When should school begin?",
    mins: 3,
    topics: ["education", "transport"],
    color: "amber",
    story:
      "Later starts help tired teenagers. They also move every bus, practice and shift that follows.",
  },
  green: {
    name: "The Last Green Space",
    place: "Urban development",
    ask: "What should we preserve?",
    mins: 5,
    topics: ["environment", "housing", "resources"],
    color: "sage",
    story:
      "One empty lot, the last with trees on it. Neighbors want it left alone, and the block needs almost everything else.",
  },
};
const TOPICS: Record<string, string> = {
  housing: "Housing",
  transport: "Transportation",
  education: "Education",
  environment: "Environment",
  resources: "Community resources",
};
const Art = ({ q }: { q: Q }) =>
  q === "pier" ? (
    <Pier pieces={["homes", "shops", "path", "dock", "garden"]} />
  ) : q === "bell" ? (
    <School />
  ) : (
    <Green />
  );

const nodeTypes = {
  topic: ({ data }: Drawn) => (
    <div className={`topic${data.dim ? " dim" : ""}`}>
      <Pin />
      {data.label}
    </div>
  ),
  world: ({ data }: Drawn) => (
    <button
      type="button"
      className={`world ${data.color}${data.dim ? " dim" : ""}`}
      aria-pressed={data.on}
      onClick={data.pick}
    >
      <Pin />
      <span className="globe">
        <Art q={data.q} />
      </span>
      <b>{data.name}</b>
    </button>
  ),
  branch: ({ data }: Drawn) => (
    <div className="branch">
      <Pin />
      {data.label}
    </div>
  ),
  sealed: ({ data }: Drawn) => (
    <div className={`sealed${data.you ? " la-you" : ""}`}>
      <Pin />
      <Thing id={data.you ? "you" : "parcel"} />
    </div>
  ),
};

export default function Home({ play, resume }: { play: () => void; resume: boolean }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [focus, setFocus] = useState<Q | null>(null);
  const [open, setOpen] = useState<Q | null>(null);
  const cards = useRef<HTMLElement>(null);
  const narrow = w < 560,
    H = narrow ? 470 : 600;
  const nodes = useMemo(() => {
    const spot = (x: number, y: number) => [x * w, y * H] as const;
    const D = narrow ? 118 : 168,
      mine = (q: Q) => focus === q,
      dim = (q: Q) => !!focus && focus !== q;
    const world = (q: Q, x: number, y: number) => {
      const [cx, cy] = focus === q ? spot(0.5, narrow ? 0.38 : 0.36) : spot(x, y),
        d = mine(q) ? D * 1.25 : focus ? D * 0.62 : D;
      return at(
        "q-" + q,
        "world",
        cx,
        cy,
        d,
        d + 30,
        {
          q,
          name: QUESTIONS[q].name,
          color: QUESTIONS[q].color,
          on: mine(q),
          dim: dim(q),
          pick: () => setFocus(mine(q) ? null : q),
        },
        { draggable: !narrow, zIndex: 3 },
      );
    };
    const topic = (t: string, x: number, y: number, tw: number) =>
      at(
        "t-" + t,
        "topic",
        ...spot(x, y),
        tw,
        36,
        {
          label: narrow && focus && t === "resources" ? "Resources" : TOPICS[t],
          dim: focus && !QUESTIONS[focus].topics.includes(t),
        },
        { draggable: !narrow, zIndex: 2 },
      );
    const away = !!focus;
    const list =
      narrow && focus
        ? [
            world(focus, 0.5, 0.36),
            ...QUESTIONS[focus].topics.map((t, i, a) =>
              topic(
                t,
                a.length === 2 ? [0.25, 0.72][i]! : [0.15, 0.48, 0.82][i]!,
                0.05,
                t === "resources" ? 92 : t === "housing" ? 84 : 112,
              ),
            ),
          ]
        : [
            world("pier", 0.36, 0.33),
            world("bell", away ? 0.12 : 0.78, away ? 0.16 : 0.24),
            world("green", away ? 0.88 : 0.68, away ? 0.16 : 0.72),
            topic("housing", narrow ? 0.15 : 0.12, away ? 0.4 : narrow ? 0.55 : 0.62, 92),
            topic("education", narrow ? 0.84 : 0.88, away ? 0.42 : 0.5, 100),
            topic("environment", narrow ? 0.34 : 0.36, away ? 0.05 : narrow ? 0.7 : 0.66, 116),
            topic("transport", narrow ? 0.62 : 0.56, away ? 0.05 : 0.06, 130),
            topic("resources", narrow ? 0.29 : 0.24, away ? 0.51 : 0.88, narrow ? 168 : 172),
          ];
    if (focus === "pier") {
      PLANS.forEach((p, i) =>
        list.push(
          at(
            "b-" + p.id,
            "branch",
            ...spot([0.18, 0.5, 0.82][i]!, narrow ? 0.73 : 0.72),
            Math.min(170, w * 0.3),
            48,
            { label: narrow ? p.short : p.name },
            { zIndex: 2 },
          ),
        ),
      );
      [0, 1, 2, 3, 4].forEach((i) =>
        list.push(
          at(
            "s-" + i,
            "sealed",
            ...spot(0.18 + i * 0.16, 0.91),
            44,
            44,
            { you: i === 2 },
            { zIndex: 2 },
          ),
        ),
      );
    }
    return list;
  }, [w, focus, narrow, H]);
  const edges = useMemo(() => {
    const e = (Object.keys(QUESTIONS) as Q[])
      .filter((q) => !focus || q === focus)
      .flatMap((q) =>
        QUESTIONS[q].topics.map((t) => edge(`${q}-${t}`, "q-" + q, "t-" + t, { flat: true })),
      );
    if (focus === "pier")
      PLANS.forEach((p) => {
        e.push(edge("b" + p.id, "q-pier", "b-" + p.id, { look: "you" }));
        [0, 1, 2, 3, 4].forEach((i) =>
          e.push(edge(p.id + i, "b-" + p.id, "s-" + i, { flat: true, dim: true })),
        );
      });
    return e;
  }, [focus]);
  const { nodes: live, onNodesChange } = useGlide(nodes, w);
  const f = focus && QUESTIONS[focus];
  return (
    <main>
      <section className="la-hero">
        <div className="say">
          <h1>What happens when we disagree?</h1>
          <p className="lead">
            Discover how different perspectives can become decisions people are willing to support.
          </p>
          <div className="la-row">
            <button className="go" onClick={play}>
              {resume ? "Continue the story" : "Play the Waterfront"}
            </button>
            <button
              className="ghost"
              onClick={() => {
                setFocus("pier");
                ref.current?.scrollIntoView({
                  behavior: still() ? "auto" : "smooth",
                  block: "nearest",
                });
              }}
            >
              Explore the Atlas
            </button>
          </div>
        </div>
        <div ref={ref} className="sky">
          {w > 0 && (
            <Canvas
              nodes={live}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              height={H}
              drag={!narrow}
              label="Community questions and the topics they touch"
            />
          )}
          <div className="caption" aria-live="polite">
            {f ? (
              <>
                <p>
                  <b>{f.ask}</b>{" "}
                  {focus === "pier"
                    ? "Three plans and five people. Four have left parcels, and they stay wrapped until you’ve answered."
                    : f.story}
                </p>
                <div className="la-row">
                  {focus === "pier" ? (
                    <button className="go small" onClick={play}>
                      Play this one
                    </button>
                  ) : (
                    <span className="la-note">Not playable yet</span>
                  )}
                  <button className="ghost small" onClick={() => setFocus(null)}>
                    Back to all questions
                  </button>
                </div>
              </>
            ) : (
              <p>Every circle is a question. Pick one to open it.</p>
            )}
          </div>
        </div>
      </section>
      <section className="cards" ref={cards} id="challenges">
        <h2>Choose a challenge</h2>
        <div className="deck">
          {(Object.keys(QUESTIONS) as Q[]).map((q) => {
            const c = QUESTIONS[q],
              is = open === q;
            return (
              <article key={q} className={`card ${c.color}`}>
                <div className="pic">
                  <Art q={q} />
                </div>
                <div className="la-in">
                  <h3>{c.name}</h3>
                  <p className="la-ask">{c.ask}</p>
                  <p className="meta">
                    {c.place}
                    {q === "pier" ? "" : `, ${c.mins} minutes`}
                  </p>
                  {is && (
                    <p className="story" id={"story-" + q}>
                      {c.story}
                    </p>
                  )}
                  <div className="la-row">
                    {q === "pier" ? (
                      <button className="go small" onClick={play}>
                        {resume ? "Continue" : "Play"}
                      </button>
                    ) : (
                      <span className="la-note">Not playable yet</span>
                    )}
                    <button
                      className="ghost small"
                      aria-expanded={is}
                      aria-controls={"story-" + q}
                      onClick={() => setOpen(is ? null : q)}
                    >
                      {is ? "Close the story" : "Read the story"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
