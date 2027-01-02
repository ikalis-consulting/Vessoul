// What “The Option Nobody Chose” counts. Pure functions only: nothing here draws, saves or asks a server.
// These are plain counts. They are not a group order and not VESSOUL's ranking method, which stays in groupOrder (DR-09).
import type { Part, Scenario, Thought } from "./story";

export type Answer = "support" | "live" | "change" | "no" | "info";
export const ANSWERS: readonly [Answer, string][] = [
  ["support", "I support this"],
  ["live", "I can live with this"],
  ["change", "I need something changed"],
  ["no", "I cannot accept this"],
  ["info", "I need more information"],
];
/** Only these two count as acceptance. No answer is never one of them (DR-01). */
export const accepts = (a: Answer | undefined) => a === "support" || a === "live";
export const answerWords = (a: Answer | undefined) =>
  ANSWERS.find(([k]) => k === a)?.[1] ?? "No answer";

export type Ballot = { id: string; name: string; order: readonly string[] };
/** Who put a plan at each place, first to last. */
export type Tally = { id: string; places: Ballot[][]; first: number; last: number; topTwo: number };

/** Only complete rankings of exactly these plans count. */
export function tally(plans: readonly string[], ballots: readonly Ballot[]): Tally[] {
  const full = ballots.filter(
    (b) => b.order.length === plans.length && plans.every((p) => b.order.includes(p)),
  );
  return plans.map((id) => {
    const places = plans.map((_, at) => full.filter((b) => b.order[at] === id));
    const count = (at: number) => places[at]?.length ?? 0;
    return {
      id,
      places,
      first: count(0),
      last: count(plans.length - 1),
      topTwo: count(0) + count(1),
    };
  });
}

/** Everyone tied for the highest count. Empty when nobody has counted for anything. */
export function most(rows: readonly Tally[], key: "first" | "last" | "topTwo"): string[] {
  const top = Math.max(0, ...rows.map((r) => r[key]));
  return top ? rows.filter((r) => r[key] === top).map((r) => r.id) : [];
}

export const and = (words: readonly string[]) =>
  words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
export const upper = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** What stands out in the counts, in words. Worked out every time, so it can't disagree with the numbers. */
export function groupLines(rows: readonly Tally[], name: (id: string) => string): string[] {
  const n = rows[0]?.places.flat().length ?? 0;
  if (!n) return [];
  const first = most(rows, "first");
  const last = most(rows, "last");
  const top = most(rows, "topTwo");
  const count = (ids: string[], key: "first" | "last" | "topTwo") =>
    rows.find((r) => r.id === ids[0])?.[key] ?? 0;
  const half = count(first, "first") * 2 > n;
  const lines = [
    `${and(first.map(name))} ${first.length > 1 ? "tie for" : "has"} the most first choices, with ${count(first, "first")} of ${n}${first.length > 1 ? " each" : ""}.${half ? "" : " No plan is first for more than half."}`,
  ];
  const both = first.filter((id) => last.includes(id));
  for (const id of both) {
    const r = rows.find((x) => x.id === id)!;
    lines.push(`${name(id)} is also last for ${people(r.last)}. No plan is last for more.`);
  }
  if (top.length < rows.length) {
    const other = top.filter((id) => !first.includes(id));
    lines.push(
      `${and(top.map(name))} ${top.length > 1 ? "are each" : "is"} in the top two for ${count(top, "topTwo")} of ${n}.${other.length ? " Counting only first choices would hide that." : ""}`,
    );
  }
  return lines;
}

/** Where one person's ranking and the other people's rankings differ. */
export function yourLines(
  order: readonly string[],
  others: readonly Ballot[],
  name: (id: string) => string,
): string[] {
  const first = order[0];
  const last = order.at(-1);
  if (!first || !last || !others.length) return [];
  const n = others.length;
  const at = (id: string, place: "first" | "last") =>
    others.filter((b) => (place === "first" ? b.order[0] : b.order.at(-1)) === id);
  const list = (b: Ballot[]) => and(b.map((x) => x.name));
  const same = at(first, "first");
  const against = at(first, "last");
  const love = at(last, "first");
  return [
    same.length
      ? `Your first choice, ${name(first)}, is also first for ${list(same)}.`
      : `Nobody else put your first choice, ${name(first)}, first.`,
    against.length
      ? `It is last for ${list(against)}: ${against.length} of the ${n} others.`
      : `Nobody else put it last.`,
    love.length
      ? `Your last choice, ${name(last)}, is the first choice of ${list(love)}.`
      : `Your last choice, ${name(last)}, is nobody’s first choice.`,
  ];
}

export type Origin = { id: string; name: string; parts: Part[] };
/** Where a Morph can take parts from: every plan, and the visitor's own idea if they wrote one. */
export function origins(s: Scenario, idea: string): Origin[] {
  const own = idea.trim();
  const part: Part = {
    id: "own",
    name: own,
    say: `one new idea (“${own}”)`,
    art: "own",
    needs: [],
  };
  return [...s.plans, ...(own ? [{ id: "own", name: "Your idea", parts: [part] }] : [])];
}
export const chosen = (from: readonly Origin[], ids: readonly string[]) =>
  ids.flatMap((id) => from.flatMap((o) => o.parts.filter((p) => p.id === id)));

/** Which chosen parts meet each need. This says nothing about who would accept the result (DR-01). */
export const coverage = (s: Scenario, parts: readonly Part[]) =>
  s.needs.map((need) => ({
    need,
    people: s.people.filter((p) => p.needs.includes(need.id)),
    parts: parts.filter((p) => p.needs.includes(need.id)),
  }));

export const firstDraft = (s: Scenario, parts: readonly Part[]) =>
  parts.length ? `${s.lead} ${and(parts.map((p) => p.say))}.` : "";

/** How many pieces of the money or land went to one plan. */
export const given = (pieces: readonly (string | null)[], plan: string) =>
  pieces.filter((p) => p === plan).length;
/** How the visitor shared things out, beside how they ranked. The two can differ, and neither is wrong. */
export function splitLines(
  order: readonly string[],
  pieces: readonly (string | null)[],
  name: (id: string) => string,
): string[] {
  const used = pieces.filter(Boolean).length;
  const first = order[0];
  if (!used || !first) return [];
  const top = Math.max(...order.map((id) => given(pieces, id)));
  const most = order.filter((id) => given(pieces, id) === top);
  const none = order.filter((id) => !given(pieces, id));
  return [
    most.length > 1
      ? `${and(most.map(name))} got the same, and more than anything else. You ranked ${name(first)} first.`
      : most[0] === first
        ? `You ranked ${name(first)} first, and it got the most.`
        : `You ranked ${name(first)} first, and ${name(most[0]!)} got the most.`,
    ...(none.length ? [`${and(none.map(name))} got nothing.`] : []),
  ];
}

/** 4 and 5 count as important, 1 and 2 as not. These cut-offs are a guess to check with real people. */
const HIGH = 4;
const LOW = 2;
/** Null means skipped. A skipped thought is left out, never counted as a low score. */
export type Ratings = Readonly<Record<string, number | null>>;
export type Heard = {
  thought: Thought;
  important: number;
  of: number;
  kind: "shared" | "split" | "mixed";
};

/** How important everyone found each thought. Shared: all but one person at most gave it 4 or 5. Split: some gave 4 or 5 and others 1 or 2. */
export const heard = (s: Scenario, yours: Ratings): Heard[] =>
  s.thoughts.map((thought) => {
    const mine = yours[thought.id];
    const all = [...Object.values(thought.ratings), ...(mine ? [mine] : [])];
    const important = all.filter((n) => n >= HIGH).length;
    const shared = all.length > 1 && important >= all.length - 1;
    const split = important > 0 && all.some((n) => n <= LOW);
    return {
      thought,
      important,
      of: all.length,
      kind: shared ? "shared" : split ? "split" : "mixed",
    };
  });

/** Thoughts that the visitor and one other person both found important. */
export const bothImportant = (s: Scenario, yours: Ratings, person: string) =>
  s.thoughts.filter((t) => (yours[t.id] ?? 0) >= HIGH && (t.ratings[person] ?? 0) >= HIGH);

/** The needs behind the thoughts the visitor found important. */
export const yourNeeds = (s: Scenario, yours: Ratings) =>
  s.needs.filter((n) => s.thoughts.some((t) => t.need === n.id && (yours[t.id] ?? 0) >= HIGH));

/** Two kinds of change, kept apart: which plans were there to rank, and how this person orders the plans that were there both times. */
export type Changes = { options: string[]; order: string[] };
export function changes(
  before: readonly string[],
  after: readonly string[],
  name: (id: string) => string,
): Changes {
  const kept = before.filter((id) => after.includes(id));
  const gone = before.filter((id) => !after.includes(id));
  const added = after.filter((id) => !before.includes(id));
  const options: string[] = [];
  if (gone.length)
    options.push(
      `${and(gone.map(name))} left the ranking${gone.includes(before[0]!) ? ", so your old first choice could not stay first" : ""}.`,
    );
  for (const id of added)
    options.push(
      `${name(id)} joined it. You placed it ${after.indexOf(id) + 1} of ${after.length}.`,
    );
  const order = kept.flatMap((x, i) =>
    kept
      .slice(i + 1)
      .map((y) =>
        after.indexOf(x) < after.indexOf(y)
          ? `You still prefer ${name(x)} to ${name(y)}.`
          : `You now prefer ${name(y)} to ${name(x)}. Before, it was the other way around.`,
      ),
  );
  return { options, order };
}
