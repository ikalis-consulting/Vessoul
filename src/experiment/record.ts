// The history at the end, as facts and as plain text a person can copy. Nothing is sent anywhere.
import { accepts, answerWords, changes, chosen, coverage, given, heard, origins } from "./measure";
import type { Round, State } from "./state";
import type { Scenario, Split } from "./story";

export const planName = (s: Scenario, state: State, id: string): string =>
  s.plans.find((p) => p.id === id)?.name ?? state.versions.find((v) => v.id === id)?.name ?? id;

/** “$300,000” or “30 acres”. */
export const amount = (split: Split, pieces: number) => {
  const n = pieces * split.size;
  const words = n.toLocaleString("en-US");
  if (split.kind === "money") return `$${words}`;
  const unit = split.unit ?? "acre";
  return `${words} ${unit}${n === 1 ? "" : "s"}`;
};
export const fileName = (s: Scenario) =>
  `${s.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.txt`;

export const TALK = [
  "Did you discover something you hadn’t considered before?",
  "Did understanding someone else’s preference change your own?",
  "Did the new plan become more acceptable to you?",
];

/** One visitor's own answers in a round, counted. */
export function replyCounts(round: Round) {
  const all = round.order.map((id) => round.replies[id]?.answer);
  return {
    of: all.length,
    accept: all.filter(accepts).length,
    against: all.filter((a) => a === "change" || a === "no").length,
    info: all.filter((a) => a === "info").length,
    none: all.filter((a) => !a).length,
  };
}

/** Every concern raised, with the Morph's parts that speak to the need behind it. Only the person who raised it can say it is settled. */
export function openConcerns(s: Scenario, state: State) {
  const morph = state.versions.at(-1);
  const met = coverage(s, chosen(origins(s, state.own.idea), morph?.parts ?? []));
  const own = state.own.concern.trim();
  return [
    ...s.people.map((p) => ({
      who: p.name,
      says: p.worry.says,
      parts: met.find((c) => c.need.id === p.worry.need)?.parts ?? [],
    })),
    ...(own ? [{ who: "you", says: own, parts: [] }] : []),
  ];
}

export function recordText(s: Scenario, state: State): string {
  const name = (id: string) => planName(s, state, id);
  const order = (ids: string[]) => ids.map((id, i) => `${i + 1}. ${name(id)}`).join("  ");
  const quote = (label: string, t: string) => (t.trim() ? [`${label}: “${t.trim()}”`] : []);
  const replies = (r: Round) =>
    r.order.map((id) => {
      const x = r.replies[id];
      return `- ${name(id)}: ${answerWords(x?.answer)}${x?.answer && x.note.trim() ? `. “${x.note.trim()}”` : ""}`;
    });
  const [first, ...later] = state.rounds;
  const last = later.at(-1);
  const morph = state.versions.at(-1);
  if (!first || !last || !morph) return "";
  const from = origins(s, state.own.idea);
  const real = s.chapter?.real;
  const split = s.chapter?.split;
  const change = changes(first.order, last.order, name);
  return [
    `${s.title.toUpperCase()}, a VESSOUL experiment`,
    `${s.question} ${s.town} and its people are made up. This is one person’s record, not a group decision.`,
    ...(real
      ? [`Modelled on a real question: ${real.place}. Documented facts, checked ${real.checked}:`]
      : []),
    ...(real ? [real.stands, ...real.facts].map((f) => `- ${f.says} (${f.from.url})`) : []),
    "",
    ...(state.chair && s.chapter
      ? [`I answered from the empty chair: ${s.chapter.chair.who}`]
      : []),
    ...quote("My concern", state.own.concern),
    ...quote("My priority", state.own.priority),
    ...quote("My idea", state.own.idea),
    `First ranking: ${order(first.order)}`,
    ...quote("Why", first.why),
    "Could I live with it, before seeing the group?",
    ...replies(first),
    "",
    "Important to nearly everyone:",
    ...heard(s, state.ratings)
      .filter((h) => h.kind === "shared")
      .map((h) => `- ${h.thought.says} (${h.important} of ${h.of})`),
    ...quote("What surprised me", state.surprise),
    ...(split && state.pieces.some(Boolean)
      ? [
          `How I shared it out: ${s.plans.map((p) => `${p.name}, ${amount(split, given(state.pieces, p.id))}`).join("; ")}`,
        ]
      : []),
    "",
    `The Morph: ${morph.name}. ${morph.text}`,
    ...from.flatMap((o) =>
      o.parts.filter((p) => morph.parts.includes(p.id)).map((p) => `- ${p.name}, from ${o.name}`),
    ),
    "",
    ...later.flatMap((r, i) => [
      `${later.length > 1 ? `Ranking ${i + 2}` : "Second ranking"}: ${order(r.order)}  (${name(r.out!)} taken out)`,
      ...quote("Why", r.why),
    ]),
    "What changed in the choices:",
    ...change.options.map((l) => `- ${l}`),
    "What changed in my preferences:",
    ...change.order.map((l) => `- ${l}`),
    "Could I live with it now?",
    ...replies(last),
    `The ${s.people.length} made-up people were not asked about the Morph. No answer is never a yes.`,
    "",
    "To talk about:",
    ...TALK.map((q) => `- ${q}`),
  ].join("\n");
}
