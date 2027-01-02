import { Link } from "@tanstack/react-router";
import { useId, useRef, useState, type Dispatch } from "react";
import { given, splitLines, upper } from "./measure";
import { amount, planName } from "./record";
import { chapterOf, REGIONS } from "./shelf";
import { ownOpen, type Action, type State } from "./state";
import type { Chapter, Fact, Scenario, Split } from "./story";

// What a chapter in a regional book adds to the ten steps: where it comes from, an empty chair,
// something to share out, and a way on to another book. Real facts and made-up people never share a list (CON-04).

const LABELS = {
  Documented: "Supported by a source you can open.",
  Calculated: "Worked out from other numbers, by a method we show.",
  Simulated: "Made up for this exercise.",
  Contributed: "Added by someone taking part. Here, that is you.",
};
/** What kind of evidence this is. Always the word, never only a color (A11Y-04). */
export const Label = ({ is }: { is: keyof typeof LABELS }) => (
  <span className={`ng-label l-${is.toLowerCase()}`}>{is}</span>
);

const Documented = ({ facts }: { facts: Fact[] }) => (
  <ul className="ng-lines">
    {facts.map((f) => (
      <li key={f.says}>
        {f.says} <a href={f.from.url}>{f.from.title}</a>
      </li>
    ))}
  </ul>
);

/** On every step: what is real, what is not, and where the facts come from. */
export function SourceBar({ s, chapter }: { s: Scenario; chapter: Chapter }) {
  const { real } = chapter;
  const box = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <div className="ng-source">
      <div className="in">
        <p>
          <b>Made-up place, real question.</b> {s.town} is modeled on {real.place}.
        </p>
        <button className="b" type="button" onClick={() => box.current?.showModal()}>
          Facts and sources
        </button>
      </div>
      <dialog
        ref={box}
        className="ng-drawer"
        aria-labelledby={title}
        onClick={(e) => e.target === box.current && box.current.close()}
      >
        <div>
          <div className="ng-drawertop">
            <h2 id={title}>Facts and sources</h2>
            <button className="b" type="button" onClick={() => box.current?.close()}>
              Close
            </button>
          </div>
          <section>
            <Label is="Documented" />
            <h3>{upper(real.place)}</h3>
            <p>{real.about}</p>
            <h4>Where it stood on {real.checked}</h4>
            <Documented facts={[real.stands]} />
            <h4>What the sources say</h4>
            <Documented facts={real.facts} />
            <p className="soft">Last checked {real.checked}. Things may have changed since.</p>
          </section>
          <section>
            <Label is="Simulated" />
            <h3>{s.town}</h3>
            <ul className="ng-lines">
              <li>The place, its {s.people.length} people, their words, rankings and ratings.</li>
              <li>
                The three options. They are drafts for this exercise, not official proposals or
                ballot measures.
              </li>
              {chapter.split && <li>The amounts people ask for when you share things out.</li>}
            </ul>
            <p className="soft">Nobody in the real place said any of this.</p>
          </section>
          <section>
            <h3>The four labels</h3>
            <dl className="ng-labels">
              {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((k) => (
                <div key={k}>
                  <dt>
                    <Label is={k} />
                  </dt>
                  <dd>{LABELS[k]}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </dialog>
    </div>
  );
}

/** On the first step, before anyone made up has spoken. */
export const FromLife = ({ s, chapter: { real, chair } }: { s: Scenario; chapter: Chapter }) => (
  <div className="ng-two">
    <section aria-labelledby="real">
      <h2 id="real" className="ng-rule">
        The real question: {real.place}
      </h2>
      <Label is="Documented" />
      <p>{real.about}</p>
      <Documented facts={[real.stands, ...real.facts.slice(0, 2)]} />
      <p className="soft">
        Checked {real.checked}. From here on, everything happens in {s.town}, which is made up.
      </p>
    </section>
    <section aria-labelledby="chair" className="ng-chair">
      <svg viewBox="0 0 90 120" aria-hidden="true">
        <path d="M20 8v104M20 62h50v50M20 8h14v54M70 62v-4H34M20 84h50" />
      </svg>
      <div>
        <Label is="Simulated" />
        <h2 id="chair">The empty chair</h2>
        <p>
          <b>{chair.who}.</b> {chair.says}
        </p>
        <p>Nobody in {s.town} invited them. The fifth chair is yours to fill.</p>
      </div>
    </section>
  </div>
);

export function ChairChoice(props: {
  chair: Chapter["chair"];
  state: State;
  act: Dispatch<Action>;
}) {
  const { chair, state, act } = props;
  if (!ownOpen(state))
    return (
      <p>
        <b>You are answering as:</b> {state.chair ? chair.who.toLowerCase() : "yourself"}
      </p>
    );
  const choices: [boolean, string][] = [
    [false, "As myself"],
    [true, `From the empty chair: ${chair.who.toLowerCase()}`],
  ];
  return (
    <fieldset className="ng-chips">
      <legend>How will you answer?</legend>
      {choices.map(([on, label]) => (
        <label key={label}>
          <input
            type="radio"
            name="chair"
            checked={state.chair === on}
            onChange={() => act({ do: "chair", on })}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Money or land to share out after ranking. Tap pieces, or use the buttons: both do the same thing (A11Y-02). */
export function SplitUp(props: { s: Scenario; split: Split; state: State; act: Dispatch<Action> }) {
  const { s, split, state, act } = props;
  const { pieces } = state;
  const order = state.rounds[0]!.order;
  const name = (id: string) => planName(s, state, id);
  const [brush, setBrush] = useState(order[0]!);
  const left = pieces.filter((p) => !p).length;
  const put = (at: number, id: string | null) => at >= 0 && act({ do: "piece", at, id });
  const lines = splitLines(order, pieces, name);
  return (
    <section className="ng-split" aria-labelledby="split">
      <h2 id="split" className="ng-rule">
        {split.title}
      </h2>
      <p>{split.intro}</p>
      <div className="ng-splitgrid">
        <div>
          <p role="status">
            <b>{amount(split, left)}</b> left of {amount(split, split.pieces)}.
          </p>
          <ul className="ng-shares">
            {order.map((id) => {
              const i = s.plans.findIndex((p) => p.id === id);
              const n = given(pieces, id);
              return (
                <li key={id} className={`u${i}`}>
                  <label>
                    <input
                      type="radio"
                      name="brush"
                      checked={brush === id}
                      onChange={() => setBrush(id)}
                    />
                    <span>
                      <b>{name(id)}</b>
                      <small>{amount(split, n)}</small>
                    </span>
                  </label>
                  <button
                    type="button"
                    className="b"
                    aria-label={`Less for ${name(id)}`}
                    disabled={!n}
                    onClick={() => put(pieces.lastIndexOf(id), null)}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="b"
                    aria-label={`More for ${name(id)}`}
                    disabled={!left}
                    onClick={() => put(pieces.indexOf(null), id)}
                  >
                    +
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p>
            Or tap {split.kind === "money" ? "a note" : "the map"} to give it to{" "}
            <b>{name(brush)}</b>. Tap again to clear it.
          </p>
          <div className={`ng-pieces ${split.kind}${pieces.length % 5 ? " by4" : ""}`}>
            {split.kind === "land" && <i aria-hidden="true">Water</i>}
            {pieces.map((id, at) => {
              const i = s.plans.findIndex((p) => p.id === id);
              return (
                <button
                  key={at}
                  type="button"
                  className={id ? `u${i}` : ""}
                  aria-label={`${split.kind === "money" ? "Note" : "Plot"} ${at + 1}: ${id ? name(id) : "empty"}`}
                  onClick={() => put(at, id === brush ? null : brush)}
                >
                  {id ? s.plans[i]!.letter : ""}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <h3>
        What people asked for <Label is="Simulated" />
      </h3>
      <ul className="ng-needs">
        {split.asks.map((a) => {
          const n = given(pieces, a.plan);
          return (
            <li key={a.who} className={n >= a.pieces ? "on" : ""}>
              <b>
                {`${a.who.charAt(0).toUpperCase()}${a.who.slice(1)}`}: at least{" "}
                {amount(split, a.pieces)} for {name(a.plan)}
              </b>
              <span>
                {n >= a.pieces
                  ? "You gave that much."
                  : `Still ${amount(split, a.pieces - n)} short.`}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="soft">
        There isn’t enough for everything people asked for. Getting the amount doesn’t mean someone
        accepts the whole option.
      </p>
      {!!lines.length && (
        <div aria-live="polite">
          <h3>
            Beside your ranking <Label is="Calculated" />
          </h3>
          <ul className="ng-lines">
            {lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function SplitDone({ s, split, state }: { s: Scenario; split: Split; state: State }) {
  const order = state.rounds[0]!.order;
  const name = (id: string) => planName(s, state, id);
  const lines = splitLines(order, state.pieces, name);
  return (
    <li>
      <h2>You shared out {amount(split, split.pieces)}</h2>
      {lines.length ? (
        <>
          <p>
            {order
              .map((id) => `${name(id)}: ${amount(split, given(state.pieces, id))}`)
              .join(" · ")}
          </p>
          <ul className="ng-lines">
            {lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>You left it unshared.</p>
      )}
    </li>
  );
}

export const OtherMix = ({ mix }: { mix: string }) => (
  <section>
    <h2 className="ng-rule">Another mix to compare with yours</h2>
    <p>{mix}</p>
    <p className="soft">Written for this exercise. It is not a better answer than yours.</p>
  </section>
);

export function Elsewhere({ next }: { next: Chapter["next"] }) {
  const there = chapterOf(next.id)!;
  return (
    <section className={`ng-voice ng-next ${there.book}`} aria-labelledby="next">
      <h2 id="next">Different city. Same disagreement.</h2>
      {next.says.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p>
        <b>Would you make the same decision somewhere else?</b>
      </p>
      <div className="row">
        <Link className="b p" to="/experiment/$chapter" params={{ chapter: there.id }}>
          {REGIONS[there.book]}: {there.title}
        </Link>
        <a className="b" href="/">
          Back to the bookshelf
        </a>
      </div>
      <p>Copy or download your record first. It clears when you leave this page.</p>
    </section>
  );
}
