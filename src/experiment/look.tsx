import { useState } from "react";
import { Label } from "./chapter";
import { upper } from "./measure";
import { Scene } from "./Scene";
import type { Look, Scenario } from "./story";

// A closer look on the first step, in the chapters that have one. Nothing here is counted or kept.

type Of<K extends Look["kind"]> = Extract<Look, { kind: K }>;
const spaces = (n: number) => `${n} ${n === 1 ? "car" : "cars"}`;

/** The same spaces over one day. The words carry the numbers, so the bars are only a picture of them (A11Y-02). */
function Day({ look }: { look: Of<"day"> }) {
  const [at, setAt] = useState(0);
  const now = look.hours[at]!;
  const want = now.cars.reduce((n, c) => n + c, 0);
  const over = want - look.room;
  const widest = Math.max(...look.hours.map((h) => h.cars.reduce((n, c) => n + c, 0)));
  const verdict =
    over > 0
      ? `${spaces(want)} want ${look.room} spaces. ${spaces(over)} can’t find one.`
      : `${spaces(want)} want ${look.room} spaces. ${-over} stay empty.`;
  return (
    <div className="ng-day">
      <label>
        <span>
          Time of day: <b>{now.at}</b>
        </span>
        <input
          type="range"
          min={0}
          max={look.hours.length - 1}
          value={at}
          aria-valuetext={`${now.at}. ${verdict}`}
          onChange={(e) => setAt(Number(e.target.value))}
        />
      </label>
      <div className="ng-lotbar" aria-hidden="true">
        {now.cars.map((n, i) => (
          <i key={look.who[i]} className={`u${i}`} style={{ width: `${(n / widest) * 100}%` }} />
        ))}
        <b style={{ left: `${(look.room / widest) * 100}%` }} />
      </div>
      <ul className="ng-daykey">
        {look.who.map((who, i) => (
          <li key={who} className={`u${i}`}>
            {who}: <b>{now.cars[i]}</b>
          </li>
        ))}
        <li className="cap">The line marks {look.room} spaces</li>
      </ul>
      <p>
        <b>{verdict}</b>
      </p>
    </div>
  );
}

function Before({ s }: { s: Scenario }) {
  const [id, setId] = useState(s.plans[0]!.id);
  /** How far across the picture “now” reaches, in percent. */
  const [edge, setEdge] = useState(50);
  const plan = s.plans.find((p) => p.id === id)!;
  return (
    <div className="ng-day">
      <fieldset className="ng-chips">
        <legend>Show me</legend>
        {s.plans.map((p) => (
          <label key={p.id}>
            <input type="radio" name="later" checked={id === p.id} onChange={() => setId(p.id)} />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>
      <div className="ng-beforeafter">
        <Scene s={s} crop />
        <div style={{ clipPath: `inset(0 0 0 ${edge}%)` }}>
          <Scene s={s} crop parts={plan.parts.map((p) => p.id)} />
        </div>
        <i style={{ left: `${edge}%` }} aria-hidden="true" />
      </div>
      <label>
        <span className="ng-ends">
          <span>Now</span>
          <span>{plan.name}</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={edge}
          aria-label="Where now ends and later begins"
          aria-valuetext={
            edge === 0
              ? `All of it shows ${plan.name}`
              : edge === 100
                ? "All of it shows the place today"
                : `${100 - edge}% of the picture shows ${plan.name}`
          }
          onChange={(e) => setEdge(Number(e.target.value))}
        />
      </label>
    </div>
  );
}

function Eyes({ look }: { look: Of<"eyes"> }) {
  const [at, setAt] = useState(0);
  const me = look.eyes[at]!;
  return (
    <div className="ng-day">
      <fieldset className="ng-chips">
        <legend>Look as</legend>
        {look.eyes.map((e, i) => (
          <label key={e.who}>
            <input type="radio" name="eyes" checked={at === i} onChange={() => setAt(i)} />
            <span>{upper(e.who)}</span>
          </label>
        ))}
      </fieldset>
      <div className="ng-eyes" role="status">
        <blockquote>“{me.says}”</blockquote>
        <ul className="ng-lines">
          {me.sees.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const Closer = ({ s, look }: { s: Scenario; look: Look }) => (
  <section className="ng-closer" aria-labelledby="closer">
    <h2 id="closer" className="ng-rule">
      {look.title}
    </h2>
    <p>
      <Label is="Simulated" /> {look.intro}
    </p>
    {look.kind === "day" && <Day look={look} />}
    {look.kind === "before" && <Before s={s} />}
    {look.kind === "eyes" && <Eyes look={look} />}
  </section>
);
