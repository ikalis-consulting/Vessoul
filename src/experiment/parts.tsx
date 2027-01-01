import type { ReactNode } from "react";
import { ANSWERS, answerWords, changes, chosen, coverage, origins, type Answer } from "./measure";
import { planName } from "./record";
import { CardWords, type Card } from "./RankList";
import { Scene } from "./Scene";
import { repliesOpen, type Action, type Round, type State } from "./state";
import type { Scenario } from "./story";

// Small pieces that several steps of “The Option Nobody Chose” share.

export const Title = ({ children, kick }: { children: ReactNode; kick?: string }) => (
  <>
    {kick && <p className="ng-kick">{kick}</p>}
    <h1 tabIndex={-1}>{children}</h1>
  </>
);
export const Simulated = ({ children }: { children?: ReactNode }) => (
  <p className="note ng-sim">
    <b>Simulated.</b> {children ?? "These people are made up. Only your own answers are real."}
  </p>
);
export const Next = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <div className="ng-act">
    <button className="b p" type="button" onClick={onClick}>
      {children}
    </button>
  </div>
);

/** One card for every plan and every Morph, with the same rows for each (CON-01). */
export function cardOf(s: Scenario, state: State, id: string): Card {
  const p = s.plans.find((x) => x.id === id);
  if (p)
    return {
      id,
      letter: p.letter,
      name: p.name,
      does: p.does,
      rows: [
        ["Helps", p.helps],
        ["Costs", p.costs],
      ],
      parts: p.parts.map((x) => x.id),
    };
  const v = state.versions.find((x) => x.id === id)!;
  const parts = chosen(origins(s, state.own.idea), v.parts);
  const needs = coverage(s, parts);
  const names = (met: boolean) =>
    needs.filter((c) => !!c.parts.length === met).map((c) => c.need.name.toLowerCase());
  const all = s.plans.reduce((n, x) => n + x.parts.length, 0);
  return {
    id,
    letter: "D",
    name: v.name,
    does: v.text,
    rows: [
      ["Helps", `Has a part for ${names(true).join("; ") || "none of the four needs yet"}`],
      [
        "Costs",
        names(false).length
          ? `No part for ${names(false).join("; ")}`
          : `Each plan gets less than it asked for. Only ${v.parts.length} of the ${all} parts fit`,
      ],
    ],
    parts: v.parts,
  };
}

/** A finished ranking, in words. */
export function OrderLine({ s, state, round }: { s: Scenario; state: State; round: Round }) {
  return (
    <ol className="ng-order">
      {round.order.map((id, i) => (
        <li key={id}>
          <b>{i + 1}</b> {planName(s, state, id)}
        </li>
      ))}
    </ol>
  );
}

/** The same question about every plan in the latest round. “I cannot accept this” takes as many taps as “I support this” (DR-08). */
export function LiveWith(props: { s: Scenario; state: State; act: (a: Action) => void }) {
  const { s, state, act } = props;
  const round = state.rounds.at(-1)!;
  const open = repliesOpen(state);
  return (
    <div className="ng-live">
      {round.order.map((id) => {
        const card = cardOf(s, state, id);
        const reply = round.replies[id];
        const asks = ["change", "no", "info"].includes(reply?.answer ?? "");
        return (
          <section key={id} className="ng-panel">
            <div className="ng-livetop">
              <div className="ng-pic">
                <Scene parts={card.parts} crop />
              </div>
              <div>
                <h2>{card.name}</h2>
                <CardWords card={card} />
              </div>
            </div>
            {open ? (
              <fieldset className="ng-four">
                <legend>
                  Could you live with this<span className="sronly">, {card.name}</span>?
                </legend>
                {ANSWERS.map(([a, label]) => (
                  <label key={a}>
                    <input
                      type="radio"
                      name={`live-${id}`}
                      checked={reply?.answer === a}
                      onChange={() => act({ do: "reply", id, change: { answer: a as Answer } })}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <p>
                <b>{answerWords(reply?.answer)}</b>
                {reply?.answer && reply.note.trim() ? `: “${reply.note.trim()}”` : ""}
              </p>
            )}
            {open && asks && (
              <div>
                <label htmlFor={`note-${id}`}>
                  {reply?.answer === "info"
                    ? "What do you need to know? (optional)"
                    : "What would have to change? (optional)"}
                </label>
                <textarea
                  id={`note-${id}`}
                  maxLength={240}
                  value={reply!.note}
                  onChange={(e) => act({ do: "reply", id, change: { note: e.target.value } })}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Changes in the choices and changes in someone's mind are different things, so they are never one list. */
export function ChangeLists({ s, state }: { s: Scenario; state: State }) {
  const c = changes(state.rounds[0]!.order, state.rounds.at(-1)!.order, (id) =>
    planName(s, state, id),
  );
  return (
    <div className="ng-two">
      <section>
        <h3>In the choices</h3>
        <ul className="ng-lines">
          {c.options.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
      <section>
        <h3>In your preferences</h3>
        <ul className="ng-lines">
          {c.order.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
