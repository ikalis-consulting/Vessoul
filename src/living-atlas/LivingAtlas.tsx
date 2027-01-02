import { optionOrder } from "@/atlas/option-order";
import { useEffect, useRef, useState } from "react";
import Home from "./Home";
import { Accept, Rank, Why } from "./Steps";
import Reveal from "./Reveal";
import Studio from "./Studio";
import Results from "./Results";
import { Day, Opening } from "./Story";
import { Thing } from "./scene";
import { PLANS, type PlanId, type State } from "./data";

const STEPS = [
  "The pier",
  "Your order",
  "Your reasons",
  "What you could accept",
  "One day",
  "The collective mind",
  "Morph Studio",
  "What changed",
];
const fresh = (): State & { order0: PlanId[] } => {
  // Random for each person, and the same after a reload (DR-10).
  const order = optionOrder(
    "living-atlas",
    PLANS.map((p) => p.id),
  ) as PlanId[];
  return {
    screen: "home",
    step: 0,
    order,
    order0: order,
    needs: [],
    round1: {},
    pieces: [],
    name: "",
    versions: [],
    open: false,
    token: undefined,
    read: [],
    solved: -1,
  };
};

// "The Living Atlas": one made-up waterfront, played by one visitor in eight steps.
// Answers stay in memory: AGENTS.md rules out browser storage, and nothing is sent.
export function LivingAtlas() {
  const [s, setS] = useState(fresh);
  const set = (p: Partial<State>) => setS((o) => ({ ...o, ...p }));
  const page = useRef<HTMLDivElement>(null),
    first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scrollTo(0, 0);
    page.current?.focus({ preventScroll: true });
  }, [s.screen, s.step]);
  const next = () => set({ step: s.step + 1 });
  const play = () => set({ screen: "play" });
  const props = { s, set, next, order0: s.order0 };
  return (
    <div className="la">
      <header className="la-top">
        <a className="logo" href="/" aria-label="VESSOUL, back to the bookshelf">
          VESSOUL
        </a>
        {s.screen === "home" ? (
          <nav>
            <button onClick={play}>Play</button>
            <a href="#challenges">Challenges</a>
            <a href="/">Bookshelf</a>
          </nav>
        ) : (
          <div className="where">
            <span className="stepno">{s.step + 1} of 8</span>
            <span className="stepname">{STEPS[s.step]}</span>
            <i aria-hidden>
              {STEPS.map((x, i) => (
                <em key={x} className={i <= s.step ? "f" : ""} />
              ))}
            </i>
          </div>
        )}
        {s.screen === "play" && (
          <span className="seat">
            <i aria-hidden>
              <Thing id={s.token ?? "you"} />
            </i>
            You’re answering as yourself
          </span>
        )}
      </header>
      <div ref={page} tabIndex={-1} className="page">
        {s.screen === "home" ? (
          <Home play={play} resume={s.step > 0} />
        ) : (
          <main className="play">
            <button
              className="la-back"
              onClick={() => set(s.step ? { step: s.step - 1 } : { screen: "home" })}
            >
              Back
            </button>
            {s.step === 0 && <Opening {...props} />}
            {s.step === 1 && <Rank {...props} />}
            {s.step === 2 && <Why {...props} />}
            {s.step === 3 && <Accept {...props} />}
            {s.step === 4 && <Day {...props} />}
            {s.step === 5 && <Reveal s={s} next={next} />}
            {s.step === 6 && <Studio s={s} set={set} next={next} />}
            {s.step === 7 && (
              <Results
                s={s}
                reopen={() => set({ step: 6, open: false })}
                again={() => setS({ ...fresh(), screen: "play" })}
              />
            )}
          </main>
        )}
      </div>
      <footer className="foot">
        <p>
          <b>A working prototype with a made-up story.</b> The town, the pier, the plans, the costs
          and the other four people are invented, and none of it is a real proposal. Their answers
          follow rules we wrote. Nothing you choose is saved or sent.
        </p>
      </footer>
    </div>
  );
}
