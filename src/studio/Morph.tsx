import { useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { and } from "@/experiment/measure";
import { currentConcerns } from "./analytics";
import { revisionProblems } from "./checks";
import { nextRound, studio, type Revision } from "./source";
import { altName, latestRound, nextLetter, type Answers, type Decision } from "./types";

type Kept = { id: string; keeps: string };
const keyOf = (p: Kept) => `${p.id}|${p.keeps}`;
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
/** A first sentence made only from the parts someone chose. They edit it from here. */
const draftOf = (kept: Kept[]) =>
  kept.length ? `A plan with ${and(kept.map((k) => lower(k.keeps)))}.` : "";

/**
 * Builds a revised alternative from parts of the others, then opens the next round with it.
 * Nothing here suggests, scores or predicts anything. The words are the organizer's.
 */
export function MorphStudio({ d, a }: { d: Decision; a: Answers }) {
  const client = useQueryClient();
  const round = latestRound(d)!;
  const letter = nextLetter(d);
  const concerns = currentConcerns(d, a);
  const [extra, setExtra] = useState<Kept[]>([]);
  const [kept, setKept] = useState<Kept[]>([]);
  const [words, setWords] = useState({ name: "", helps: "", costs: "" });
  /** Null until someone writes their own sentence. */
  const [does, setDoes] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [out, setOut] = useState("");
  const [say, setSay] = useState("");
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState("");
  const bank = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const parts = d.alternatives.flatMap((x) => [
    ...x.parts.map((keeps) => ({ id: x.id, keeps })),
    ...extra.filter((e) => e.id === x.id),
  ]);
  const isKept = (p: Kept) => kept.some((k) => keyOf(k) === keyOf(p));
  const made: Revision = { ...words, does: does ?? draftOf(kept), from: kept, answers };
  const problems = revisionProblems(d, made, out);
  const shown = tried ? problems : {};
  const count = Object.keys(shown).length;

  const keep = (key: string) => {
    const part = parts.find((p) => keyOf(p) === key);
    if (!part || isKept(part)) return;
    setKept((was) => [...was, part]);
    setSay(`${part.keeps} is now in alternative ${letter}.`);
  };
  const drop = (p: Kept) => {
    setKept((was) => was.filter((k) => keyOf(k) !== keyOf(p)));
    setSay(`${p.keeps} was taken out.`);
    requestAnimationFrame(() =>
      document.getElementById(`add-${keyOf(p)}`)?.focus({ preventScroll: true }),
    );
  };
  const onDrop = useRef(keep);
  onDrop.current = keep;
  const loose = parts
    .filter((p) => !isKept(p))
    .map(keyOf)
    .join("\n");
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import("./part-drag").then(({ dropParts }) => {
      if (!gone && bank.current && box.current)
        stop = dropParts(bank.current, box.current, (key) => onDrop.current(key));
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [loose]);

  const open = async () => {
    setTried(true);
    setFailed("");
    const wrong = Object.keys(problems)[0];
    if (wrong) {
      requestAnimationFrame(() => document.getElementById(`m-${wrong}`)?.focus());
      return;
    }
    const clean = {
      ...made,
      does: made.does.trim(),
      helps: words.helps.trim(),
      costs: words.costs.trim(),
    };
    try {
      await studio.save(nextRound(d, clean, out, new Date().toISOString()));
      await client.invalidateQueries({ queryKey: ["studio"] });
      window.scrollTo(0, 0);
    } catch (e) {
      setFailed(e instanceof Error ? e.message : "That didn’t work. Try again.");
    }
  };
  const field = (id: "name" | "does" | "helps" | "costs", label: string) => (
    <div className="st-field">
      <label htmlFor={`m-${id}`}>{label}</label>
      {id === "does" ? (
        <textarea
          id="m-does"
          value={made.does}
          aria-invalid={!!shown[id]}
          aria-describedby={shown[id] ? `me-${id}` : undefined}
          onChange={(e) => setDoes(e.target.value)}
        />
      ) : (
        <input
          id={`m-${id}`}
          value={words[id]}
          aria-invalid={!!shown[id]}
          aria-describedby={shown[id] ? `me-${id}` : undefined}
          onChange={(e) => setWords((was) => ({ ...was, [id]: e.target.value }))}
        />
      )}
      {id === "does" && does !== null && (
        <button type="button" className="lnk" onClick={() => setDoes(null)}>
          Write it from the parts again
        </button>
      )}
      {shown[id] && (
        <span className="st-err" id={`me-${id}`}>
          {shown[id]}
        </span>
      )}
    </div>
  );

  return (
    <div className="st-morph">
      <div ref={bank} className="st-bank">
        {d.alternatives.map((x) => (
          <section key={x.id} aria-labelledby={`bank-${x.id}`}>
            <h3 id={`bank-${x.id}`}>
              {x.letter}. {x.name}
            </h3>
            <ul>
              {parts
                .filter((p) => p.id === x.id)
                .map((p) => (
                  <li
                    key={keyOf(p)}
                    {...(isKept(p) ? { "data-in": true } : { "data-part": keyOf(p) })}
                  >
                    <span className={isKept(p) ? "" : "qgrip"} aria-hidden="true" />
                    <span>{p.keeps}</span>
                    {/* One button that stays put, so adding several parts never moves the page or the focus. */}
                    <button
                      type="button"
                      className="b"
                      id={`add-${keyOf(p)}`}
                      onClick={() => (isKept(p) ? drop(p) : keep(keyOf(p)))}
                    >
                      {isKept(p) ? "Take out" : "Add"}
                      <span className="sronly"> {p.keeps}</span>
                    </button>
                  </li>
                ))}
            </ul>
            <NewPart
              name={x.name}
              id={x.id}
              onAdd={(keeps) => {
                const part = { id: x.id, keeps };
                if (!parts.some((p) => keyOf(p) === keyOf(part))) setExtra((was) => [...was, part]);
                if (!isKept(part)) setKept((was) => [...was, part]);
                setSay(`${keeps} is now in alternative ${letter}.`);
              }}
            />
          </section>
        ))}
      </div>
      <form
        className="st-made"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void open();
        }}
      >
        <div className="st-drop" ref={box} id="m-from" tabIndex={-1}>
          <h3>Alternative {letter}</h3>
          {kept.length ? (
            <ul>
              {kept.map((p) => (
                <li key={keyOf(p)}>
                  <span>
                    {p.keeps} <small>from {altName(d, p.id)}</small>
                  </span>
                  <button
                    type="button"
                    className="st-icon"
                    aria-label={`Take out ${p.keeps}`}
                    onClick={() => drop(p)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Drag parts here, or choose Add. Something has to stay out, so say what under costs.
            </p>
          )}
          {shown["from"] && <p className="st-err">{shown["from"]}</p>}
        </div>
        <p className="sronly" role="status">
          {say}
        </p>
        {field("name", "Name")}
        {field("does", "What would happen")}
        {field("helps", "Who it helps")}
        {field("costs", "What it costs, or who gives something up")}
        {concerns.length > 0 && (
          <fieldset className="st-pick">
            <legend>Which concerns is it written to answer? (optional)</legend>
            {concerns.map((c) => (
              <label key={c.id}>
                <input
                  type="checkbox"
                  checked={answers.includes(c.id)}
                  onChange={(e) =>
                    setAnswers((was) =>
                      e.target.checked ? [...was, c.id] : was.filter((x) => x !== c.id),
                    )
                  }
                />
                <span>
                  “{c.text}” <small>About {altName(d, c.about)}</small>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <fieldset className="st-pick" id="m-out" tabIndex={-1}>
          <legend>Which alternative does it replace in round {round.n + 1}?</legend>
          {round.options.map((id) => (
            <label key={id}>
              <input type="radio" name="m-out" checked={out === id} onChange={() => setOut(id)} />
              <span>{altName(d, id)}</span>
            </label>
          ))}
          {shown["out"] && <p className="st-err">{shown["out"]}</p>}
        </fieldset>
        <p className="st-sub">
          Everyone ranks and answers again, because earlier answers were about other alternatives.
          Round {round.n} stays as it was. Nobody has said they accept {letter}.
        </p>
        {count > 0 && (
          <p className="st-err" role="alert">
            {count === 1 ? "1 thing is" : `${count} things are`} missing.
          </p>
        )}
        {failed && (
          <p className="st-err" role="alert">
            {failed}
          </p>
        )}
        {d.source === "example" ? (
          <p className="st-quiet">
            You can try this out here, but an example can’t be changed. To run round {round.n + 1},
            copy the example as a draft from the workspace.
          </p>
        ) : (
          <div>
            <button type="submit" className="b p">
              Open round {round.n + 1} with {letter}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

function NewPart(props: { id: string; name: string; onAdd: (keeps: string) => void }) {
  const [text, setText] = useState("");
  const add = () => {
    if (!text.trim()) return;
    props.onAdd(text.trim());
    setText("");
  };
  return (
    <div className="st-newpart">
      <label htmlFor={`part-${props.id}`}>
        Another part<span className="sronly"> of {props.name}</span>
      </label>
      <div>
        <input
          id={`part-${props.id}`}
          value={text}
          maxLength={80}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            add();
          }}
        />
        <button type="button" className="b" onClick={add}>
          <Plus aria-hidden="true" />
          <span className="sronly">Add this part of {props.name}</span>
        </button>
      </div>
    </div>
  );
}
