// Screen 5: take the three plans apart and build one nobody suggested.
import { useMemo, useRef, useState } from "react";
import type { Node } from "@xyflow/react";
import { at, Canvas, edge, Pin, useGlide, useWidth, type Drawn } from "./flow";
import { Pier } from "./art";
import { Person } from "./Reveal";
import { Choice } from "./Steps";
import {
  BUDGET,
  groupOrder,
  NEEDS,
  PEOPLE,
  PIECES,
  plan,
  PLANS,
  samePlan,
  SPACE,
  tally,
  totals,
  type Answer,
  type PieceId,
  type State,
} from "./data";

const nodeTypes = {
  person: Person,
  tray: ({ data }: Drawn) => (
    <div className="tray">
      <Pin />
      <b>{data.name}</b>
    </div>
  ),
  ghost: () => (
    <div className="ghostslot">
      <Pin />
    </div>
  ),
  morph: ({ data }: Drawn) => (
    <div className={`morph${data.over ? " over" : ""}`}>
      <Pin />
      <p>
        {data.pieces.length === 0 &&
          (data.touch ? "Press Add on the ideas below" : "Drag ideas here, or press Add")}
      </p>
      <Pier pieces={data.pieces} title={data.alt} />
    </div>
  ),
  piece: ({ data }: Drawn) => (
    <div className={`piece ${data.from}${data.inn ? " inn" : ""}${data.drag ? " can" : ""}`}>
      <Pin />
      <span>
        <b>{data.name}</b>
        <small>{data.size}</small>
      </span>
      <button
        className="nodrag"
        aria-label={`${data.inn ? "Remove" : "Add"} ${data.name}`}
        onClick={data.flip}
      >
        {data.inn ? "Remove" : "Add"}
      </button>
    </div>
  ),
};
const size = (p: PieceId) =>
  `${PIECES[p].plots ? `${PIECES[p].plots} space` : "no space"}, ${PIECES[p].cost ? `${PIECES[p].cost} cost` : "pays for itself"}`;

export default function Studio({
  s,
  set,
  next,
}: {
  s: State;
  set: (p: Partial<State>) => void;
  next: () => void;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [over, setOver] = useState(false),
    [said, say] = useState("");
  const past = useRef<PieceId[][]>([]);
  const narrow = w < 620,
    t = totals(s.pieces),
    tight = [
      t.plots > SPACE && `${t.plots - SPACE} too much space`,
      t.cost > BUDGET && `${t.cost - BUDGET} over budget`,
    ]
      .filter(Boolean)
      .join(" and ");
  const copy = samePlan(s.pieces);
  const asked = s.open ? s.versions[s.versions.length - 1] : undefined;
  const change = (pieces: PieceId[], msg: string) => {
    past.current.push(s.pieces);
    set({ pieces, open: false });
    say(msg + (s.open ? " The answers were for the last version, so they’re cleared." : ""));
  };
  const flip = (id: PieceId) =>
    s.pieces.includes(id)
      ? change(
          s.pieces.filter((p) => p !== id),
          `${PIECES[id].name} removed.`,
        )
      : change([...s.pieces, id], `${PIECES[id].name} added.`);

  const G = useMemo(() => {
    const row = 58,
      head = 34,
      trayH = head + 3 * row + 8;
    if (narrow) {
      const cols = 1,
        mw = w - 16,
        sceneH = Math.round(mw * 0.46),
        mh = sceneH + Math.max(1, Math.ceil(s.pieces.length / cols)) * row + 14,
        top = 108;
      return {
        H: top + mh + 20 + 3 * (trayH + 10),
        tray: (i: number) => ({ x: 8, y: top + mh + 20 + i * (trayH + 10), w: w - 16, h: trayH }),
        morph: { x: 8, y: top, w: mw, h: mh },
        sceneH,
        cols,
        row,
        head,
        person: (i: number) => [w * (0.1 + i * 0.2), 52] as const,
      };
    }
    const tw = 252,
      x = tw + 40,
      mw = w - x - 12,
      cols = mw > 440 ? 2 : 1,
      sceneH = Math.round(Math.min(mw * 0.5, 230)),
      H = Math.max(
        3 * trayH + 2 * 12 + 24,
        130 + Math.ceil(s.pieces.length / cols) * row + 20 + sceneH,
      );
    return {
      H,
      tray: (i: number) => ({ x: 12, y: 12 + i * (trayH + 12), w: tw, h: trayH }),
      morph: { x, y: 118, w: mw, h: H - 130 },
      sceneH,
      cols,
      row,
      head,
      person: (i: number) => [x + mw * (0.1 + i * 0.2), 58] as const,
    };
  }, [w, narrow, s.pieces.length]);
  const nodes: Node[] = useMemo(() => {
    const out: Node[] = [],
      box = (
        id: string,
        type: string,
        x: number,
        y: number,
        bw: number,
        h: number,
        data: object,
        extra: Partial<Node> = {},
      ) => out.push(at(id, type, x + bw / 2, y + h / 2, bw, h, data, extra));
    box(
      "morph",
      "morph",
      G.morph.x,
      G.morph.y,
      G.morph.w,
      G.morph.h,
      {
        pieces: s.pieces,
        over,
        touch: narrow,
        alt: s.pieces.length
          ? `The pier with ${s.pieces.map((p) => PIECES[p].name.toLowerCase()).join(", ")}`
          : "An empty pier",
      },
      { zIndex: 0 },
    );
    PLANS.forEach((p, i) => {
      const T = G.tray(i);
      box("tray-" + p.id, "tray", T.x, T.y, T.w, T.h, { name: p.name }, { zIndex: 0 });
      p.pieces.forEach((id, k) => {
        const home = { x: T.x + 8, y: T.y + G.head + k * G.row, w: T.w - 16 },
          n = s.pieces.indexOf(id),
          inn = n >= 0,
          cw = (G.morph.w - 16 - (G.cols - 1) * 8) / G.cols;
        if (inn) box("g-" + id, "ghost", home.x, home.y, home.w, 50, {}, { zIndex: 1 });
        const c = inn
          ? {
              x: G.morph.x + 8 + (n % G.cols) * (cw + 8),
              y: G.morph.y + 10 + Math.floor(n / G.cols) * G.row,
              w: cw,
            }
          : home;
        box(
          id,
          "piece",
          c.x,
          c.y,
          c.w,
          50,
          {
            name: PIECES[id].name,
            size: size(id),
            from: p.id,
            inn,
            drag: !narrow,
            flip: () => flip(id),
          },
          { zIndex: 4, draggable: !narrow },
        );
      });
    });
    [...PEOPLE.slice(0, 2), null, ...PEOPLE.slice(2)].forEach((p, i) => {
      const [x, y] = G.person(i);
      out.push(
        at(
          p ? p.id : "you",
          "person",
          x,
          y,
          narrow ? 64 : 96,
          92,
          p ? { role: p.role, thing: p.id } : { role: "You", thing: s.token ?? "you", you: true },
          { zIndex: 3 },
        ),
      );
    });
    return out;
  }, [G, s.pieces, s.open, over, narrow, w]);
  const asks = (p: PieceId) => [
    ...PIECES[p].askedBy.map((x) => x as string),
    ...(PIECES[p].needs.some((n) => s.needs.includes(n)) ? ["you"] : []),
  ];
  const edges = s.pieces.flatMap((p) =>
    asks(p).map((who) => edge(`${who}-${p}`, who, p, { look: who === "you" ? "you" : "morph" }, 1)),
  );
  const { nodes: live, onNodesChange, settle } = useGlide(nodes, w);
  const inside = (n: Node) => {
    const cx = n.position.x + (n.width ?? 0) / 2,
      cy = n.position.y + 25,
      m = G.morph;
    return cx > m.x && cx < m.x + m.w && cy > m.y && cy < m.y + m.h;
  };
  const drop = (n: Node) => {
    setOver(false);
    const id = n.id as PieceId;
    if (!(id in PIECES)) return;
    if (inside(n) !== s.pieces.includes(id)) flip(id);
    else settle();
  };
  const lead = groupOrder([...PEOPLE.map((p) => p.order), s.order])[0]!.id;
  const blocked =
    s.pieces.length < 2
      ? "Add at least two ideas first."
      : copy
        ? `This is ${copy.name.toLowerCase()} exactly as it was. Change something first.`
        : tight
          ? `This plan has ${tight}. Take something out first.`
          : "";
  const ask = () => {
    if (blocked) {
      say(blocked);
      return;
    }
    set({
      versions: [
        ...s.versions,
        { n: s.versions.length + 1, name: s.name.trim() || "The fourth option", pieces: s.pieces },
      ],
      open: true,
    });
    say(`Version ${s.versions.length + 1} sent to everyone.`);
  };
  const answer = (a: Answer) =>
    set({
      versions: s.versions.map((v, i) => (i === s.versions.length - 1 ? { ...v, you: a } : v)),
    });
  const r = asked && tally(asked.pieces, asked.you);
  const speaks = NEEDS.filter((n) => s.pieces.some((p) => PIECES[p].needs.includes(n.id)));
  const Meter = ({ name, v, max }: { name: string; v: number; max: number }) => (
    <div className={"meter" + (v > max ? " bad" : "")}>
      <span>{name}</span>
      <b>
        {v} of {max}
      </b>
      <i aria-hidden>
        {[...Array(Math.max(max, v))].map((_, i) => (
          <em key={i} className={i < v ? (i >= max ? "x" : "f") : ""} />
        ))}
      </i>
    </div>
  );
  return (
    <section className="board studio">
      <div className="head">
        <div>
          <h1>Morph Studio</h1>
          <p className="lead">
            Take the three plans apart. Combine what works into one nobody suggested.
          </p>
        </div>
        <div className="la-row tools">
          <button
            className="ghost small"
            disabled={!past.current.length}
            onClick={() => {
              const p = past.current.pop();
              if (p) {
                set({ pieces: p, open: false });
                say("Undone.");
              }
            }}
          >
            Undo
          </button>
          <button
            className="ghost small"
            onClick={() => change([...plan(lead).pieces], `Started from ${plan(lead).name}.`)}
          >
            Start from {plan(lead).short.toLowerCase()}
          </button>
        </div>
      </div>
      <div className="split">
        <div ref={ref}>
          {w > 0 && (
            <Canvas
              nodes={live}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              height={G.H}
              drag={!narrow}
              label="Morph canvas"
              onNodeDrag={(n) => {
                const v = inside(n) && !s.pieces.includes(n.id as PieceId);
                if (v !== over) setOver(v);
              }}
              onNodeDragStop={drop}
            />
          )}
        </div>
        <aside className="la-side">
          <label className="la-name">
            Name your Morph
            <input
              id="morph-name"
              value={s.name}
              maxLength={48}
              placeholder="The fourth option"
              onChange={(e) => set({ name: e.target.value })}
            />
          </label>
          <Meter name="Space" v={t.plots} max={SPACE} />
          <Meter name="Budget" v={t.cost} max={BUDGET} />
          <div className="fact">
            <h2>Needs it speaks to</h2>
            <p>
              {speaks.length ? speaks.map((n) => n.name).join(". ") + "." : "None yet."}{" "}
              {s.pieces.length > 0 &&
                !s.pieces.includes("marsh") &&
                "Nobody has asked about storm flooding."}
            </p>
          </div>
          {!asked && (
            <>
              <p className="hint">
                {s.versions.length
                  ? `You changed the plan, so answers to version ${s.versions.length} don’t count here.`
                  : "Nobody has answered yet. A line shows an idea someone asked for, not a yes."}
              </p>
              <button className="go askbtn" aria-disabled={!!blocked} onClick={ask}>
                Ask everyone{s.versions.length ? " again" : ""}
              </button>
              {blocked && <p className="hint">{blocked}</p>}
            </>
          )}
          {asked && r && (
            <div className="asked">
              <h2>Version {asked.n}</h2>
              <p className="la-big" aria-live="polite">
                <b>{r.yes} of 5</b> can accept it{r.waiting ? ". You haven’t answered." : "."}
              </p>
              {r.concerns.length > 0 && (
                <ul className="concerns">
                  {r.concerns.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
              <fieldset>
                <legend>Can you live with it?</legend>
                <Choice name={"v" + asked.n} value={asked.you} onPick={answer} />
              </fieldset>
              <button className="go" onClick={next}>
                See what changed
              </button>
              <p className="hint">Or keep editing, then ask again.</p>
            </div>
          )}
        </aside>
      </div>
      <p className="sr" aria-live="polite">
        {said}
      </p>
      {narrow && !asked && (
        <div className="bar">
          <span>
            <b>{s.pieces.length} ideas</b> space {t.plots}/{SPACE}, budget {t.cost}/{BUDGET}
            {blocked && s.pieces.length > 0 && <em>{blocked}</em>}
          </span>
          <button
            className="go small"
            aria-disabled={!!blocked}
            onClick={() => {
              ask();
              if (!blocked)
                requestAnimationFrame(() =>
                  document.querySelector(".studio .asked")?.scrollIntoView({ block: "start" }),
                );
            }}
          >
            Ask everyone{s.versions.length ? " again" : ""}
          </button>
        </div>
      )}
    </section>
  );
}
