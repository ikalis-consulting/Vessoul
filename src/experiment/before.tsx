import { useEffect, useRef, useState } from "react";
import type { StepProps } from "./ExperimentPage";
import { personLabel } from "./graph";
import {
  and,
  bothImportant,
  groupLines,
  heard,
  tally,
  upper,
  yourLines,
  type Ballot,
  type Heard,
} from "./measure";
import { LiveWith, Next, OrderLine, Simulated, Title, cardOf } from "./parts";
import { planName } from "./record";
import { CardWords, RankList } from "./RankList";
import { Scene } from "./Scene";
import { allHeard, ownOpen, ratingsOpen, repliesOpen, type Own } from "./state";

// Steps 1 to 5: what one person thinks, and then what the group thinks.

export function Story({ s, state, act }: StepProps) {
  return (
    <>
      <div className="ng-hero">
        <Scene />
      </div>
      <div className="in ng-in">
        <div className="ng-open">
          <div>
            <Title kick={`A made-up town: ${s.town}`}>The option nobody chose</Title>
            <p className="ng-sub">
              What might we discover together that none of us would have chosen alone?
            </p>
          </div>
          <div className="ng-tale">
            <p>
              The cannery closed in spring. Its lot is the last open piece of the waterfront, and
              now the town owns it.
            </p>
            <p>
              Three plans are on the table. There is room for one. Each has people who need it, and
              each leaves someone out.
            </p>
            <p>
              The town council will decide, after it has heard from people like you. You live here
              too. Say what you think first. Then find out what your neighbors need.
            </p>
          </div>
        </div>
        <section aria-labelledby="plans">
          <h2 id="plans" className="ng-rule">
            {s.question}
          </h2>
          <div className="ng-three">
            {s.plans.map((p) => {
              const card = cardOf(s, state, p.id);
              return (
                <article key={p.id} className="ng-plan">
                  <div className="ng-pic">
                    <Scene parts={card.parts} crop />
                  </div>
                  <h3>{p.name}</h3>
                  <CardWords card={card} />
                </article>
              );
            })}
          </div>
        </section>
        <Next onClick={() => act({ do: "next" })}>Say what matters to you</Next>
        <p className="soft">Ten short steps. No account needed.</p>
      </div>
    </>
  );
}

const ASKS: [keyof Own, string, string][] = [
  ["concern", "One concern", "What worries you about changing the waterfront?"],
  ["priority", "One priority", "What should any plan protect or provide?"],
  ["idea", "One idea", "Something none of the three plans has. You can build with it later."],
];

export function Share({ state, act }: StepProps) {
  const open = ownOpen(state);
  const any = Object.values(state.own).some((t) => t.trim());
  return (
    <div className="in ng-in ng-narrow">
      <Title>What matters to you here?</Title>
      <p>
        Write before you read anyone else, so the words are your own. A few words each is enough,
        and you can leave any of them empty.
      </p>
      {ASKS.map(([key, label, hint]) => (
        <div key={key} className="ng-field">
          {open ? (
            <>
              <label htmlFor={`own-${key}`}>{label}</label>
              <p className="soft" id={`hint-${key}`}>
                {hint}
              </p>
              <textarea
                id={`own-${key}`}
                aria-describedby={`hint-${key}`}
                maxLength={key === "idea" ? 60 : 160}
                value={state.own[key]}
                onChange={(e) => act({ do: "own", change: { [key]: e.target.value } })}
              />
            </>
          ) : (
            <>
              <b>{label}</b>
              <p>{state.own[key].trim() ? `“${state.own[key].trim()}”` : "Left empty."}</p>
            </>
          )}
        </div>
      ))}
      {open ? (
        <>
          <Next onClick={() => act({ do: "next" })}>
            {any ? "Done, show me what others said" : "Skip, show me what others said"}
          </Next>
          <p className="soft">Your words can’t be changed after this. Nobody else sees them.</p>
        </>
      ) : (
        <p className="soft">These closed when you started reading what others said.</p>
      )}
    </div>
  );
}

const SCALE = [
  "Unimportant",
  "Slightly important",
  "Moderately important",
  "Important",
  "Very important",
];

export function Discover({ s, state, act }: StepProps) {
  const { queue, ratings } = state;
  const open = ratingsOpen(state);
  const firstLeft = queue.findIndex((id) => ratings[id] === undefined);
  const [at, setAt] = useState(firstLeft < 0 ? queue.length : firstLeft);
  const card = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) card.current?.focus({ preventScroll: true });
  }, [at]);
  const show = (n: number) => {
    moved.current = true;
    setAt(n);
  };
  const thought = s.thoughts.find((t) => t.id === queue[at]);
  const given = thought && ratings[thought.id];
  const rated = queue.filter((id) => ratings[id]).length;
  const rate = (n: number | null) => {
    act({ do: "rate", id: thought!.id, n });
    show(at + 1);
  };
  return (
    <div className="in ng-in ng-narrow">
      <Title>How important is each thought to you?</Title>
      <p>
        {queue.length} thoughts from your neighbors, one at a time, in a random order. Nobody’s name
        is on them. You’ll see how others rated them after you rank the plans.
      </p>
      <Simulated>These thoughts were written for this example.</Simulated>
      {thought && open ? (
        <section className="ng-thought" aria-labelledby="thought">
          <p className="ng-kick">
            Thought {at + 1} of {queue.length}
          </p>
          <h2 id="thought" ref={card} tabIndex={-1}>
            “{thought.says}”
          </h2>
          <div className="ng-scale" role="group" aria-label="How important is this to you?">
            {SCALE.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={given === i + 1}
                onClick={() => rate(i + 1)}
              >
                <b>{i + 1}</b>
                <span>{label}</span>
              </button>
            ))}
          </div>
          <p className="ng-ends" aria-hidden="true">
            <span>1: {SCALE[0]}</span>
            <span>5: {SCALE[4]}</span>
          </p>
          <div className="row">
            <button className="b" type="button" onClick={() => rate(null)}>
              Skip this one
            </button>
            {at > 0 && (
              <button className="lnk" type="button" onClick={() => show(at - 1)}>
                Previous thought
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="ng-thought" aria-labelledby="thought">
          <h2 id="thought" ref={card} tabIndex={-1}>
            You rated {rated} and skipped {queue.length - rated}.
          </h2>
          <ul className="ng-rated">
            {queue.map((id) => {
              const n = ratings[id];
              return (
                <li key={id}>
                  <span>“{s.thoughts.find((t) => t.id === id)!.says}”</span>
                  <b>{n ? `${n} of 5` : "Skipped"}</b>
                </li>
              );
            })}
          </ul>
          {open && (
            <button className="lnk" type="button" onClick={() => show(0)}>
              Go through them again
            </button>
          )}
        </section>
      )}
      {allHeard(state) && open && !thought && (
        <Next onClick={() => act({ do: "next" })}>Rank the three plans</Next>
      )}
    </div>
  );
}

export function Rank({ s, state, act }: StepProps) {
  return (
    <div className="in ng-in ng-narrow">
      <Title>Put the plans in your order</Title>
      <p>
        Your favorite goes first. Drag a card by its dots, or use the arrows. The group stays hidden
        until you confirm.
      </p>
      <RankList
        cards={state.order.map((id) => cardOf(s, state, id))}
        order={state.order}
        onPlace={(id, to) => act({ do: "place", id, to })}
      />
      <Why state={state} act={act} />
      <div className="ng-confirm">
        <p>
          <b>Your order:</b>{" "}
          {state.order.map((id, i) => `${i + 1}. ${planName(s, state, id)}`).join("  ")}
        </p>
        <Next onClick={() => act({ do: "lock" })}>Confirm my ranking</Next>
        <p className="soft">It is kept as it is, so you can compare it with your order later.</p>
      </div>
    </div>
  );
}

export const Why = ({ state, act }: Pick<StepProps, "state" | "act">) => (
  <div>
    <label htmlFor="why">Why this order? (optional)</label>
    <textarea
      id="why"
      maxLength={240}
      value={state.why}
      onChange={(e) => act({ do: "why", text: e.target.value })}
    />
  </div>
);

/** The second half of step 4: acceptance, asked before the group shows so nobody sways it. */
export function Acceptance({ s, state, act }: StepProps) {
  const open = repliesOpen(state);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Only when this has just replaced the ranking, not when someone comes back to it.
    if (!open) return;
    top.current?.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [open]);
  return (
    <div className="in ng-in ng-narrow" ref={top}>
      <Title kick="Your order is locked in">Could you live with each plan?</Title>
      <OrderLine s={s} state={state} round={state.rounds[0]!} />
      <p>
        This is a different question from your order. You can rank a plan last and still live with
        it, or rank it first and still need something changed.
      </p>
      <LiveWith s={s} state={state} act={act} />
      {open && (
        <>
          <Next onClick={() => act({ do: "next" })}>Show me the group</Next>
          <p className="soft">
            An empty answer counts as no answer, never as a yes. These close when you see the group.
          </p>
        </>
      )}
    </div>
  );
}

const PLACES = ["First choice", "Second choice", "Last choice"];

const HeardList = ({ list }: { list: Heard[] }) => (
  <ul className="ng-heard">
    {list.map((h) => (
      <li key={h.thought.id}>
        <span>“{h.thought.says}”</span>
        <span className="ng-dots" aria-hidden="true">
          {Array.from({ length: h.of }, (_, i) => (
            <i key={i} className={i < h.important ? "on" : ""} />
          ))}
        </span>
        <b>
          {h.important} of {h.of}
        </b>
      </li>
    ))}
  </ul>
);

export function Group({ s, state, act }: StepProps) {
  const name = (id: string) => planName(s, state, id);
  const mine = state.rounds[0]!.order;
  const people: Ballot[] = [{ id: "you", name: "You", order: mine }, ...s.people];
  const rows = tally(
    s.plans.map((p) => p.id),
    people,
  );
  const all = heard(s, state.ratings);
  const shared = all.filter((h) => h.kind === "shared");
  const split = all.filter((h) => h.kind === "split");
  const rest = all.filter((h) => h.kind === "mixed");
  // Someone who wants what this visitor wants least.
  const other = s.people.find((p) => p.order[0] === mine.at(-1));
  const both = other ? bothImportant(s, state.ratings, other.id) : [];
  return (
    <div className="in ng-in">
      <Title>Five people, three plans</Title>
      <Simulated>The other four people are made up. Your ranking is counted with theirs.</Simulated>
      <div className="ng-three">
        {rows.map((r) => (
          <section key={r.id} className="ng-panel" aria-labelledby={`t-${r.id}`}>
            <h2 id={`t-${r.id}`}>{name(r.id)}</h2>
            <dl className="ng-places">
              {r.places.map((who, i) => (
                <div key={i}>
                  <dt>{PLACES[i]}</dt>
                  <dd>
                    <b className="ng-count">{who.length}</b>
                    <span>
                      {who.map((p) => (
                        <i key={p.id} className={p.id === "you" ? "me" : ""}>
                          {personLabel(p)}
                        </i>
                      ))}
                      {!who.length && <span className="soft">Nobody</span>}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p>
              In the top two for{" "}
              <b>
                {r.topTwo} of {people.length}
              </b>
            </p>
          </section>
        ))}
      </div>
      <div className="ng-two">
        <section>
          <h2 className="ng-rule">What stands out</h2>
          <ul className="ng-lines">
            {groupLines(rows, name).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="ng-rule">You and the others</h2>
          <ul className="ng-lines">
            {yourLines(mine, s.people, name).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      </div>
      <p className="soft">
        These are plain counts of what people prefer. They are not VESSOUL’s group ranking, and they
        don’t show who could live with a plan.
      </p>

      {other && (
        <section className="ng-voice" aria-labelledby="voice">
          <p className="ng-kick">{upper(other.name)} put your last choice first</p>
          <blockquote id="voice">“{other.says}”</blockquote>
          <p>
            {both.length
              ? `You want different plans, and you both called ${both.length === 1 ? "this" : "these"} important: ${and(both.map((t) => `“${t.says.replace(/\.$/, "")}”`))}.`
              : "You haven’t both called the same thought important yet."}
          </p>
          <label htmlFor="surprise">Did anything here surprise you? (optional)</label>
          <textarea
            id="surprise"
            maxLength={240}
            value={state.surprise}
            onChange={(e) => act({ do: "surprise", text: e.target.value })}
          />
        </section>
      )}

      <div className="ng-two">
        <section>
          <h2 className="ng-rule">Common ground</h2>
          <p>Nearly everyone rated these 4 or 5, whichever plan they put first.</p>
          {shared.length ? <HeardList list={shared} /> : <p>Nothing yet.</p>}
        </section>
        <section>
          <h2 className="ng-rule">Where people split</h2>
          <p>Some rated these 4 or 5, and others 1 or 2.</p>
          {split.length ? <HeardList list={split} /> : <p>Nothing yet.</p>}
        </section>
      </div>
      {!!rest.length && (
        <section>
          <h2 className="ng-rule">Also said</h2>
          <p>Fewer people rated these 4 or 5. That doesn’t make them wrong.</p>
          <HeardList list={rest} />
        </section>
      )}
      <p className="soft">
        The count is how many rated it 4 or 5. Thoughts you skipped are counted without you.
      </p>
      <Next onClick={() => act({ do: "next" })}>See how it all connects</Next>
    </div>
  );
}
