import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  HIGH,
  LOW,
  MIN_PEOPLE,
  PRICES,
  answerCounts,
  anyPrice,
  councilPage,
  councilText,
  fit,
  fitCount,
  limitsText,
  missingRoles,
  mostPeople,
  mostPeopleText,
  peopleWord,
  standings,
  type Fit,
  type Limits,
  type Live,
  type Person,
  type Round,
  type Standing,
} from "./group";
import { CHECKED, PASSES, PLANS, ROLES, SOURCES, type Plan } from "./plans";

// One group, one shared device. Answers stay in memory: AGENTS.md rules out browser storage, and nothing is sent.

type View = "question" | "rank" | "live" | "limits" | "saved" | "group" | "page";
type Draft = Person & { pass: number | null; at: number };

const STEPS = 5;
const ANSWERS: [Live, string][] = [
  ["yes", "Yes"],
  ["but", "Yes, with a concern"],
  ["no", "No"],
];

function shuffled(ids: string[]) {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const newDraft = (plans: Plan[]): Draft => ({
  role: "",
  order: shuffled(plans.map((p) => p.id)),
  live: {},
  limits: null,
  pass: null,
  at: 0,
});

export function GaragePage() {
  const [view, setView] = useState<View>("question");
  const [round, setRound] = useState<Round>({ plans: PLANS, people: [] });
  const [earlier, setEarlier] = useState<Round[]>([]);
  // Drawn only in the browser, so the random order can't differ from the server's HTML.
  const [draft, setDraft] = useState<Draft | null>(null);
  const main = useRef<HTMLElement>(null);
  const moved = useRef(false);

  useEffect(() => setDraft(newDraft(PLANS)), []);

  const at = draft?.at ?? 0;
  useEffect(() => {
    if (!moved.current) return;
    main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [view, at]);

  const answered = round.people.length;
  const started = answered > 0 || earlier.length > 0 || view !== "question";
  useEffect(() => {
    if (!started) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [started]);

  const go = (next: View) => {
    moved.current = true;
    setView(next);
  };
  const edit = (change: Partial<Draft>) => setDraft((d) => d && { ...d, ...change });
  const nextPerson = (plans = round.plans) => {
    setDraft(newDraft(plans));
    go("question");
  };
  const add = (limits: Limits | null) => {
    if (!draft) return;
    const { role, order, live } = draft;
    setRound((r) => ({ ...r, people: [...r.people, { role, order, live, limits }] }));
    setDraft(newDraft(round.plans));
    go("saved");
  };

  let body: ReactNode = null;
  if (view === "saved")
    body = (
      <Saved
        n={answered}
        onNext={() => nextPerson()}
        onShow={() => go("group")}
        onDelete={() => {
          setRound((r) => ({ ...r, people: r.people.slice(0, -1) }));
          go(answered > 1 ? "saved" : "question");
        }}
      />
    );
  else if (view === "group")
    body = (
      <Group
        round={round}
        earlier={earlier}
        onNext={() => nextPerson()}
        onPage={() => go("page")}
        onPlan={(plan) => {
          const plans = [...round.plans, plan];
          setEarlier((e) => [...e, round]);
          setRound({ plans, people: [] });
          nextPerson(plans);
        }}
        onReset={() => {
          setEarlier([]);
          setRound({ plans: PLANS, people: [] });
          nextPerson(PLANS);
        }}
      />
    );
  else if (view === "page")
    body = <Council round={round} earlier={earlier} onBack={() => go("group")} />;
  else if (view === "question")
    body = <Question draft={draft} edit={edit} onNext={() => go("rank")} plans={round.plans} />;
  else if (draft && view === "rank")
    body = (
      <Rank
        draft={draft}
        plans={round.plans}
        edit={edit}
        onBack={() => go("question")}
        onNext={() => {
          edit({ at: 0 });
          go("live");
        }}
      />
    );
  else if (draft && view === "live")
    body = (
      <LiveWith
        key={draft.at}
        draft={draft}
        plans={round.plans}
        edit={edit}
        onBack={() => (draft.at ? edit({ at: draft.at - 1 }) : go("rank"))}
        onNext={() => {
          if (draft.at < draft.order.length - 1) return edit({ at: draft.at + 1 });
          edit({ limits: draft.limits ?? anyPrice() });
          go("limits");
        }}
      />
    );
  else if (draft?.limits)
    body = (
      <SetLimits
        limits={draft.limits}
        onChange={(limits) => edit({ limits })}
        onBack={() => go("live")}
        onAdd={() => add(draft.limits)}
        onSkip={() => add(null)}
      />
    );

  return (
    <div className="gp ME">
      <header className="top">
        <div className="in">
          <a className="brand" href="/"><span className="bm" aria-hidden="true" /><span className="bw" aria-hidden="true" /><span className="sronly">Vessoul</span></a>
          <a className="b gp-map" href="/map" aria-label="Back to the map">
            <span aria-hidden="true">←</span> Map
          </a>
        </div>
      </header>
      <main id="main" ref={main}>
        <div className="in gp-in" key={view + at}>
          {body}
        </div>
      </main>
      <footer>
        <div className="in">
          <p>
            Working prototype, not run or approved by the City of Biddeford. Answers stay on this
            page. They aren’t saved or sent, and reloading clears them.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <div className="gp-step">
      <p>
        Step {n} of {STEPS}: {label}
      </p>
      <div className="gp-bar" aria-hidden="true">
        <i style={{ width: `${(n / STEPS) * 100}%` }} />
      </div>
    </div>
  );
}

const Title = ({ children }: { children: ReactNode }) => <h1 tabIndex={-1}>{children}</h1>;

function Question(props: {
  draft: Draft | null;
  plans: Plan[];
  edit: (d: Partial<Draft>) => void;
  onNext: () => void;
}) {
  const { draft, edit, onNext, plans } = props;
  const pass = draft?.pass ?? null;
  const picked = pass === null ? undefined : PASSES[pass];
  return (
    <>
      <Step n={1} label="The question" />
      <Title>What should Biddeford charge for monthly garage passes?</Title>
      <p>
        The company that runs the Pearl Street garage wants to raise prices for the first time since
        it opened in 2021. The City Council decides. No vote date was found on {CHECKED}.
      </p>
      <fieldset className="gp-pick">
        <legend>Which pass do you have, or would you buy?</legend>
        <p className="gp-hit" role="status">
          {picked ? (
            <>
              <b>${picked.proposed - picked.now} more a month</b>
              <span>
                ${(picked.proposed - picked.now) * 12} more a year under the proposed prices
              </span>
            </>
          ) : (
            <span>Pick a pass to see what would change for you.</span>
          )}
        </p>
        {PASSES.map((p, i) => (
          <label key={p.name}>
            <input
              type="radio"
              name="pass"
              checked={pass === i}
              disabled={!draft}
              onChange={() => edit({ pass: i })}
            />
            <span>{p.name}</span>
            <b>
              ${p.now} to ${p.proposed}
            </b>
            <i aria-hidden="true" style={{ width: `${(p.proposed / 250) * 100}%` }}>
              <u style={{ width: `${(p.now / p.proposed) * 100}%` }} />
            </i>
          </label>
        ))}
      </fieldset>
      <p className="soft">
        Solid is today’s price. Stripes are the increase. The group never sees your pass.
      </p>
      <div className="gp-two">
        <section className="gp-panel">
          <h2>Why raise them</h2>
          <p>
            The garage has 644 spaces and 499 are in use. New buildings nearby will need about 200
            more. The city also pays $130,000 to $217,000 every six months, because the garage earns
            too little. That could drop to about $52,000.
          </p>
        </section>
        <section className="gp-panel">
          <h2>Why not</h2>
          <p>
            One city councilor said it could burden people with nowhere else to park. A business
            owner nearby worries that customers will avoid the garage and use the lot meant for
            staff.
          </p>
        </section>
      </div>
      <details>
        <summary>Sources, and where they disagree</summary>
        <p>
          <a href={SOURCES.herald}>Portland Press Herald, December 11, 2026</a> gives the prices
          shown here.
        </p>
        <p>
          <a href={SOURCES.bay}>Saco Bay News, December 3, 2026</a> says nights and weekends would
          be $40, not $45, and that weekdays cost $59 today, not $50.{" "}
          <a href={SOURCES.city}>The city’s page</a> lists $50. Last checked {CHECKED}.
        </p>
      </details>
      <fieldset className="gp-chips">
        <legend>How does this affect you?</legend>
        {[...ROLES, { id: "", says: "I’d rather not say" }].map((r) => (
          <label key={r.id}>
            <input
              type="radio"
              name="role"
              checked={(draft?.role ?? "") === r.id}
              disabled={!draft}
              onChange={() => edit({ role: r.id })}
            />
            <span>{r.says}</span>
          </label>
        ))}
      </fieldset>
      <div className="gp-act">
        <button className="b p" type="button" disabled={!draft} onClick={onNext}>
          Rank the {plans.length} plans
        </button>
      </div>
      <p className="soft">
        For three or more people sharing one phone or computer. It takes about two minutes each. To
        see how it works first, <a href="/example">try the made-up example</a>.
      </p>
    </>
  );
}

function Price({ plan, pass }: { plan: Plan; pass: number | null }) {
  if (!plan.prices) return null;
  const show = (i: number) => plan.prices![i]!.map((p) => `$${p}`).join(", then ");
  return (
    <p className="gp-price">
      <span>{pass === null ? "24/7 pass" : "Your pass"}</span> <b>{show(pass ?? 2)}</b>
    </p>
  );
}

function PlanWords({ plan, pass }: { plan: Plan; pass: number | null }) {
  return (
    <>
      <Price plan={plan} pass={pass} />
      <p>{plan.does}</p>
      {plan.helps && (
        <dl>
          <dt>Helps</dt>
          <dd>{plan.helps}</dd>
          <dt>Costs</dt>
          <dd>{plan.costs}</dd>
        </dl>
      )}
      <p className="soft">{plan.tag}</p>
    </>
  );
}

function Rank(props: {
  draft: Draft;
  plans: Plan[];
  edit: (d: Partial<Draft>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { draft, plans, edit, onBack, onNext } = props;
  const { order } = draft;
  const [say, setSay] = useState("");
  const [drag, setDrag] = useState<{ id: string; dy: number } | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const byId = useMemo(() => new Map(plans.map((p) => [p.id, p])), [plans]);

  const place = (id: string, to: number) => {
    const next = order.filter((x) => x !== id);
    next.splice(to, 0, id);
    edit({ order: next });
    setSay(`${byId.get(id)?.name} is now number ${to + 1}.`);
  };
  const step = (id: string, by: -1 | 1) => {
    const to = order.indexOf(id) + by;
    place(id, to);
    // At the top or bottom that button switches off, so move to the other one.
    const stuck = to === 0 || to === order.length - 1;
    const want = stuck ? (by < 0 ? "down" : "up") : by < 0 ? "up" : "down";
    requestAnimationFrame(() => document.getElementById(`${want}-${id}`)?.focus());
  };
  const grab = (e: ReactPointerEvent, id: string) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, dy: 0 });
    start.current = e.clientY;
  };
  const start = useRef(0);
  const drop = () => {
    if (!drag || !list.current) return setDrag(null);
    const cards = [...list.current.children] as HTMLElement[];
    const from = order.indexOf(drag.id);
    const card = cards[from]!;
    const middle = card.offsetTop + drag.dy + card.offsetHeight / 2;
    const to = cards.filter(
      (c, i) => i !== from && c.offsetTop + c.offsetHeight / 2 < middle,
    ).length;
    setDrag(null);
    if (to !== from) place(drag.id, to);
  };

  return (
    <>
      <Step n={2} label="Your order" />
      <Title>Put the plans in your order</Title>
      <p>Favorite first. Use the arrows, or drag a card by its number.</p>
      <ol className="gp-rank" ref={list}>
        {order.map((id, i) => {
          const plan = byId.get(id)!;
          const on = drag?.id === id;
          return (
            <li
              key={id}
              className={on ? "on" : ""}
              style={on ? { transform: `translateY(${drag.dy}px)` } : undefined}
            >
              <div
                className="gp-grip"
                onPointerDown={(e) => grab(e, id)}
                onPointerMove={(e) => on && setDrag({ id, dy: e.clientY - start.current })}
                onPointerUp={drop}
                onPointerCancel={() => setDrag(null)}
              >
                {i + 1}
              </div>
              <div className="gp-plan">
                <h2>{plan.name}</h2>
                <PlanWords plan={plan} pass={draft.pass} />
              </div>
              <div className="gp-move">
                <button
                  type="button"
                  id={`up-${id}`}
                  aria-label={`Move ${plan.name} up`}
                  disabled={i === 0}
                  onClick={() => step(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  id={`down-${id}`}
                  aria-label={`Move ${plan.name} down`}
                  disabled={i === order.length - 1}
                  onClick={() => step(id, 1)}
                >
                  ↓
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="soft" role="status">
        {say || "The cards started in a random order."}
      </p>
      <div className="gp-act">
        <button className="b p" type="button" onClick={onNext}>
          This is my order
        </button>
      </div>
      <button className="lnk" type="button" onClick={onBack}>
        Back to the question
      </button>
    </>
  );
}

// "No" takes exactly as many taps as "Yes" (DR-08).
function LiveWith(props: {
  draft: Draft;
  plans: Plan[];
  edit: (d: Partial<Draft>) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { draft, plans, edit, onBack, onNext } = props;
  const id = draft.order[draft.at]!;
  const plan = plans.find((p) => p.id === id)!;
  const given = draft.live[id];
  const set = (answer: Live, why: string) =>
    edit({ live: { ...draft.live, [id]: { answer, why } } });
  return (
    <>
      <Step n={3} label={`Plan ${draft.at + 1} of ${draft.order.length}`} />
      <Title>Could you live with this plan?</Title>
      <section className="gp-panel gp-plan">
        <h2>{plan.name}</h2>
        <PlanWords plan={plan} pass={draft.pass} />
      </section>
      <p>It doesn’t have to be your favorite. It only has to be a result you’d accept.</p>
      <fieldset className="gp-three">
        <legend className="sronly">Your answer</legend>
        {ANSWERS.map(([a, label]) => (
          <label key={a}>
            <input
              type="radio"
              name="live"
              checked={given?.answer === a}
              onChange={() => set(a, given?.why ?? "")}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {given && given.answer !== "yes" && (
        <div>
          <label htmlFor="why">What would have to change? (optional)</label>
          <textarea
            id="why"
            maxLength={240}
            aria-describedby="whynote"
            value={given.why}
            onChange={(e) => set(given.answer, e.target.value)}
          />
          <p className="soft" id="whynote">
            Your group sees your words without a name. In a small group, people may still guess who
            wrote them.
          </p>
        </div>
      )}
      <div className="gp-act">
        <button className="b p" type="button" onClick={onNext}>
          {given ? "Next" : "Skip this one"}
        </button>
      </div>
      {!given && <p className="soft">A skip counts as no answer, never as a yes.</p>}
      <button className="lnk" type="button" onClick={onBack}>
        {draft.at ? "Previous plan" : "Back to my order"}
      </button>
    </>
  );
}

function Slider(props: {
  id: string;
  label: string;
  value: number;
  noLimit: number;
  onChange: (n: number) => void;
}) {
  const { id, label, value, noLimit, onChange } = props;
  const words = value === noLimit ? "No limit" : `$${value}`;
  return (
    <div className="gp-slide">
      <div>
        <label htmlFor={id}>{label}</label>
        <b aria-hidden="true">{words}</b>
      </div>
      <input
        id={id}
        type="range"
        min={LOW}
        max={HIGH}
        step={5}
        value={value}
        aria-valuetext={words}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}

function SetLimits(props: {
  limits: Limits;
  onChange: (l: Limits) => void;
  onBack: () => void;
  onAdd: () => void;
  onSkip: () => void;
}) {
  const { limits: l, onChange, onBack, onAdd, onSkip } = props;
  // The lowest price can never pass the highest.
  const set = (c: Partial<Limits>) => {
    const next = { ...l, ...c };
    if (c.lo !== undefined) next.hi = Math.max(next.hi, next.lo);
    if (c.hi !== undefined) next.lo = Math.min(next.lo, next.hi);
    next.hiIf = Math.max(next.hiIf, next.hi);
    onChange(next);
  };
  const deals: [Limits["renters"], string][] = [
    ["same", "No change for me"],
    ["higher", "I could go higher"],
    ["no", "I couldn’t live with that"],
  ];
  return (
    <>
      <Step n={4} label="Your limits" />
      <Title>What price could you live with?</Title>
      <p>
        This is for a 24/7 pass, in any space. It costs $65 now, and $95 is proposed. A higher price
        costs pass holders more. A lower one costs the city more.
      </p>
      <Slider
        id="lo"
        label="Lowest I could live with"
        value={l.lo}
        noLimit={LOW}
        onChange={(lo) => set({ lo })}
      />
      <Slider
        id="hi"
        label="Highest I could live with"
        value={l.hi}
        noLimit={HIGH}
        onChange={(hi) => set({ hi })}
      />
      <fieldset className="gp-chips">
        <legend>What if downtown renters with no other parking keep $65?</legend>
        {deals.map(([k, label]) => (
          <label key={k}>
            <input
              type="radio"
              name="renters"
              checked={l.renters === k}
              onChange={() => set({ renters: k })}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {l.renters === "higher" && (
        <Slider
          id="hiIf"
          label="Then the highest is"
          value={l.hiIf}
          noLimit={HIGH}
          onChange={(hiIf) => set({ hiIf })}
        />
      )}
      <p className="gp-panel" role="status">
        {limitsText(l)}
      </p>
      <div className="gp-act">
        <button className="b p" type="button" onClick={onAdd}>
          Add my answers
        </button>
      </div>
      <div className="row">
        <button className="lnk" type="button" onClick={onSkip}>
          Add my answers without limits
        </button>
        <button className="lnk" type="button" onClick={onBack}>
          Back to the plans
        </button>
      </div>
      <p className="soft">
        The group sees limits without names. In a small group, people may still guess.
      </p>
    </>
  );
}

function Chair({ label, empty }: { label: string; empty: boolean }) {
  return (
    <li className={empty ? "empty" : ""}>
      <svg viewBox="0 0 54 62" aria-hidden="true">
        <path d="M12 4h30v26H12zM8 32h38v8H8z" />
        <path d="M11 40v19M43 40v19" />
      </svg>
      {label}
    </li>
  );
}

function Saved(props: { n: number; onNext: () => void; onShow: () => void; onDelete: () => void }) {
  const { n, onNext, onShow, onDelete } = props;
  const enough = n >= MIN_PEOPLE;
  return (
    <>
      <Step n={4} label="Answers added" />
      <Title>
        {enough ? "You have enough for a group result" : "Now pass it to the next person"}
      </Title>
      <p>
        {enough
          ? `${n} people have answered. Add everyone who wants to take part before you show the result.`
          : `${n} of ${MIN_PEOPLE} people have answered. The result stays hidden until then, so nobody is swayed.`}
      </p>
      <ul className="gp-chairs">
        {Array.from({ length: Math.max(MIN_PEOPLE, n) }, (_, i) => (
          <Chair key={i} empty={i >= n} label={i < n ? "Answered" : "Waiting"} />
        ))}
      </ul>
      <div className="gp-act">
        <button className="b p" type="button" onClick={onNext}>
          Next person
        </button>
      </div>
      <div className="row">
        {enough && (
          <button className="b" type="button" onClick={onShow}>
            Show the group’s answers
          </button>
        )}
        <button className="lnk" type="button" onClick={onDelete}>
          Delete the answers I just added
        </button>
      </div>
    </>
  );
}

function Marks({ s }: { s: Standing }) {
  const marks = [
    ...Array<Live>(s.yes).fill("yes"),
    ...Array<Live>(s.but).fill("but"),
    ...Array<Live>(s.no).fill("no"),
    ...Array<"none">(s.none).fill("none"),
  ];
  return (
    <div className="gp-marks" aria-hidden="true">
      {marks.map((m, i) => (
        <i key={i} className={m}>
          {m === "no" ? "✕" : ""}
        </i>
      ))}
    </div>
  );
}

const Quotes = ({ words }: { words: string[] }) =>
  words.map((w, i) => <blockquote key={i}>“{w}”</blockquote>);

const FIT_WORDS: Record<Fit, string> = {
  yes: "Yes",
  high: "Too high",
  low: "Too low",
  deal: "Not if renters keep $65",
  none: "No limits given",
};

function PriceFinder({ people }: { people: Person[] }) {
  const [price, setPrice] = useState(95);
  const [keep, setKeep] = useState(false);
  const best = mostPeople(people);
  const n = people.length;
  const order = Object.keys(FIT_WORDS) as Fit[];
  const seats = people
    .map((p) => fit(p.limits, price, keep))
    .sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const at = (p: number) => `${((p - LOW) / (HIGH - LOW)) * 100}%`;
  return (
    <section className="gp-panel" aria-labelledby="finder">
      <h2 id="finder">Who does each price leave out?</h2>
      <div role="status">
        <p className="gp-found">
          At ${price}, {fitCount(people, price, keep)} of {n} could live with it
        </p>
        <ul className="gp-chairs">
          {seats.map((f, i) => (
            <Chair key={i} empty={f !== "yes"} label={FIT_WORDS[f]} />
          ))}
        </ul>
      </div>
      <div>
        <div className="gp-cols" aria-hidden="true">
          {PRICES.map((p) => (
            <i
              key={p}
              className={p === price ? "on" : ""}
              style={{ height: `${(fitCount(people, p, keep) / n) * 100}%` }}
            />
          ))}
        </div>
        <input
          type="range"
          aria-label="Monthly price of a 24/7 pass"
          min={LOW}
          max={HIGH}
          step={5}
          value={price}
          aria-valuetext={`$${price}`}
          onChange={(e) => setPrice(+e.target.value)}
        />
        <div className="gp-ends" aria-hidden="true">
          <span style={{ left: at(65) }}>$65 now</span>
          <span style={{ left: at(95) }}>$95 proposed</span>
        </div>
      </div>
      <div className="gp-chips">
        <label>
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
          <span>Renters with no other parking keep $65</span>
        </label>
      </div>
      <p>
        <b>Works for the most people:</b> {mostPeopleText(people)}
      </p>
      {!!best?.count && (
        <button
          className="b"
          type="button"
          onClick={() => {
            setKeep(best.rentersKeep);
            if (!best.prices.includes(price))
              setPrice(best.prices[Math.floor(best.prices.length / 2)]!);
          }}
        >
          Show it on the slider
        </button>
      )}
      <p className="soft">
        A taller bar means more people could live with that price. It isn’t a vote or an agreement.
      </p>
    </section>
  );
}

function Group(props: {
  round: Round;
  earlier: Round[];
  onNext: () => void;
  onPage: () => void;
  onPlan: (p: Plan) => void;
  onReset: () => void;
}) {
  const { round, earlier, onNext, onPage, onPlan, onReset } = props;
  const { people } = round;
  const n = people.length;
  const order = standings(round);
  const lead = order.filter((s) => s.place === 1);
  const top = lead[0]!;
  const fewer = lead.length === 1 && order.find((s) => s.no < top.no);
  const missing = missingRoles(people);
  const [name, setName] = useState("");
  const [does, setDoes] = useState("");
  const [error, setError] = useState("");
  const [sure, setSure] = useState(false);
  const number = earlier.length + 1;

  const headline = (s: Standing) => {
    if (s.no) return `${peopleWord(s.no)} can’t live with this yet`;
    if (s.none) return `No one said no, but ${s.none} of ${n} didn’t answer`;
    if (s.but) return `All ${n} could live with this, ${s.but} with a concern`;
    return `All ${n} could live with this`;
  };

  return (
    <>
      <Step n={5} label={number > 1 ? `The group, round ${number}` : "The group"} />
      <Title>What your group said</Title>
      {lead.map((s) => (
        <section className="gp-lead" key={s.plan.id}>
          <p>
            {lead.length > 1 ? "Tied for first" : "First choice so far"}: <b>{s.plan.name}</b>
          </p>
          <h2>{headline(s)}</h2>
          <Quotes words={s.whyNo} />
          <Quotes words={s.whyBut} />
        </section>
      ))}
      {fewer && (
        <p>
          <b>{fewer.plan.name}</b> got fewer “no” answers ({fewer.no} of {n}), even though it ranks
          lower.
        </p>
      )}
      <PriceFinder people={people} />
      <div className="gp-two">
        <section>
          <h2>Who could live with each plan</h2>
          <ol className="gp-order">
            {order.map((s) => (
              <li key={s.plan.id}>
                <p>
                  <b>
                    {s.place}. {s.plan.name}
                  </b>
                  <span className="soft">
                    first for {s.first} of {n}
                  </span>
                </p>
                <Marks s={s} />
                <p className="soft">{answerCounts(s)}</p>
              </li>
            ))}
          </ol>
          <p className="soft">
            The order uses everyone’s full ranking. It shows what people prefer, not what they
            accept.
          </p>
        </section>
        <section>
          <h2>{missing.length ? "Who you haven’t heard from" : "Who answered"}</h2>
          <ul className="gp-chairs">
            {ROLES.map((r) => {
              const empty = missing.includes(r.name);
              return (
                <Chair
                  key={r.id}
                  empty={empty}
                  label={empty ? `No ${r.name.toLowerCase()}` : r.name}
                />
              );
            })}
          </ul>
          <p className="soft">This uses only what people chose to say.</p>
        </section>
      </div>
      {earlier.length > 0 && (
        <section>
          <h2>Earlier rounds</h2>
          {earlier.map((r, i) => (
            <details key={i}>
              <summary>
                Round {i + 1}, {r.people.length} people
              </summary>
              {standings(r).map((s) => (
                <div key={s.plan.id}>
                  <p>
                    <b>
                      {s.place}. {s.plan.name}:
                    </b>{" "}
                    {answerCounts(s)}
                  </p>
                  <Quotes words={[...s.whyNo, ...s.whyBut]} />
                </div>
              ))}
            </details>
          ))}
        </section>
      )}
      <form
        className="gp-panel"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !does.trim())
            return setError("Give the plan a name, and say what it does.");
          onPlan({
            id: `group-${number}`,
            name: name.trim(),
            does: does.trim(),
            tag: "Written by your group, not a city plan",
          });
        }}
      >
        <h2>Turn a “no” into a new plan</h2>
        <p>
          Write a plan that fixes what people said, and who it costs. Everyone ranks and answers
          again. Round {number} stays readable.
        </p>
        <div>
          <label htmlFor="newname">Name of the plan</label>
          <input
            id="newname"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="newdoes">What it does, who it helps and what it costs</label>
          <textarea
            id="newdoes"
            maxLength={240}
            value={does}
            onChange={(e) => setDoes(e.target.value)}
          />
        </div>
        <p role="status">{error}</p>
        <button className="b" type="submit">
          Start round {number + 1}
        </button>
      </form>
      <div className="gp-act">
        <button className="b p" type="button" onClick={onPage}>
          Make the page for the council
        </button>
      </div>
      <div className="row">
        <button className="lnk" type="button" onClick={onNext}>
          Add another person
        </button>
        <button className="lnk" type="button" onClick={() => (sure ? onReset() : setSure(true))}>
          {sure ? "Tap again to delete every answer" : "Start over"}
        </button>
      </div>
    </>
  );
}

function Council(props: { round: Round; earlier: Round[]; onBack: () => void }) {
  const { round, earlier, onBack } = props;
  const [say, setSay] = useState("");
  const sheet = useRef<HTMLElement>(null);
  const page = councilPage(
    round,
    earlier,
    new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
  );
  const n = round.people.length;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(councilText(page));
      setSay("Copied. Paste it into an email or a document.");
    } catch {
      setSay("Your browser blocked copying. The page is selected, so you can copy it yourself.");
      if (sheet.current) window.getSelection()?.selectAllChildren(sheet.current);
    }
  };
  return (
    <>
      <button className="lnk" type="button" onClick={onBack}>
        Back to the group
      </button>
      <Title>One page for the council</Title>
      <p>
        Read it together first. Take out anything that points to one person. No one on the council
        has agreed to use it yet.
      </p>
      <div className="gp-act gp-pair">
        <button className="b p" type="button" onClick={() => void copy()}>
          Copy the page
        </button>
        <button className="b" type="button" onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </div>
      <p className="soft" role="status">
        {say}
      </p>
      <article className="gp-sheet" ref={sheet}>
        <p>{page.date}</p>
        <h2>{page.title}</h2>
        <p>
          <b>{page.who}</b>
        </p>
        <h3>What people can’t live with</h3>
        {page.objections.length ? (
          page.objections.map((s) => (
            <div key={s.plan.id}>
              <p>
                <b>{s.plan.name}:</b> {s.no} of {n} said no.
              </p>
              <Quotes words={s.whyNo} />
            </div>
          ))
        ) : (
          <p>No one said no to any plan.</p>
        )}
        <h3>Where the group stands</h3>
        <p>{page.lead}</p>
        {page.concerns.length > 0 && <p>Concerns from people who said yes:</p>}
        <Quotes words={page.concerns} />
        <ol>
          {page.order.map((s) => (
            <li key={s.plan.id} value={s.place}>
              <b>{s.plan.name}:</b> {answerCounts(s)}
            </li>
          ))}
        </ol>
        <h3>The price people could live with</h3>
        <p>For a 24/7 pass in any space: {page.price}</p>
        <h3>Who answered</h3>
        <p>{page.answered}</p>
        {page.notHeard && (
          <p>
            <b>Not heard from:</b> {page.notHeard}
          </p>
        )}
        <h3>How this was made</h3>
        <p>
          {page.method} {page.drafts} {page.source}
        </p>
      </article>
    </>
  );
}
