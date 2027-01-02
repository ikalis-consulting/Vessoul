// The story screens: the opening, one day on the pier, and the same day a year later.
import { useMemo, useState } from "react";
import type { Node } from "@xyflow/react";
import { at, Canvas, edge, useGlide, useWidth } from "./flow";
import { Person } from "./Reveal";
import { OldPier, SKY, Thing } from "./scene";
import { Pier } from "./art";
import { PEOPLE, type PersonId, type PieceId, type State } from "./data";
import { CLUES, DAY, later, OPENING, TOKENS } from "./story";

type P = { s: State; set: (p: Partial<State>) => void; next: () => void };
const role = (id: PersonId) => PEOPLE.find((p) => p.id === id)!.role;

export function Opening({ s, set, next }: P) {
  const [i, setI] = useState(0),
    o = OPENING[i]!,
    last = i === 2;
  return (
    <section className={"tale " + o.hour}>
      <div className="shot">
        <OldPier
          hour={o.hour}
          cast={i === 0 ? "ferry" : i === 1 ? "empty" : "bench"}
          alt={
            [
              "A ferry leaving an old pier at dusk",
              "The empty pier at noon, with one person standing at the far end",
              "Four wrapped parcels on the bench",
            ][i]!
          }
        />
      </div>
      <div className="words" aria-live="polite">
        <h1>{o.title}</h1>
        <p className="lead">{o.text}</p>
        {last && (
          <fieldset className="leave">
            <legend className="sr">What do you leave?</legend>
            {TOKENS.map((t) => (
              <label key={t.id}>
                <input
                  type="radio"
                  name="token"
                  id={"token-" + t.id}
                  checked={s.token === t.id}
                  onChange={() => set({ token: t.id })}
                />
                <span className="la-dot la-you">
                  <Thing id={t.id} />
                </span>
                {t.name}
              </label>
            ))}
          </fieldset>
        )}
        <div className="la-row">
          <button className="go" onClick={() => (last ? next() : setI(i + 1))}>
            {last ? (s.token ? "Leave it on the bench" : "Leave nothing") : "Go on"}
          </button>
          {!last && (
            <button className="ghost" onClick={next}>
              Skip the story
            </button>
          )}
          {i > 0 && (
            <button className="ghost" onClick={() => setI(i - 1)}>
              Back a page
            </button>
          )}
        </div>
        {last && (
          <p className="hint">It stands in for your name. It doesn’t change your answers.</p>
        )}
      </div>
    </section>
  );
}

const nodeTypes = { person: Person };
export function Day({ s, set, next }: P) {
  const [i, setI] = useState(s.solved >= 0 ? 4 : Math.min(3, s.read.length)),
    d = DAY[Math.min(i, 3)]!;
  const open = (k: number) => {
    setI(k);
    const id = DAY[k]!.id;
    if (!s.read.includes(id)) set({ read: [...s.read, id] });
  };
  const seen = s.read.includes(d.id);
  if (i === 4) return <Together s={s} set={set} next={next} reread={() => setI(0)} />;
  return (
    <section className={"tale " + d.hour}>
      <div className="shot">
        <OldPier
          hour={d.hour}
          cast={seen ? d.id : "empty"}
          alt={
            seen
              ? `The pier at ${d.time}, with the ${role(d.id).toLowerCase()} on it and someone standing at the far end`
              : "The pier, with someone standing at the far end"
          }
        />
      </div>
      <div className="words">
        <h1>{d.time}</h1>
        {seen ? (
          <div aria-live="polite">
            <p className="from">
              <span className="la-dot">
                <Thing id={d.id} />
              </span>
              {d.thing}, left by the {role(d.id).toLowerCase()}
            </p>
            <blockquote className="told">
              {d.lines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </blockquote>
          </div>
        ) : (
          <p className="lead">
            {s.read.length
              ? "The next parcel was left on the same day."
              : "Everyone has answered, so the parcels can be opened. All four were left on the same day."}
          </p>
        )}
        <div className="la-row">
          {!seen ? (
            <button className="go" onClick={() => open(i)}>
              Unwrap the parcel
            </button>
          ) : (
            <button
              className="go"
              onClick={() => {
                if (i < 3) setI(i + 1);
                else {
                  set({ solved: Math.max(0, s.solved) });
                  setI(4);
                }
              }}
            >
              {i < 3 ? "Next parcel" : "Put the day together"}
            </button>
          )}
          {i === 0 && (
            <button className="ghost" onClick={next}>
              Skip to the map
            </button>
          )}
        </div>
        <ol className="parcels">
          {DAY.map((x, k) => {
            const was = s.read.includes(x.id);
            return (
              <li key={x.id}>
                <button
                  aria-current={k === i ? "step" : undefined}
                  disabled={!was && k !== s.read.length}
                  onClick={() => setI(k)}
                  aria-label={
                    was
                      ? `Read the ${role(x.id).toLowerCase()} again`
                      : `Parcel ${k + 1}, still wrapped`
                  }
                >
                  <span className="la-dot">
                    <Thing id={was ? x.id : "parcel"} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Together({ s, set, next, reread }: P & { reread: () => void }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [wrong, setWrong] = useState<PersonId | null>(null),
    [told, setTold] = useState<string | null>(null);
  const n = Math.max(0, s.solved),
    clue = CLUES[n]!,
    end = n > 3,
    narrow = w < 560,
    H = narrow ? 420 : 480;
  const spots: Record<string, [number, number]> = {
    neighbor: [0.14, 0.24],
    renter: [0.5, 0.2],
    deckhand: [0.86, 0.24],
    cafe: [0.7, 0.66],
    you: [0.23, 0.8],
  };
  const nodes: Node[] = useMemo(
    () => [
      ...PEOPLE.map((p) =>
        at(
          p.id,
          "person",
          spots[p.id]![0] * w,
          spots[p.id]![1] * H,
          narrow ? 72 : 110,
          92,
          { role: p.role, thing: p.id },
          { zIndex: 3 },
        ),
      ),
      at(
        "you",
        "person",
        spots["you"]![0] * w,
        spots["you"]![1] * H,
        narrow ? 80 : 110,
        92,
        {
          role: end ? "You" : "Someone",
          thing: end ? (s.token ?? "you") : "parcel",
          you: true,
          dim: !end,
        },
        { zIndex: 3 },
      ),
    ],
    [w, H, end, narrow, s.token],
  );
  const { nodes: live, onNodesChange } = useGlide(nodes, w);
  const edges = [
    ...CLUES.slice(0, n).flatMap((c, k) =>
      c.threads.map(([a, b, tag]) =>
        edge(`${tag}-${a}-${b}`, a, b, { look: "story", flat: true, tag, on: k === n - 1 }, 1),
      ),
    ),
    ...(end ? PEOPLE.map((p) => edge("y-" + p.id, "you", p.id, { look: "you", flat: true })) : []),
  ];
  const guess = (id: PersonId) => {
    if (id === clue.who) {
      setTold(clue.told);
      setWrong(null);
      set({ solved: n + 1 });
    } else {
      setWrong(id);
      setTold(null);
    }
  };
  return (
    <section className="board together">
      <div className="head">
        <div>
          <h1>{end ? "That was you." : "They think they’re strangers."}</h1>
          <p className="lead">
            {end
              ? "All four saw you standing there. They’ve been looking after one another without knowing it. They still don’t agree about the pier."
              : "Four people, one day. See if you can find where their stories touch."}
          </p>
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
              height={H}
              label={`Threads found: ${
                edges.length
                  ? CLUES.slice(0, n)
                      .flatMap((c) =>
                        c.threads.map(
                          ([a, b, t]) =>
                            `${t} from ${role(a as PersonId)} to ${role(b as PersonId)}`,
                        ),
                      )
                      .join(", ")
                  : "none yet"
              }`}
            />
          )}
        </div>
        <aside className="la-side">
          <div aria-live="polite">
            {told && <p className="found">{told}</p>}
            {wrong && (
              <p className="hint">
                It wasn’t the {role(wrong).toLowerCase()}. Another story mentions it.
              </p>
            )}
          </div>
          {n < 3 && (
            <>
              <h2>{clue.ask}</h2>
              <div className="guess">
                {DAY.map((d) => (
                  <button key={d.id} onClick={() => guess(d.id)}>
                    <span className="la-dot">
                      <Thing id={d.id} />
                    </span>
                    {role(d.id)}
                  </button>
                ))}
              </div>
              <div className="la-row">
                <button className="ghost small" onClick={() => guess(clue.who)}>
                  Show me
                </button>
                <button className="ghost small" onClick={reread}>
                  Read the stories again
                </button>
              </div>
            </>
          )}
          {n === 3 && (
            <>
              <h2>One person is in every story.</h2>
              <p>Someone was standing at the end of the pier at 5:10, 7:40, 1:15 and 11:20.</p>
              <button
                className="go"
                onClick={() => {
                  setTold(null);
                  set({ solved: 4 });
                }}
              >
                Who was it?
              </button>
            </>
          )}
          {end && (
            <button className="go" onClick={next}>
              See what they want
            </button>
          )}
          {!end && (
            <button className="plain" onClick={next}>
              Skip to the map
            </button>
          )}
        </aside>
      </div>
    </section>
  );
}

export function Later({ pieces, name }: { pieces: PieceId[]; name: string }) {
  return (
    <section className="later" aria-labelledby="later-h">
      <h2 id="later-h">The same day, one year later</h2>
      <p className="lead">If {name} were built. This part is a story, not a prediction.</p>
      <ol>
        {DAY.map((d) => (
          <li key={d.id} className={d.hour}>
            <Pier pieces={pieces} hour={d.hour} />
            <div>
              <h3>{d.time}</h3>
              <p>{later(d.id, pieces)}</p>
              <span className="from">
                <span className="la-dot">
                  <Thing id={d.id} />
                </span>
                {role(d.id)}
              </span>
            </div>
          </li>
        ))}
      </ol>
      <p className="last">There’s someone new at the end of the pier, looking at the water.</p>
    </section>
  );
}
void SKY;
