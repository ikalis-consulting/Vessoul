import { useEffect, useRef, useState } from "react";
import { accepts, ANSWERS, type Answer } from "@/experiment/measure";
import type { TestAnswer } from "./source";
import { safeLink } from "./checks";
import { altName, titleOf, type Decision } from "./types";

function shuffled(ids: string[]) {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * What one person would see: the question, a ranking, then whether they could live with each alternative.
 * As a preview it keeps nothing. With `onAnswer` it adds one test answer.
 */
export function ParticipantDialog(props: {
  d: Decision;
  onClose: () => void;
  onAnswer?: (answer: TestAnswer) => Promise<void>;
}) {
  const { d, onClose, onAnswer } = props;
  const box = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const options = d.alternatives.slice(0, 3);
  const [step, setStep] = useState<"rank" | "live" | "done">("rank");
  const [order, setOrder] = useState(() => shuffled(options.map((a) => a.id)));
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
      await onAnswer?.({ order, why, live });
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

  return (
    <dialog className="st-dialog" ref={box} onClose={onClose} aria-labelledby="try-h">
      <div className="st-try">
        <p className="st-note">
          {onAnswer
            ? "A test answer. It is counted on this dashboard until the page reloads."
            : "A preview of what people see. Nothing here is kept."}
        </p>
        {step === "rank" && (
          <>
            <h2 id="try-h" tabIndex={-1} ref={title}>
              {d.question || titleOf(d)}
            </h2>
            {d.background && <p>{d.background}</p>}
            {d.documents.some((x) => safeLink(x.url)) && (
              <p>
                Read more:{" "}
                {d.documents.map((x, i) => {
                  const href = safeLink(x.url);
                  return href ? (
                    <span key={i}>
                      {i ? ", " : ""}
                      <a href={href} target="_blank" rel="noreferrer">
                        {x.title}
                      </a>
                    </span>
                  ) : null;
                })}
              </p>
            )}
            <p className="st-sub">
              Put the alternatives in order, favorite first. They are drafts for discussion.{" "}
              {d.authority}
            </p>
            <RankCards d={d} order={order} onPlace={place} />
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
              <button type="button" className="b p" onClick={() => setStep("live")}>
                Next: could you live with them?
              </button>
              <button type="button" className="b" onClick={() => box.current?.close()}>
                Close
              </button>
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
              <button type="button" className="b" onClick={() => setStep("rank")}>
                Back to the ranking
              </button>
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
            <div className="st-act">
              <button type="button" className="b p" onClick={() => box.current?.close()}>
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
  order: string[];
  onPlace: (id: string, to: number) => void;
}) {
  const { d, order } = props;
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
              <p>{a.does}</p>
              <p>Helps: {a.helps || "not written yet"}</p>
              <p>Costs: {a.costs || "not written yet"}</p>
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
