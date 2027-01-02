import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { stepProblems, type Problems } from "./checks";
import { ParticipantDialog } from "./Participant";
import { Failed, Loading, Missing, Shell } from "./Shell";
import { newId, openRound, studio } from "./source";
import { STARTERS, startFrom } from "./starters";
import { lines, type Alternative, type Decision } from "./types";

const STEPS = ["Context", "Alternatives", "People", "Review"] as const;
const HEADINGS = [
  "What is being decided?",
  "Three alternatives",
  "Who takes part?",
  "Review and open",
] as const;

/** `/studio/new` starts a blank decision, `?start=…` fills one in, and `?draft=…` goes on with a saved one. */
export function BuilderPage(props: { draft: string | undefined; start: string | undefined }) {
  const { draft, start } = props;
  // A new decision gets its address once it is saved. The page must not start over when that happens.
  const own = useRef<string | null>(null);
  const started = useRef<Decision | null>(null);
  const before = useRef(draft);
  const from = useRef(start);
  // "Create a decision" chosen while one is open means a new one.
  // So does choosing another starting point.
  if (draft === undefined && (before.current !== undefined || from.current !== start)) {
    own.current = null;
    started.current = null;
  }
  before.current = draft;
  if (draft === undefined) from.current = start;
  const isOwn = draft === undefined || draft === own.current;
  const saved = useQuery({
    // Not "one": the dashboard keeps a decision with its answers under that name, and would be handed this one.
    queryKey: ["studio", "draft", draft],
    queryFn: () => studio.get(draft!),
    enabled: !isOwn,
    retry: false,
    gcTime: 0,
  });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  let body: ReactNode = <Loading />;
  if (isOwn && ready) {
    started.current ??= startFrom(start, newId(), new Date().toISOString());
    own.current = started.current.id;
    body = <Builder key={own.current} start={started.current} />;
  } else if (saved.error)
    body = <Failed error={saved.error} onRetry={() => void saved.refetch()} />;
  else if (saved.data === null) body = <Missing />;
  else if (saved.data && (saved.data.source === "example" || saved.data.status !== "draft"))
    body = (
      <div className="st-quiet">
        <h1>This decision can’t be edited</h1>
        <p>
          Its words are fixed once a round opens, because answers belong to the exact words people
          saw. Copy it as a draft from the workspace to change it.
        </p>
      </div>
    );
  else if (saved.data) body = <Builder key={saved.data.id} start={saved.data} />;
  return <Shell>{body}</Shell>;
}

function Builder({ start }: { start: Decision }) {
  const navigate = useNavigate();
  const { history } = useRouter();
  const client = useQueryClient();
  const [d, setD] = useState(start);
  const [step, setStep] = useState(0);
  /** A step shows its problems only after someone has tried to leave it. */
  const [tried, setTried] = useState<boolean[]>([false, false, false]);
  const [saving, setSaving] = useState<"" | "saving" | "saved">("");
  const [failed, setFailed] = useState("");
  const [preview, setPreview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const latest = useRef(d);
  const dirty = useRef(false);
  const problems = stepProblems(d);
  const clear = problems.every((p) => !Object.keys(p).length);

  const save = async () => {
    if (!dirty.current) return true;
    dirty.current = false;
    setSaving("saving");
    try {
      await studio.save(latest.current);
      setSaving("saved");
      setFailed("");
      return true;
    } catch (e) {
      dirty.current = true;
      setSaving("");
      setFailed(e instanceof Error ? e.message : "The draft wasn’t saved.");
      return false;
    }
  };
  const saveNow = useRef(save);
  saveNow.current = save;
  const edit = (change: Partial<Decision>) => {
    latest.current = { ...latest.current, ...change };
    dirty.current = true;
    setD(latest.current);
  };
  // Saves shortly after typing stops, and gives the draft its own address so a reload finds it.
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => {
      void saveNow.current().then((ok) => {
        if (!ok) return;
        void client.invalidateQueries({ queryKey: ["studio", "list"] });
        // The next page may still be loading. Setting the address now would call the person back here.
        if (history.location.pathname !== "/studio/new") return;
        void navigate({ to: "/studio/new", search: { draft: latest.current.id }, replace: true });
      });
    }, 500);
    return () => clearTimeout(t);
  }, [d, client, navigate, history]);
  useEffect(
    () => () => {
      void saveNow.current().then(() => client.invalidateQueries({ queryKey: ["studio"] }));
    },
    [client],
  );
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };
  const next = () => {
    setTried((t) => t.map((x, i) => x || i === step));
    const wrong = Object.keys(problems[step] ?? {})[0];
    if (!wrong) return go(step + 1);
    requestAnimationFrame(() => document.getElementById(`f-${wrong}`)?.focus());
  };
  const open = async () => {
    // A second press while the dashboard loads must not open the round twice.
    if (latest.current.status !== "draft") return;
    edit(openRound(latest.current, new Date().toISOString()));
    if (!(await save())) {
      edit({ status: "draft", rounds: [], history: start.history });
      return;
    }
    // Leaves first. Read again here, the open decision would show as one that can't be edited.
    await navigate({ to: "/dashboard/$id", params: { id: d.id } });
    await client.invalidateQueries({ queryKey: ["studio"] });
  };
  const shownProblems = tried[step] ? (problems[step] ?? {}) : {};
  const count = Object.keys(shownProblems).length;
  const part = { d, edit, problems: shownProblems };

  return (
    <>
      <header className="st-head">
        <div>
          <p className="st-sub">{d.title.trim() || "New decision"}</p>
          <h1 tabIndex={-1} ref={heading}>
            {HEADINGS[step]}
          </h1>
        </div>
        <p className="st-sub" role="status">
          {saving === "saving"
            ? "Saving…"
            : saving === "saved"
              ? "Draft saved in this browser"
              : "Drafts save as you type"}
        </p>
      </header>
      {failed && (
        <p className="st-err" role="alert">
          {failed}
        </p>
      )}
      <ol className="st-steps" aria-label="Steps">
        {STEPS.map((words, i) => {
          const ok = i < 3 ? !Object.keys(problems[i]!).length : false;
          return (
            <li key={words}>
              <button
                type="button"
                data-ok={ok}
                aria-current={i === step ? "step" : undefined}
                onClick={() => go(i)}
              >
                <span>
                  {i + 1}. {words}
                </span>
                {i < 3 && <small>{ok ? "Complete" : "Not finished"}</small>}
              </button>
            </li>
          );
        })}
      </ol>
      {count > 0 && (
        <p className="st-err" role="alert">
          {count === 1 ? "1 thing needs" : `${count} things need`} an answer before the next step.
        </p>
      )}
      {step === 0 && !d.title && !d.question && <Starters />}
      {step < 2 && (
        <div className="st-write">
          {step === 0 ? <ContextStep {...part} /> : <AlternativesStep {...part} />}
          <LivePreview d={d} />
        </div>
      )}
      {step === 2 && <ParticipationStep {...part} />}
      {step === 3 && <ReviewStep d={d} problems={problems} onGo={go} />}
      <div className="st-act">
        {step > 0 && (
          <button type="button" className="b" onClick={() => go(step - 1)}>
            Back
          </button>
        )}
        {step < 3 ? (
          <button type="button" className="b p" onClick={next}>
            Next: {STEPS[step + 1]!.toLowerCase()}
          </button>
        ) : (
          <button type="button" className="b p" disabled={!clear} onClick={() => void open()}>
            Open round 1
          </button>
        )}
        {step > 0 && (
          <button type="button" className="b" onClick={() => setPreview(true)}>
            Preview what people see
          </button>
        )}
        <button
          type="button"
          className="b"
          onClick={() =>
            void save().then((ok) => {
              if (ok) void navigate({ to: "/studio", search: { show: "all", org: "" } });
            })
          }
        >
          Save and close
        </button>
      </div>
      {preview && <ParticipantDialog d={d} onClose={() => setPreview(false)} />}
    </>
  );
}

/** A way in for someone who doesn't want to face an empty form. */
function Starters() {
  return (
    <div className="st-starters">
      <p>
        <b>Not sure how to begin?</b> Start from one of these, then change any of the words.
      </p>
      <div className="row">
        {STARTERS.map((s) => (
          <Link key={s.id} className="b" to="/studio/new" search={{ start: s.id }}>
            {s.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** What people will see, drawn again with every letter typed. */
function LivePreview({ d }: { d: Decision }) {
  return (
    <section className="st-live" aria-labelledby="live-h">
      <h2 id="live-h">What people will see</h2>
      <div className="st-card">
        <p className="q">{d.question.trim() || "Your question goes here"}</p>
        {d.background.trim() && <p className="st-sub">{d.background}</p>}
        <ul>
          {d.alternatives.slice(0, 3).map((a) => (
            <li key={a.id}>
              <b aria-hidden="true">{a.letter}</b>
              <div>
                <p className="n">{a.name.trim() || `Alternative ${a.letter}`}</p>
                {a.does.trim() && <p>{a.does}</p>}
                {a.helps.trim() && <p className="st-sub">Helps: {a.helps}</p>}
                {a.costs.trim() && <p className="st-sub">Costs: {a.costs}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="st-sub">Each person gets the three in a random order.</p>
    </section>
  );
}

type Part = { d: Decision; edit: (change: Partial<Decision>) => void; problems: Problems };

function Field(props: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  problems: Problems;
  long?: boolean;
  wide?: boolean;
  type?: string;
}) {
  const { id, label, hint, value, problems, long, wide, type = "text" } = props;
  const problem = problems[id];
  const shared = {
    id: `f-${id}`,
    value,
    "aria-invalid": !!problem,
    "aria-describedby":
      [hint && `h-${id}`, problem && `e-${id}`].filter(Boolean).join(" ") || undefined,
  };
  return (
    <div className={`st-field${wide ? " w" : ""}`}>
      <label htmlFor={`f-${id}`}>{label}</label>
      {hint && <small id={`h-${id}`}>{hint}</small>}
      {long ? (
        <textarea {...shared} onChange={(e) => props.onChange(e.target.value)} />
      ) : (
        <input
          {...shared}
          type={type}
          min={type === "number" ? 3 : undefined}
          onChange={(e) => props.onChange(e.target.value)}
        />
      )}
      {problem && (
        <span className="st-err" id={`e-${id}`}>
          {problem}
        </span>
      )}
    </div>
  );
}

function ContextStep({ d, edit, problems }: Part) {
  const extras = !!(d.area || d.background || d.documents.length);
  const [more, setMore] = useState(extras);
  const stuck = Object.keys(problems).some((k) => k.startsWith("documents"));
  const doc = (i: number, change: Partial<Decision["documents"][number]>) =>
    edit({ documents: d.documents.map((x, j) => (j === i ? { ...x, ...change } : x)) });
  return (
    <div className="st-form">
      <Field
        id="title"
        label="Title"
        hint="Short and neutral, such as “The old cannery lot”."
        value={d.title}
        onChange={(title) => edit({ title })}
        problems={problems}
        wide
      />
      <Field
        id="question"
        label="The question people will answer"
        hint="One question, without hinting at an answer."
        value={d.question}
        onChange={(question) => edit({ question })}
        problems={problems}
        wide
      />
      <Field
        id="organization"
        label="Organization or group"
        value={d.organization}
        onChange={(organization) => edit({ organization })}
        problems={problems}
      />
      <Field
        id="owner"
        label="Who has the final say?"
        hint="A role is enough, such as “Planning director”."
        value={d.owner}
        onChange={(owner) => edit({ owner })}
        problems={problems}
      />
      <Field
        id="authority"
        label="What happens with the result?"
        hint="For example: “This advises the council, which decides.”"
        value={d.authority}
        onChange={(authority) => edit({ authority })}
        problems={problems}
        wide
      />
      <details
        className="st-more w"
        open={more || stuck}
        onToggle={(e) => setMore(e.currentTarget.open)}
      >
        <summary>Add a place, background or links (optional)</summary>
        <div className="st-form">
          <Field
            id="area"
            label="Town, city or county (optional)"
            value={d.area}
            onChange={(area) => edit({ area })}
            problems={problems}
          />
          <Field
            id="background"
            label="Background (optional)"
            hint="What someone needs to know first. Leave out your own view."
            value={d.background}
            onChange={(background) => edit({ background })}
            problems={problems}
            long
            wide
          />
          <fieldset className="w">
            <legend>Supporting documents (optional)</legend>
            {d.documents.map((x, i) => (
              <div className="st-doc" key={i}>
                <Field
                  id={`documents.${i}.title`}
                  label="Name"
                  value={x.title}
                  onChange={(title) => doc(i, { title })}
                  problems={problems}
                />
                <Field
                  id={`documents.${i}.url`}
                  label="Web address"
                  type="url"
                  value={x.url}
                  onChange={(url) => doc(i, { url })}
                  problems={problems}
                />
                <button
                  type="button"
                  className="b"
                  onClick={() => edit({ documents: d.documents.filter((_, j) => j !== i) })}
                >
                  Remove<span className="sronly"> {x.title || `document ${i + 1}`}</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              className="b"
              onClick={() => edit({ documents: [...d.documents, { title: "", url: "" }] })}
            >
              <Plus aria-hidden="true" /> Add a link
            </button>
          </fieldset>
        </div>
      </details>
    </div>
  );
}

function AlternativesStep({ d, edit, problems }: Part) {
  const set = (i: number, change: Partial<Alternative>) =>
    edit({ alternatives: d.alternatives.map((a, j) => (j === i ? { ...a, ...change } : a)) });
  return (
    <div className="st-form">
      <p className="w st-sub">
        Write all three in the same tone and at about the same length. Otherwise people rank the
        wording.
      </p>
      {d.alternatives.map((a, i) => (
        <fieldset className="st-alt w" key={a.id}>
          <legend>Alternative {a.letter}</legend>
          <Field
            id={`alternatives.${i}.name`}
            label="Name"
            value={a.name}
            onChange={(name) => set(i, { name })}
            problems={problems}
          />
          <Field
            id={`alternatives.${i}.does`}
            label="What would happen"
            value={a.does}
            onChange={(does) => set(i, { does })}
            problems={problems}
          />
          <Field
            id={`alternatives.${i}.helps`}
            label="Who it helps"
            value={a.helps}
            onChange={(helps) => set(i, { helps })}
            problems={problems}
          />
          <Field
            id={`alternatives.${i}.costs`}
            label="What it costs, or who gives something up"
            value={a.costs}
            onChange={(costs) => set(i, { costs })}
            problems={problems}
          />
          <Field
            id={`alternatives.${i}.parts`}
            label="Its main parts (optional)"
            hint="One per line, such as “Affordable apartments”. After round 1 you can combine parts into a revised alternative."
            value={a.parts.join("\n")}
            onChange={(v) => set(i, { parts: v ? v.split("\n") : [] })}
            problems={problems}
            long
            wide
          />
        </fieldset>
      ))}
    </div>
  );
}

const ACCESS = [
  ["invited", "Invitation only", "Only people you invite can answer."],
  [
    "link",
    "Anyone with the link",
    "Anyone who gets the link can answer, so you know less about who did.",
  ],
] as const;

function ParticipationStep({ d, edit, problems }: Part) {
  const [groups, setGroups] = useState(d.groups.join(", "));
  return (
    <div className="st-form">
      <fieldset className="w st-pick">
        <legend>Who can take part?</legend>
        {ACCESS.map(([id, words, more]) => (
          <label key={id}>
            <input
              type="radio"
              name="access"
              checked={d.access === id}
              onChange={() => edit({ access: id })}
            />
            <span>
              <b>{words}</b>
              {more}
            </span>
          </label>
        ))}
      </fieldset>
      <Field
        id="expected"
        label="How many people do you expect?"
        hint="Reports show who didn’t answer, not only who did. Results need at least 3."
        type="number"
        value={d.expected === null ? "" : String(d.expected)}
        onChange={(v) => edit({ expected: v === "" ? null : Number(v) })}
        problems={problems}
      />
      <Field
        id="groups"
        label="Whose view would be missed? (optional)"
        hint="Separate groups with commas, such as “renters, shop owners”."
        value={groups}
        onChange={(v) => {
          setGroups(v);
          edit({
            groups: [
              ...new Set(
                v
                  .split(",")
                  .map((g) => g.trim())
                  .filter(Boolean),
              ),
            ],
          });
        }}
        problems={problems}
      />
      <fieldset className="w st-pick">
        <legend>What people are asked</legend>
        <label>
          <input
            type="checkbox"
            checked={d.askWhy}
            onChange={(e) => edit({ askWhy: e.target.checked })}
          />
          <span>
            <b>Ask why their first choice is first</b>
            Answering is always optional.
          </span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={d.askThoughts}
            onChange={(e) => edit({ askThoughts: e.target.checked })}
          />
          <span>
            <b>Ask what matters to them before they rank</b>
            Each person writes one thought, then scores other people’s thoughts. This is how the
            dashboard finds common ground.
          </span>
        </label>
      </fieldset>
      {d.askThoughts && (
        <Field
          id="statements"
          label="Statements to start with (optional)"
          hint="One per line. Write neutral sentences people could care about a lot or not at all, such as “Everyone should be able to walk along the water.” People’s own thoughts join the list."
          value={d.statements.join("\n")}
          onChange={(v) => edit({ statements: v ? v.split("\n") : [] })}
          problems={problems}
          long
          wide
        />
      )}
      <p className="w st-quiet">
        Everyone ranks the three alternatives, then says whether they could live with each one.
        Results stay hidden until you close the round, from you as well.
      </p>
    </div>
  );
}

function ReviewStep(props: {
  d: Decision;
  problems: [Problems, Problems, Problems];
  onGo: (step: number) => void;
}) {
  const { d, problems, onGo } = props;
  const facts: [string, string][][] = [
    [
      ["Title", d.title],
      ["Question", d.question],
      ["Organization", d.organization],
      ["Place", d.area || "Not given"],
      ["Final say", d.owner],
      ["What happens next", d.authority],
      ["Documents", d.documents.map((x) => x.title).join(", ") || "None"],
    ],
    d.alternatives.map((a) => [`${a.letter}. ${a.name}`, a.does]),
    [
      ["Who can take part", d.access === "invited" ? "Invitation only" : "Anyone with the link"],
      ["People expected", d.expected === null ? "" : String(d.expected)],
      ["Groups to hear from", d.groups.join(", ") || "None named"],
      [
        "Before they rank",
        d.askThoughts
          ? `People write a thought and score others’. You start them with ${lines(d.statements).length || "no"} ${lines(d.statements).length === 1 ? "statement" : "statements"}.`
          : "Nothing. They go straight to the ranking.",
      ],
    ],
  ];
  return (
    <div className="st-review">
      {facts.map((rows, i) => {
        const wrong = Object.values(problems[i]!);
        return (
          <section key={i} aria-labelledby={`rv-${i}`}>
            <div className="row">
              <h2 id={`rv-${i}`}>{HEADINGS[i]}</h2>
              <button type="button" className="lnk" onClick={() => onGo(i)}>
                Edit<span className="sronly"> {STEPS[i]!.toLowerCase()}</span>
              </button>
            </div>
            {wrong.length > 0 && (
              <p className="st-err">
                {wrong.length === 1 ? wrong[0] : `${wrong.length} things are missing here.`}
              </p>
            )}
            <dl className="st-facts">
              {rows.map(([k, v], j) => [
                <dt key={`k${j}`}>{k}</dt>,
                <dd key={`v${j}`}>{v.trim() || "Missing"}</dd>,
              ])}
            </dl>
          </section>
        );
      })}
      <div className="st-quiet">
        <h2>
          <Check aria-hidden="true" style={{ display: "inline", width: 22, height: 22 }} /> What
          opening does today
        </h2>
        <p>
          It fixes the wording and opens round 1 in this browser, so you can add test answers and
          see a real dashboard and report.
        </p>
        <p>
          Invitations aren’t available yet. Other people can’t answer until the Studio is connected
          to a shared database.
        </p>
      </div>
    </div>
  );
}
