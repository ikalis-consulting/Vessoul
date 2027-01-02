// Screens 1 to 3: your order, your reasons, and what you could accept.
import { useEffect, useRef, useState } from "react";
import { ANSWERS, NEEDS, plan, type Answer, type NeedId, type PlanId, type State } from "./data";

type P = { s: State; set: (p: Partial<State>) => void; next: () => void; order0: PlanId[] };
const small = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);

/** Drag a card by its grip, or use the buttons: both do the same thing (A11Y-02). */
export function Rank({ s, set, next }: P) {
  const list = useRef<HTMLOListElement>(null);
  const [said, say] = useState("");
  const place = (id: PlanId, to: number) => {
    const order = s.order.filter((x) => x !== id);
    order.splice(to, 0, id);
    set({ order });
    say(`${plan(id).name} is now number ${to + 1} of 3.`);
  };
  const latest = useRef(place);
  latest.current = place;
  const step = (id: PlanId, by: -1 | 1) => {
    const to = s.order.indexOf(id) + by;
    place(id, to);
    // At the top or bottom that button switches off, so focus goes to the other one.
    const stuck = to === 0 || to === s.order.length - 1;
    const way = (stuck ? -by : by) < 0 ? "up" : "down";
    requestAnimationFrame(() => document.getElementById(`la-${way}-${id}`)?.focus());
  };
  // The same dragging as Quick Rank. It reads each card's place when it starts, so it starts again after every move.
  const key = s.order.join();
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import("@/atlas/quick-drag").then(({ sortable }) => {
      if (!gone && list.current)
        stop = sortable(list.current, (id, at) => latest.current(id as PlanId, at));
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [key]);
  return (
    <section className="ask-one">
      <h1>What should Portland build?</h1>
      <p className="lead">
        There’s room for six blocks and money for ten. Put the three plans in order, the one you
        want most first. Nobody sees your order until everyone has finished.
      </p>
      <ol className="ranks" ref={list}>
        {s.order.map((id, i) => {
          const p = plan(id);
          return (
            <li key={id} data-id={id} className="rank">
              <span className="num" aria-hidden>
                {i + 1}
              </span>
              <div className="what">
                <h2>{p.name}</h2>
                <p>
                  Helps {small(p.helps)}. Costs {small(p.costs)}.
                </p>
              </div>
              <div className="moves">
                <button
                  type="button"
                  id={`la-up-${id}`}
                  aria-label={`Move ${p.name} up`}
                  disabled={i === 0}
                  onClick={() => step(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  id={`la-down-${id}`}
                  aria-label={`Move ${p.name} down`}
                  disabled={i === s.order.length - 1}
                  onClick={() => step(id, 1)}
                >
                  ↓
                </button>
                <span className="qgrip" aria-hidden="true" />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="sr" aria-live="polite">
        {said}
      </p>
      <div className="la-row">
        <button className="go" onClick={next}>
          This is my order
        </button>
        <p className="hint">The starting order is random.</p>
      </div>
    </section>
  );
}
export function Why({ s, set, next }: P) {
  const flip = (id: NeedId) =>
    set({ needs: s.needs.includes(id) ? s.needs.filter((x) => x !== id) : [...s.needs, id] });
  return (
    <section className="ask-one">
      <h1>What’s behind your order?</h1>
      <p className="lead">Pick anything that’s true for you. The other four answered this too.</p>
      <div className="whys">
        {NEEDS.map((n) => (
          <label key={n.id} className="why">
            <input
              type="checkbox"
              id={"need-" + n.id}
              checked={s.needs.includes(n.id)}
              onChange={() => flip(n.id)}
            />
            <span>{n.name}</span>
          </label>
        ))}
      </div>
      <div className="la-row">
        <button className="go" onClick={next}>
          {s.needs.length ? "Continue" : "Skip this"}
        </button>
      </div>
    </section>
  );
}
export function Choice({
  name,
  value,
  onPick,
}: {
  name: string;
  value: Answer | undefined;
  onPick: (a: Answer) => void;
}) {
  return (
    <div className="four">
      {ANSWERS.map((a) => (
        <label key={a.id} className={"pick " + a.id}>
          <input
            type="radio"
            id={`${name}-${a.id}`}
            name={name}
            checked={value === a.id}
            onChange={() => onPick(a.id)}
          />
          <i aria-hidden />
          <span>
            <b>{a.name}</b>
            {a.short}
          </span>
        </label>
      ))}
    </div>
  );
}
export function Accept({ s, set, next, order0 }: P) {
  const left = 3 - Object.keys(s.round1).length;
  return (
    <section className="ask-one la-wide">
      <h1>Which of these could you accept?</h1>
      <p className="lead">
        This is a separate question. You can want one plan most and still be able to live with
        another.
      </p>
      {order0.map((id) => (
        <fieldset key={id} className="plan-ask">
          <legend>{plan(id).name}</legend>
          <Choice
            name={"r1-" + id}
            value={s.round1[id]}
            onPick={(a) => set({ round1: { ...s.round1, [id]: a } })}
          />
        </fieldset>
      ))}
      <div className="la-row">
        <button className="go" onClick={next}>
          Finish and show the group
        </button>
        <p className="hint" aria-live="polite">
          {left
            ? `${left} unanswered. A blank stays blank. It never counts as a yes.`
            : "All three answered."}
        </p>
      </div>
    </section>
  );
}
