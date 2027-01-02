import { Button } from "@/components/ui/button";
import { unansweredConditions, type DecisionReview } from "@/atlas/review";

type Round = DecisionReview["rounds"][number];
type Condition = Round["conditions"][number];
type Draft = { reply?: string; revision?: string };

type Props = {
  question: string;
  data: DecisionReview | null;
  error: string;
  loading: boolean;
  saving: string;
  drafts: Record<string, Draft>;
};

const neutralButton = "b hover:bg-transparent hover:text-current";
const primaryButton = "b p hover:bg-primary hover:text-primary-foreground";

function ReviewHeader() {
  return (
    <div className="review-header">
      <p className="eyebrow">Decision Review</p>
      <h2 id="review-heading" tabIndex={-1}>Can you live with this?</h2>
      <p>
        The organizer is the decision owner. A “No” calls for review, not a veto. The owner answers every current condition in writing before closing.
      </p>
      <p className="soft">Conditions have no names. In small groups, the wording may still identify someone.</p>
    </div>
  );
}

function OwnerReplies({ condition, data }: { condition: Condition; data: DecisionReview }) {
  return (
    <>
      {condition.replies.map((reply, index) => (
        <div className="review-reply" key={`${condition.id}-${index}`}>
          <strong>Owner response {index + 1}</strong>
          <p>{reply.text}</p>
          {reply.revision ? (
            <>
              <p><strong>Proposed revision · human-written draft</strong><br />{reply.revision}</p>
              {data.organizer && !data.closed && condition.current ? (
                <Button
                  type="button"
                  variant="ghost"
                  className={neutralButton}
                  data-a="reviewrevision"
                  data-v={`${condition.id}:${index}`}
                >
                  Use revision in new-option form
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      ))}
    </>
  );
}

export function DecisionReviewView({ question, data, error, loading, saving, drafts }: Props) {
  let conditionIndex = 0;
  const condition = (item: Condition) => {
    const index = conditionIndex++;
    const draft = drafts[item.id] ?? {};
    return (
      <article className="review-condition" data-state={item.replies.length ? "answered" : "awaiting"} key={item.id}>
        <h4>
          Condition {index + 1} · {item.kind === "no" ? "No" : "Yes, with a concern"}
          {item.current ? "" : " · historical"}
        </h4>
        <p className="quote">{item.text || "No reason given"}</p>
        <OwnerReplies condition={item} data={data!} />
        {item.current && !item.replies.length ? <p className="note">Awaiting a written owner response.</p> : null}
        {data?.organizer && !data.closed && item.current ? (
          <form data-review-form={item.id}>
            <label htmlFor={`review-reply-${item.id}`}>Written owner response to condition {index + 1}</label>
            <textarea
              id={`review-reply-${item.id}`}
              data-review-input={`${item.id}:reply`}
              maxLength={1500}
              required
              defaultValue={draft.reply ?? ""}
            />
            <label htmlFor={`review-revision-${item.id}`}>Proposed revision for condition {index + 1} (optional draft)</label>
            <textarea
              id={`review-revision-${item.id}`}
              data-review-input={`${item.id}:revision`}
              maxLength={700}
              defaultValue={draft.revision ?? ""}
            />
            <p className="soft">Saving this reply does not change an option or anyone’s answer.</p>
            <Button
              type="submit"
              variant="ghost"
              className={primaryButton}
              disabled={Boolean(saving)}
            >
              {saving === item.id ? "Saving owner response…" : item.replies.length ? "Add another owner response" : "Save owner response"}
            </Button>
          </form>
        ) : null}
      </article>
    );
  };

  const header = <ReviewHeader />;
  const waiting = data ? unansweredConditions(data) : 0;
  const status = error || (loading
    ? "Loading Decision Review. Your answers are safe."
    : saving
      ? "Saving your response…"
      : data?.closed
        ? "This question is closed. Closure does not mean everyone accepts it."
        : data
          ? waiting === 1
            ? "1 current condition awaits a written owner response."
            : `${waiting} current conditions await a written owner response.`
          : "Open the review to read recorded versions and written responses.");

  if (!data) {
    return (
      <section className="box decision-review" id="decision-review" aria-busy={loading}>
        {header}
        <p className={`review-status${error ? " error" : ""}`} role={error ? "alert" : "status"}>{status}</p>
        <Button type="button" variant="ghost" className={neutralButton} data-a="reviewopen" disabled={loading}>
          {error ? "Try Decision Review again" : "Open Decision Review"}
        </Button>
      </section>
    );
  }

  const current = data.rounds.filter((round) => round.current);
  const currentRound = current[0];
  const conditions = current.flatMap((round) => round.conditions.filter((item) => item.current));
  const names = new Map((currentRound?.options ?? []).map((option) => [option.id, option.label]));
  const counts = currentRound?.counts;

  return (
    <section className="box decision-review" id="decision-review" aria-busy={loading || Boolean(saving)}>
      {header}
      <p className={`review-status${error ? " error" : ""}`} role={error ? "alert" : "status"}>{status}</p>
      <div className="review-toolbar">
        <Button type="button" variant="ghost" className={neutralButton} data-a="reviewopen" disabled={loading || Boolean(saving)}>
          Refresh Decision Review
        </Button>
      </div>

      {currentRound ? (
        <section className="review-current" aria-labelledby="review-current-title">
          <p className="eyebrow">Current proposal</p>
          <h3 id="review-current-title">{question}</h3>
          <p className="soft">The group order below shows preference, not acceptance.</p>
          <ol className="review-proposal">
            {currentRound.order.map((item) => (
              <li key={item.id}>
                <span className="review-place">{item.place}</span>
                <span>{names.get(item.id) || "Earlier option"}</span>
              </li>
            ))}
          </ol>
          <Button type="button" variant="ghost" className={primaryButton} data-a="reviewlive">
            Answer “Can you live with this?”
          </Button>
        </section>
      ) : null}

      <section className="review-conditions" aria-labelledby="review-conditions-title">
        <h3 id="review-conditions-title">Current conditions</h3>
        {conditions.length ? conditions.map(condition) : (
          <p>No current conditions have been recorded. People who have not answered are not counted as accepting.</p>
        )}
      </section>

      {counts ? (
        <section className="review-acceptance" aria-labelledby="review-acceptance-title">
          <h3 id="review-acceptance-title">Acceptance for this exact version</h3>
          <p><strong>{counts.yes + counts.but} of {counts.total}</strong> can live with it.</p>
          <ul className="review-counts">
            <li><b>{counts.yes}</b> yes</li>
            <li><b>{counts.but}</b> yes, with a concern</li>
            <li><b>{counts.no}</b> no</li>
            <li><b>{counts.unanswered}</b> not answered</li>
          </ul>
          <p>Concerns and a “No” need review. People who have not answered are not counted as accepting.</p>
        </section>
      ) : null}

      <section className="review-history-section" aria-labelledby="review-history-title">
        <h3 id="review-history-title">Chronological round history</h3>
        <ol className="review-history">
          {data.rounds.map((round, index) => {
            const previous = index ? data.rounds[index - 1] : undefined;
            const old = new Map((previous?.options ?? []).map((option) => [option.id, option]));
            const roundNames = new Map(round.options.map((option) => [option.id, option.label]));
            const added = previous ? round.options.filter((option) => !old.has(option.id)) : [];
            const removed = previous ? previous.options.filter((option) => !roundNames.has(option.id)) : [];
            const changed = previous ? round.options.filter((option) => {
              const before = old.get(option.id);
              return before && (before.label !== option.label || before.detail !== option.detail);
            }) : [];
            return (
              <li className="review-round" key={round.id}>
                <div className="review-round-heading">
                  <h4>Recorded version {index + 1}</h4>
                  <span className="review-version">{round.current ? "Current" : "Earlier"}</span>
                </div>
                <p className="soft">
                  Recorded {round.at.slice(0, 10)}. {round.wordingAtReveal ? "Wording recorded at reveal." : "Earlier wording was not recorded. These words were recorded when the review opened."}
                </p>
                {previous ? (
                  <p>Added: {added.map((option) => option.label).join("; ") || "none"}. Removed: {removed.map((option) => option.label).join("; ") || "none"}. Changed wording: {changed.map((option) => option.label).join("; ") || "none"}.</p>
                ) : null}
                <details>
                  <summary>Recorded option wording</summary>
                  <ul>
                    {round.options.map((option) => (
                      <li key={option.id}><strong>{option.label}</strong>{option.detail ? <p>{option.detail}</p> : null}</li>
                    ))}
                  </ul>
                </details>
                <p><strong>Group order · preference, not acceptance</strong></p>
                <ol>
                  {round.order.map((item) => <li key={item.id}>{item.place}. {roundNames.get(item.id) || "Earlier option"}</li>)}
                </ol>
                <p><strong>Acceptance for this exact version</strong></p>
                <p>{round.counts.yes} yes · {round.counts.but} yes with a concern · {round.counts.no} no · {round.counts.unanswered} not answered, out of {round.counts.total} rankings at recording.</p>
                {round.conditions.filter((item) => !item.current).map(condition)}
              </li>
            );
          })}
        </ol>
        {data.unrecorded.map((round) => (
          <p className="review-unrecorded" key={round.round}>Earlier round ({round.round.split("|").length} options): {round.count} ranked. Earlier wording was not recorded.</p>
        ))}
      </section>
    </section>
  );
}
