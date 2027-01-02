import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from "react";
import { optionOrder } from "@/atlas/option-order";
import { Acceptance, Discover, Group, Rank, Share, Story } from "./before";
import { DisagreementMap, History, MorphStudio, Rerank, AcceptAgain } from "./after";
import { SourceBar } from "./chapter";
import { chapterOf } from "./shelf";
import { SiteTop } from "./SiteTop";
import { begin, finishedStep, STEPS, update, type Action, type State } from "./state";
import type { Scenario } from "./story";

// “The Option Nobody Chose”: one visitor, one made-up town, ten steps.
// The address names the step (#map), so the browser's Back and Forward buttons move between steps.
// Answers stay in memory: AGENTS.md rules out browser storage, and nothing is sent.

/** Step 1 has no name in the address. Anything else after the # is step 0, which doesn't exist. */
const hashOf = (step: number) => (step > 1 ? STEPS[step - 1]!.toLowerCase() : "");
const stepOf = (hash: string) => (hash ? STEPS.findIndex((_, i) => hashOf(i + 1) === hash) + 1 : 1);

export type StepProps = { s: Scenario; state: State; act: Dispatch<Action> };

const fresh = (s: Scenario) =>
  begin(
    s.plans.map((p) => p.id),
    s.thoughts.map((t) => t.id),
    s.chapter?.split?.pieces,
  );

export function ExperimentPage({ scenario: s }: { scenario: Scenario }) {
  const [state, act] = useReducer(update, s, fresh);
  const [visit, setVisit] = useState(0);
  return (
    <div className={`ng ${chapterOf(s.id)?.book ?? "U"}`}>
      <SiteTop />
      <Steps
        key={visit}
        s={s}
        state={state}
        act={act}
        onReset={() => {
          act({ do: "reset", to: fresh(s) });
          setVisit(visit + 1);
        }}
      />
      <footer>
        <div className="in">
          <p>
            Working prototype. {s.town}, its plans and its people are made up. Your answers stay on
            this page. They aren’t saved or sent, and reloading clears them.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Steps({ s, state, act, onReset }: StepProps & { onReset: () => void }) {
  const main = useRef<HTMLElement>(null);
  const shown = useRef(state.step);
  const now = useRef(state);
  now.current = state;
  const { step, reached } = state;
  const navigate = useNavigate();
  const hash = useLocation({ select: (l) => l.hash });
  const inAddress = useRef(hash);
  const write = useRef((_step: number, _replace: boolean) => {});
  write.current = (to, replace) => {
    inAddress.current = hashOf(to);
    void navigate({
      to: ".",
      hash: hashOf(to),
      replace,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  };

  // Back, Forward or a typed address. A step not reached yet can't open, so the address returns to the step on the page.
  useEffect(() => {
    inAddress.current = hash;
    const to = stepOf(hash);
    const { step, reached } = now.current;
    if (to === step && hash === hashOf(to)) return;
    if (to >= 1 && to <= reached) act({ do: "go", step: to });
    else write.current(step, true);
  }, [hash, act]);

  // Drawn only in the browser, so a random order can't differ from the server's HTML. It stays the same after a reload (DR-10).
  useEffect(() => {
    act({
      do: "start",
      order: optionOrder(
        s.id,
        s.plans.map((p) => p.id),
      ),
      queue: optionOrder(
        `${s.id}/thoughts`,
        s.thoughts.map((t) => t.id),
      ),
    });
  }, [s, act]);

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    if (inAddress.current !== hashOf(step)) write.current(step, false);
    main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  const started = reached > 2;
  useEffect(() => {
    if (!started) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [started]);

  const props = { s, state, act };
  const pages: ReactNode[] = [
    <Story key={1} {...props} />,
    <Share key={2} {...props} />,
    <Discover key={3} {...props} />,
    state.rounds.length ? <Acceptance key={4} {...props} /> : <Rank key={4} {...props} />,
    <Group key={5} {...props} />,
    <DisagreementMap key={6} {...props} />,
    <MorphStudio key={7} {...props} />,
    <Rerank key={8} {...props} />,
    <AcceptAgain key={9} {...props} />,
    <History key={10} {...props} />,
  ];
  return (
    <main id="main" ref={main}>
      <nav className="ng-steps" aria-label="Steps">
        <div className="in">
          <p>
            Step {step} of {STEPS.length}: {STEPS[step - 1]}
          </p>
          <div className="ng-bar" aria-hidden="true">
            <i style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
          <ol>
            {STEPS.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  disabled={i >= reached}
                  aria-current={i + 1 === step ? "step" : undefined}
                  onClick={() => act({ do: "go", step: i + 1 })}
                >
                  <b>{i + 1}</b> {label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>
      {s.chapter && <SourceBar s={s} chapter={s.chapter} />}
      {pages[step - 1]}
      <div className="in ng-foot">
        {step > 1 && (
          <button className="lnk" type="button" onClick={() => act({ do: "go", step: step - 1 })}>
            Back: {STEPS[step - 2]}
          </button>
        )}
        {step < reached && finishedStep(state) && (
          <button className="lnk" type="button" onClick={() => act({ do: "go", step: step + 1 })}>
            Forward: {STEPS[step]}
          </button>
        )}
        {reached > 1 && <StartOver onYes={onReset} />}
      </div>
    </main>
  );
}

function StartOver({ onYes }: { onYes: () => void }) {
  const [ask, setAsk] = useState(false);
  if (!ask)
    return (
      <button className="lnk" type="button" onClick={() => setAsk(true)}>
        Start over
      </button>
    );
  return (
    <p className="ng-ask" role="alert">
      This clears everything you did here.{" "}
      <button className="b" type="button" onClick={onYes}>
        Clear it
      </button>{" "}
      <button className="b" type="button" onClick={() => setAsk(false)}>
        Keep it
      </button>
    </p>
  );
}
