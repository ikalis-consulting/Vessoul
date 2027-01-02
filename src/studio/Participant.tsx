import { useEffect, useRef, useState } from "react";
import { accepts, ANSWERS, type Answer } from "@/experiment/measure";
import type { TestAnswer } from "./source";
import { safeLink } from "./checks";
import { altName, latestRound, lines, titleOf, type Answers, type Decision } from "./types";

function shuffled(ids: string[]) {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

type Step = "say" | "score" | "rank" | "live" | "done";
const SCORES = [
  [1, "Not important"],
  [2, "A little"],
  [3, "Somewhat"],
  [4, "Important"],
  [5, "Very important"],
] as const;

/**
 * What one person would see: their own thought, other people's thoughts to score, a ranking, then whether they could
 * live with each alternative. As a preview it keeps nothing. With `onAnswer` it adds one test answer.
 */
export function ParticipantDialog(props: {
  d: Decision;
  /** What people said so far. Without it, this is a preview of a draft. */
  a?: Answers;
  /** Someone who answered an earlier round, or null for a new person. */
  who?: string | null;
  onClose: () => void;
  onAnswer?: (answer: TestAnswer) => Promise<void>;
  /** Starts over as the next test person, without closing. */
  onAnother?: () => void;
  /** What the last screen says about how many answers are in. */
  tally?: string;
}) {
  const { d, a, who = null, onClose, onAnswer, onAnother, tally } = props;
  const box = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [options] = useState(
    () => latestRound(d)?.options ?? d.alternatives.slice(0, 3).map((x) => x.id),
  );
  const before = a?.rankings.filter((r) => r.participant === who).at(-1);
  // Everyone writes before they read, so nobody's thought is shaped by someone else's. Nobody scores their own words,
  // or the same words twice. Thoughts that came in later wait for the next round.
  const [statements] = useState(() => {
    if (!d.askThoughts) return [];
    const all = a?.statements ?? lines(d.statements).map((text, i) => ({ id: `s${i}`, text }));
    const open = all.filter(
      (s) =>
        !("by" in s && s.by === who && who) &&
        !a?.ratings.some((r) => r.participant === who && r.statement === s.id),
    );
    return shuffled(open.map((s) => s.id)).map((id) => open.find((s) => s.id === id)!);
  });
  const steps: Step[] = [
    ...(d.askThoughts && !before ? (["say"] as const) : []),
    ...(statements.length ? (["score"] as const) : []),
    "rank",
    "live",
  ];
  const [step, setStep] = useState<Step>(steps[0]!);
  const at = steps.indexOf(step);
  const [thought, setThought] = useState("");
  const [scores, setScores] = useState<Record<string, number>>({});
  const [order, setOrder] = useState(() => shuffled(options));
  const [why, setWhy] = useState("");
  const [live, setLive] = useState<TestAnswer["live"]>({});
  const [say, setSay] = useState("The alternatives started in a random order.");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
  }, []);
  useEffect(() => {
    title.current?.focus();
    box.current?.scrollTo(0, 0);
  }, [step]);

  /** A draft can hold a link that is only half written. */
  const links = d.documents.filter((x) => safeLink(x.url));
  const name = (id: string) => altName(d, id) || "Unnamed alternative";
  const place = (id: string, to: number) => {
    setOrder((was) => {
      const next = was.filter((x) => x !== id);
      next.splice(to, 0, id);
      return next;
    });
    setSay(`${name(id)} is now number ${to + 1} of ${order.length}.`);
  };
  const finish = async () => {
    setProblem("");
    setBusy(true);
    try {
      await onAnswer?.({ participant: who, thought, scores, order, why, live });
      setStep("done");
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That didn’t work. Try again.");
    }
    setBusy(false);
  };
  const reply = (id: string, change: Partial<{ answer: Answer; note: string }>) =>
    setLive((was) => {
      const next = { answer: was[id]?.answer, note: was[id]?.note ?? "", ...change };
      return next.answer ? { ...was, [id]: { answer: next.answer, note: next.note } } : was;
    });

  const go = (by: -1 | 1) => setStep(steps[at + by]!);
  const back = at > 0 && (
    <button type="button" className="b" onClick={() => go(-1)}>
      Back
    </button>
  );
  const leave = at === 0 && (
    <button type="button" className="b" onClick={() => box.current?.close()}>
      Close
    </button>
  );

  return (
    <dialog className="st-dialog" ref={box} onClose={onClose} aria-labelledby="try-h">
      <div className="st-try">
        <p className="st-note">
          {onAnswer
            ? "A test answer. It is counted on this dashboard until the page reloads."
            : "A preview of what people see. Nothing here is kept."}
        </p>
        {step !== "done" && (
          <p className="st-sub">
            Step {at + 1} of {steps.length}
          </p>
        )}
        {step === "say" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              What matters most to you here?
            </h2>
            <p>
              <b>{d.question || titleOf(d)}</b> {d.background}
            </p>
            <div>
              <label htmlFor="try-say">One thing you care about, in a sentence (optional)</label>
              <small className="st-sub" id="try-say-h">
                Write it before you read anyone else’s. Others will see your words without a name,
                and say how much the same thing matters to them. In a small group, wording can still
                give someone away.
              </small>
              <textarea
                id="try-say"
                aria-describedby="try-say-h"
                maxLength={200}
                value={thought}
                onChange={(e) => setThought(e.target.value)}
              />
            </div>
            <div className="st-act">
              <button type="button" className="b p" onClick={() => go(1)}>
                {steps[1] === "score" ? "Next: what others said" : "Next: rank the alternatives"}
              </button>
              {leave}
            </div>
          </>
        )}
        {step === "score" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              How important is each of these to you?
            </h2>
            <p className="st-sub">
              These are thoughts about the question, without names. 1 is not important and 5 is very
              important. You can leave any of them empty. An empty one is left out, never counted as
              a low score.
            </p>
            {statements.map((s) => (
              <fieldset className="st-score" key={s.id}>
                <legend>“{s.text}”</legend>
                <div>
                  {SCORES.map(([n, words]) => (
                    <label key={n}>
                      <input
                        type="radio"
                        name={`score-${s.id}`}
                        checked={scores[s.id] === n}
                        onChange={() => setScores((was) => ({ ...was, [s.id]: n }))}
                      />
                      <b>{n}</b>
                      <span>{words}</span>
                    </label>
                  ))}
                </div>
                {scores[s.id] && (
                  <button
                    type="button"
                    className="lnk"
                    onClick={() =>
                      setScores((was) =>
                        Object.fromEntries(Object.entries(was).filter(([id]) => id !== s.id)),
                      )
                    }
                  >
                    Clear this answer
                  </button>
                )}
              </fieldset>
            ))}
            <div className="st-act">
              <button type="button" className="b p" onClick={() => go(1)}>
                Next: rank the alternatives
              </button>
              {back}
              {leave}
            </div>
          </>
        )}
        {step === "rank" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              {d.question || titleOf(d)}
            </h2>
            {d.background && !steps.includes("say") && !before && <p>{d.background}</p>}
            {before && (
              <p className="st-quiet">
                <b>Your order last time:</b>{" "}
                {before.order.map((id, i) => `${i + 1}. ${name(id)}`).join("  ")}. It stays as it
                was. This is a new ranking.
              </p>
            )}
            {d.documents.some((x) => safeLink(x.url)) && (
              <p>
                Read more:{" "}
                {links.map((x, i) => (
                  <span key={i}>
                    {i ? ", " : ""}
                    <a href={safeLink(x.url)} target="_blank" rel="noreferrer">
                      {x.title.trim() || x.url}
                    </a>
                  </span>
                ))}
              </p>
            )}
            <p className="st-sub">
              Put the alternatives in order, favorite first. They are drafts for discussion.{" "}
              {d.authority}
            </p>
            <RankCards d={d} a={a} order={order} onPlace={place} />
            <p className="st-sub" role="status">
              {say}
            </p>
            {d.askWhy && (
              <div>
                <label htmlFor="try-why">Why is your first choice first? (optional)</label>
                <textarea id="try-why" value={why} onChange={(e) => setWhy(e.target.value)} />
              </div>
            )}
            <div className="st-act">
              <button type="button" className="b p" onClick={() => go(1)}>
                Next: could you live with them?
              </button>
              {back}
              {leave}
            </div>
          </>
        )}
        {step === "live" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              Could you live with each one, even if it isn’t your first choice?
            </h2>
            <p className="st-sub">You can skip any of these. A skipped answer is never a yes.</p>
            {order.map((id) => (
              <div className="st-say" key={id}>
                <fieldset className="st-pick">
                  <legend>{name(id)}</legend>
                  {ANSWERS.map(([k, words]) => (
                    <label key={k}>
                      <input
                        type="radio"
                        name={`live-${id}`}
                        checked={live[id]?.answer === k}
                        onChange={() => reply(id, { answer: k })}
                      />
                      <span>{words}</span>
                    </label>
                  ))}
                </fieldset>
                {live[id] && !accepts(live[id].answer) && (
                  <div>
                    <label htmlFor={`note-${id}`}>What would need to change? (optional)</label>
                    <small className="st-sub">
                      The organizer sees your words without a name. In a small group, wording can
                      still give someone away.
                    </small>
                    <textarea
                      id={`note-${id}`}
                      value={live[id].note}
                      onChange={(e) => reply(id, { note: e.target.value })}
                    />
                  </div>
                )}
              </div>
            ))}
            {problem && (
              <p className="st-err" role="alert">
                {problem}
              </p>
            )}
            <div className="st-act">
              <button type="button" className="b p" disabled={busy} onClick={() => void finish()}>
                {onAnswer ? "Add this test answer" : "Finish the preview"}
              </button>
              {back}
            </div>
          </>
        )}
        {step === "done" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              {onAnswer ? "Your test answer is in" : "That is the whole visit"}
            </h2>
            <p>
              People see no result yet. It shows once the organizer closes the round, so nobody is
              swayed by who is ahead.
            </p>
            {tally && (
              <p>
                <b>{tally}</b>
              </p>
            )}
            <div className="st-act">
              {onAnother && (
                <button type="button" className="b p" onClick={onAnother}>
                  Add another answer
                </button>
              )}
              <button
                type="button"
                className={onAnother ? "b" : "b p"}
                onClick={() => box.current?.close()}
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** Drag by the grip, or use the buttons: both do the same thing (A11Y-02). */
function RankCards(props: {
  d: Decision;
  a: Answers | undefined;
  order: string[];
  onPlace: (id: string, to: number) => void;
}) {
  const { d, a: said, order } = props;
  const list = useRef<HTMLOListElement>(null);
  const onPlace = useRef(props.onPlace);
  onPlace.current = props.onPlace;
  const step = (id: string, by: -1 | 1) => {
    const to = order.indexOf(id) + by;
    onPlace.current(id, to);
    // At the top or bottom that button switches off, so focus goes to the other one.
    const stuck = to === 0 || to === order.length - 1;
    const want = stuck ? (by < 0 ? "down" : "up") : by < 0 ? "up" : "down";
    requestAnimationFrame(() => document.getElementById(`try-${want}-${id}`)?.focus());
  };
  const key = order.join();
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import("@/atlas/quick-drag").then(({ sortable }) => {
      if (!gone && list.current) stop = sortable(list.current, (id, at) => onPlace.current(id, at));
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [key]);
  return (
    <ol className="st-rank" ref={list}>
      {order.map((id, i) => {
        const a = d.alternatives.find((x) => x.id === id)!;
        const name = a.name || "Unnamed alternative";
        return (
          <li key={id} data-id={id}>
            <b>{i + 1}</b>
            <div>
              <h3>{name}</h3>
              {a.from.length > 0 && (
                <p>
                  <b>New in a later round.</b> Made from{" "}
                  {a.from.map((f) => `“${f.keeps}” (${altName(d, f.id)})`).join(", ")}.
                </p>
              )}
              <p>{a.does}</p>
              <p>Helps: {a.helps || "not written yet"}</p>
              <p>Costs: {a.costs || "not written yet"}</p>
              {a.answers.map((id) => {
                const concern = said?.concerns.find((c) => c.id === id);
                return concern && <p key={id}>Written to answer: “{concern.text}”</p>;
              })}
            </div>
            <div className="st-move">
              <button
                type="button"
                id={`try-up-${id}`}
                aria-label={`Move ${name} up`}
                disabled={i === 0}
                onClick={() => step(id, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                id={`try-down-${id}`}
                aria-label={`Move ${name} down`}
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
  );
}
