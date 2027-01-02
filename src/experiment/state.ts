// Everything one visitor does in “The Option Nobody Chose”, as plain data and one pure function.
// It lives in the open page only. Saving it later means sending this state somewhere, without touching the page or the counts.
import { chosen, firstDraft, origins, type Answer, type Ratings } from "./measure";
import type { Scenario } from "./story";

export const STEPS = [
  "Story",
  "Share",
  "Discover",
  "Rank",
  "Group",
  "Map",
  "Morph",
  "Rank again",
  "Accept",
  "History",
] as const;
/** The address of each step. It stays the same when a step is renamed, so old links work. */
export const SLUGS = STEPS.map((s) => (s === "Rank again" ? "rerank" : s.toLowerCase()));
/** Step numbers, starting at 1. */
export const AT = { share: 2, discover: 3, rank: 4, morph: 7, rerank: 8, end: 10 } as const;
/** The lot has room for this many parts, so a Morph has to leave something out. */
export const ROOM = 3;

export type Own = { concern: string; priority: string; idea: string };
export type Version = { id: string; name: string; text: string; parts: string[] };
export type Reply = { answer?: Answer; note: string };
/** One finished ranking. It never changes afterwards, except for its own acceptance answers. */
export type Round = {
  order: string[];
  why: string;
  /** The plan taken out to make room. Null in the first round. */
  out: string | null;
  /** Answers about the exact plans in this round (DR-04). */
  replies: Record<string, Reply>;
};
/** `text` is null until the person writes their own. */
export type Draft = { name: string; text: string | null; parts: string[] };
export type State = {
  step: number;
  reached: number;
  own: Own;
  /** The thoughts in this person's own random order, so an early place favors none of them. */
  queue: string[];
  ratings: Ratings;
  order: string[];
  why: string;
  rounds: Round[];
  surprise: string;
  draft: Draft;
  versions: Version[];
  out: string | null;
  /** True when the visitor answers from the empty chair instead of as themselves. */
  chair: boolean;
  /** Money or land shared out between the plans, one plan id for each piece. */
  pieces: (string | null)[];
};
export type Action =
  | { do: "start"; order: string[]; queue: string[] }
  | { do: "reset"; to: State }
  | { do: "go"; step: number }
  | { do: "next" }
  | { do: "own"; change: Partial<Own> }
  | { do: "rate"; id: string; n: number | null }
  | { do: "place"; id: string; to: number }
  | { do: "why"; text: string }
  | { do: "lock" }
  | { do: "reply"; id: string; change: Partial<Reply> }
  | { do: "surprise"; text: string }
  | { do: "part"; id: string }
  | { do: "draft"; change: Partial<Pick<Draft, "name" | "text">> }
  | { do: "keep"; text: string }
  | { do: "out"; id: string; order: string[] }
  | { do: "chair"; on: boolean }
  | { do: "piece"; at: number; id: string | null };

export const begin = (order: string[], queue: string[], pieces = 0): State => ({
  step: 1,
  reached: 1,
  own: { concern: "", priority: "", idea: "" },
  queue,
  ratings: {},
  order,
  why: "",
  rounds: [],
  surprise: "",
  draft: { name: "Option D", text: null, parts: [] },
  versions: [],
  out: null,
  chair: false,
  pieces: Array<null>(pieces).fill(null),
});

/** The visitor's own words close when they start reading other people's, and their ratings close once the group shows. */
export const ownOpen = (s: State) => s.reached <= AT.share;
export const ratingsOpen = (s: State) => !s.rounds.length;
/** True once the newest Morph has been ranked. */
export const reranked = (s: State) =>
  s.rounds.length > 1 && s.rounds.at(-1)!.order.includes(s.versions.at(-1)!.id);
/** First answers close before the group shows, so nobody else's view can sway them. */
export const repliesOpen = (s: State) =>
  s.rounds.length === 1 ? s.reached === AT.rank : reranked(s);
export const allHeard = (s: State) => s.queue.every((id) => s.ratings[id] !== undefined);

/** Some steps end with their own action, so nobody can skip past them. */
export function finishedStep(s: State): boolean {
  if (s.reached > s.step) return true;
  if (s.step === AT.discover) return allHeard(s);
  if (s.step === AT.rank) return s.rounds.length > 0;
  return s.step !== AT.morph && s.step !== AT.rerank;
}

export const draftText = (s: Scenario, own: Own, d: Draft) =>
  d.text ?? firstDraft(s, chosen(origins(s, own.idea), d.parts));

/** Why the Morph can't be used yet, or an empty string. */
export function draftProblem(s: Scenario, own: Own, { name, parts }: Draft, text: string): string {
  const from = origins(s, own.idea).filter((o) => o.parts.some((p) => parts.includes(p.id)));
  if (parts.length < 2) return "Choose at least two parts first.";
  if (from.length < 2)
    return "Take parts from at least two places. Otherwise it is one plan made smaller.";
  if (!name.trim()) return "Give your Morph a name.";
  if (!text.trim()) return "Describe your Morph in a sentence.";
  return "";
}

const to = (s: State, step: number): State => ({ ...s, step, reached: Math.max(s.reached, step) });
const sameParts = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

export function update(s: State, a: Action): State {
  switch (a.do) {
    case "start":
      return s.reached > 1 ? s : { ...s, order: a.order, queue: a.queue };
    case "reset":
      return a.to;
    case "go":
      return a.step >= 1 && a.step <= s.reached ? { ...s, step: a.step } : s;
    case "next":
      return finishedStep(s) ? to(s, Math.min(AT.end, s.step + 1)) : s;
    case "own":
      return ownOpen(s) ? { ...s, own: { ...s.own, ...a.change } } : s;
    case "rate":
      return ratingsOpen(s) ? { ...s, ratings: { ...s.ratings, [a.id]: a.n } } : s;
    case "place": {
      if (!s.order.includes(a.id)) return s;
      const order = s.order.filter((x) => x !== a.id);
      order.splice(a.to, 0, a.id);
      return { ...s, order };
    }
    case "why":
      return { ...s, why: a.text };
    case "lock": {
      const first = s.step === AT.rank && !s.rounds.length;
      const again = s.step === AT.rerank && s.out !== null && !reranked(s);
      if (!s.order.length || !(first || again)) return s;
      const round: Round = { order: s.order, why: s.why.trim(), out: s.out, replies: {} };
      const next = { ...s, rounds: [...s.rounds, round], order: [], why: "" };
      return first ? next : to(next, AT.rerank + 1);
    }
    case "reply": {
      const round = s.rounds.at(-1);
      if (!round || !repliesOpen(s) || !round.order.includes(a.id)) return s;
      const reply = { note: "", ...round.replies[a.id], ...a.change };
      const replies = { ...round.replies, [a.id]: reply };
      return { ...s, rounds: [...s.rounds.slice(0, -1), { ...round, replies }] };
    }
    case "chair":
      return ownOpen(s) ? { ...s, chair: a.on } : s;
    case "piece":
      return { ...s, pieces: s.pieces.map((p, i) => (i === a.at ? a.id : p)) };
    case "surprise":
      return { ...s, surprise: a.text };
    case "part": {
      const had = s.draft.parts;
      const parts = had.includes(a.id) ? had.filter((x) => x !== a.id) : [...had, a.id];
      return parts.length > ROOM ? s : { ...s, draft: { ...s.draft, parts } };
    }
    case "draft":
      return { ...s, draft: { ...s.draft, ...a.change } };
    case "keep": {
      const next = { name: s.draft.name.trim(), text: a.text.trim(), parts: s.draft.parts };
      const last = s.versions.at(-1);
      if (last?.name === next.name && last.text === next.text && sameParts(last.parts, next.parts))
        return to(s, AT.rerank);
      // New words or new parts make a new plan, so it is ranked and answered again. Earlier rounds stay as they were (DR-04).
      const versions = [...s.versions, { id: `m${s.versions.length + 1}`, ...next }];
      const fresh = { ...s, versions, out: null, order: [], why: "" };
      return { ...fresh, step: AT.rerank, reached: AT.rerank };
    }
    case "out":
      return reranked(s) ? s : { ...s, out: a.id, order: a.order };
  }
}
