import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Scene } from "./Scene";

/** What a card shows. Every plan gets the same rows in the same order (CON-01). */
export type Card = {
  id: string;
  letter: string;
  name: string;
  does: string;
  rows: readonly (readonly [string, string])[];
  parts: readonly string[];
};

export function CardWords({ card }: { card: Card }) {
  return (
    <>
      <p>{card.does}</p>
      <dl className="ng-rows">
        {card.rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Cards in one person's order. Drag them by the grip, or use the buttons: both do the same thing (A11Y-02). */
export function RankList(props: {
  cards: readonly Card[];
  order: readonly string[];
  onPlace: (id: string, to: number) => void;
}) {
  const { cards, order } = props;
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const onPlace = useRef(props.onPlace);
  const [say, setSay] = useState("The cards started in a random order.");
  onPlace.current = props.onPlace;

  const place = useRef((_id: string, _to: number) => {});
  place.current = (id, to) => {
    onPlace.current(id, to);
    setSay(`${cards.find((c) => c.id === id)?.name} is now number ${to + 1} of ${order.length}.`);
  };
  const step = (id: string, by: -1 | 1) => {
    for (const el of list.current!.children as HTMLCollectionOf<HTMLElement>)
      tops.current.set(el.dataset["id"]!, el.getBoundingClientRect().top);
    const to = order.indexOf(id) + by;
    place.current(id, to);
    // At the top or bottom that button switches off, so focus goes to the other one.
    const stuck = to === 0 || to === order.length - 1;
    const want = stuck ? (by < 0 ? "down" : "up") : by < 0 ? "up" : "down";
    requestAnimationFrame(() => document.getElementById(`${want}-${id}`)?.focus());
  };

  // After a button press, each card slides from where it was. Dragging has its own motion.
  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!calm)
      for (const el of list.current!.children as HTMLCollectionOf<HTMLElement>) {
        const by = (tops.current.get(el.dataset["id"]!) ?? NaN) - el.getBoundingClientRect().top;
        if (by)
          el.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], {
            duration: 220,
            easing: "ease",
          });
      }
    tops.current.clear();
  }, [order]);

  // The same dragging as Quick Rank. It reads each card's place when it starts, so it starts again after every move.
  const key = order.join();
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import("@/atlas/quick-drag").then(({ sortable }) => {
      if (!gone && list.current) stop = sortable(list.current, (id, at) => place.current(id, at));
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [key]);

  return (
    <>
      <ol className="ng-rank" ref={list}>
        {order.map((id, i) => {
          const card = cards.find((c) => c.id === id)!;
          return (
            <li key={id} data-id={id}>
              <span className="ng-num">{i + 1}</span>
              <div className="ng-pic">
                <Scene parts={card.parts} crop />
              </div>
              <div className="ng-words">
                <h2>{card.name}</h2>
                <CardWords card={card} />
              </div>
              <div className="ng-move">
                <button
                  type="button"
                  id={`up-${id}`}
                  aria-label={`Move ${card.name} up`}
                  disabled={i === 0}
                  onClick={() => step(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  id={`down-${id}`}
                  aria-label={`Move ${card.name} down`}
                  disabled={i === order.length - 1}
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
      <p className="soft" role="status">
        {say}
      </p>
    </>
  );
}
