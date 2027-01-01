import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { unanswered } from "./analytics";
import { day } from "./Shell";
import { decide, studio } from "./source";
import { altName, latestRound, type Answers, type Decision, type Task } from "./types";

const dayOnly = (date: string) => day(`${date}T00:00:00Z`);

export function Outcome({ d }: { d: Decision }) {
  const o = d.outcome!;
  return (
    <div className="st-list">
      <p>
        <b>{altName(d, o.option)}</b>, recorded {day(o.at)} by the {d.owner.toLowerCase()}.
      </p>
      {o.reasons && <p>{o.reasons}</p>}
      <h3 style={{ marginTop: 18 }}>Who does what</h3>
      <Tasks tasks={o.tasks} />
      {o.followUp && <p>Follow-up on {dayOnly(o.followUp)}.</p>}
    </div>
  );
}
export function Tasks({ tasks }: { tasks: Task[] }) {
  if (!tasks.length) return <p>Nobody has been named to carry this out yet.</p>;
  return (
    <div className="st-scroll" tabIndex={0} role="region" aria-label="Who does what">
      <table className="st-table">
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col">Who</th>
            <th scope="col">By</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.what + t.who}>
              <th scope="row">{t.what}</th>
              <td>{t.who || "Not named"}</td>
              <td>{t.by ? dayOnly(t.by) : "No date"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Closing a decision needs a written reply to every current concern (DR-02). */
export function RecordDecision({ d, a }: { d: Decision; a: Answers }) {
  const client = useQueryClient();
  const options = latestRound(d)?.options ?? [];
  const concerns = unanswered(d, a);
  const [option, setOption] = useState("");
  const [reasons, setReasons] = useState("");
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [tasks, setTasks] = useState<Task[]>([{ what: "", who: "", by: "" }]);
  const [followUp, setFollowUp] = useState("");
  const [problem, setProblem] = useState("");
  const task = (i: number, change: Partial<Task>) =>
    setTasks((all) => all.map((t, j) => (j === i ? { ...t, ...change } : t)));

  const record = async () => {
    if (!option) return setProblem("Choose the alternative that was decided.");
    if (!reasons.trim()) return setProblem("Say why, in a sentence or two.");
    const left = concerns.filter((c) => !replies[c.id]?.trim()).length;
    if (left)
      return setProblem(
        left === 1 ? "1 concern still needs a reply." : `${left} concerns still need a reply.`,
      );
    try {
      await studio.save(
        decide(
          d,
          {
            option,
            reasons: reasons.trim(),
            tasks: tasks.filter((t) => t.what.trim()),
            followUp,
            at: new Date().toISOString(),
          },
          { ...d.replies, ...replies },
        ),
      );
      await client.invalidateQueries({ queryKey: ["studio"] });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That didn’t work. Try again.");
    }
  };

  return (
    <form
      className="st-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void record();
      }}
    >
      <fieldset className="w st-pick">
        <legend>What was decided?</legend>
        {options.map((id) => (
          <label key={id}>
            <input
              type="radio"
              name="decided"
              checked={option === id}
              onChange={() => setOption(id)}
            />
            <span>{altName(d, id)}</span>
          </label>
        ))}
      </fieldset>
      <div className="w st-field">
        <label htmlFor="o-why">Why?</label>
        <textarea id="o-why" value={reasons} onChange={(e) => setReasons(e.target.value)} />
      </div>
      {concerns.length > 0 && (
        <fieldset className="w">
          <legend>Reply to every concern</legend>
          {concerns.map((c) => (
            <div className="st-field" key={c.id} style={{ marginBottom: 14 }}>
              <label htmlFor={`o-${c.id}`}>“{c.text}”</label>
              <small>About {altName(d, c.about)}</small>
              <textarea
                id={`o-${c.id}`}
                value={replies[c.id] ?? ""}
                onChange={(e) => setReplies((r) => ({ ...r, [c.id]: e.target.value }))}
              />
            </div>
          ))}
        </fieldset>
      )}
      <fieldset className="w">
        <legend>Who does what? (optional)</legend>
        {tasks.map((t, i) => (
          <div className="st-task" key={i}>
            <div>
              <label htmlFor={`t-what-${i}`}>Task</label>
              <input
                id={`t-what-${i}`}
                value={t.what}
                onChange={(e) => task(i, { what: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor={`t-who-${i}`}>Who</label>
              <input
                id={`t-who-${i}`}
                value={t.who}
                onChange={(e) => task(i, { who: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor={`t-by-${i}`}>By</label>
              <input
                id={`t-by-${i}`}
                type="date"
                value={t.by}
                onChange={(e) => task(i, { by: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="b"
              onClick={() => setTasks((all) => all.filter((_, j) => j !== i))}
            >
              Remove<span className="sronly"> task {i + 1}</span>
            </button>
          </div>
        ))}
        <button
          type="button"
          className="b"
          onClick={() => setTasks((all) => [...all, { what: "", who: "", by: "" }])}
        >
          <Plus aria-hidden="true" /> Add a task
        </button>
      </fieldset>
      <div className="st-field">
        <label htmlFor="o-follow">Follow-up date (optional)</label>
        <input
          id="o-follow"
          type="date"
          value={followUp}
          onChange={(e) => setFollowUp(e.target.value)}
        />
      </div>
      <div className="st-act w">
        <button type="submit" className="b p">
          Record the decision
        </button>
        {problem && (
          <p className="st-err" role="alert">
            {problem}
          </p>
        )}
      </div>
    </form>
  );
}
