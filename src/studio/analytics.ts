// What people's answers add up to. Pure functions: nothing here draws, saves or asks a server.
// Plain counts only. The group order belongs to ranking-adapter.ts (DR-09).
import { accepts, ANSWERS, tally, type Answer, type Tally } from "@/experiment/measure";
import { latestRound, type Answers, type Concern, type Decision, type Statement } from "./types";

/** Fewer finished rankings than this and a round can't be shown, the same minimum as the Decision room. */
export const MIN_TO_SHOW = 3;
/** Our own cut-offs, to check with real groups. Shares run from 0 to 1. */
export const CUTOFFS = {
  /** A score of 4 or 5 counts as important, as in the experiment. */
  important: 4,
  /** Each group needs this many scores before its share is shown. */
  minGroup: 5,
  /** Shared: important to at least this share of every group. */
  shared: 0.75,
  /** Different: the most and least interested groups are at least this far apart. */
  gap: 0.3,
  /** Percentages appear only when they describe at least this many people. */
  minPercent: 10,
};

export const percent = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
/** "179 of 248 (72%)". The counts always come first (DR-07). */
export const share = (n: number, of: number) =>
  of >= CUTOFFS.minPercent ? `${n} of ${of} (${percent(n, of)}%)` : `${n} of ${of}`;

/** Results stay hidden while a round is open, organizers included (DR-03). */
export const canShow = (d: Decision, a: Answers) =>
  latestRound(d)?.state === "closed" && rankedIn(a, latestRound(d)!.id).length >= MIN_TO_SHOW;

const rankedIn = (a: Answers, round: string) => a.rankings.filter((r) => r.round === round);
const people = (a: Answers) => [...new Set(a.rankings.map((r) => r.participant))];

export function participation(d: Decision, a: Answers) {
  const took = people(a).length;
  return {
    expected: d.expected,
    took,
    /** Null when nobody said how many people to expect. */
    missing: d.expected === null ? null : Math.max(0, d.expected - took),
    rounds: d.rounds.map((r) => ({ round: r, finished: rankedIn(a, r.id).length })),
  };
}

/** The day on the reader's own calendar, as 2026-10-05, to match the dates on the page. */
const dayKey = (iso: string) => {
  const t = new Date(iso);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}`;
};
/** How many people finished on each day of a round, including days when nobody did. */
export function byDay(a: Answers, round: string): { day: string; finished: number }[] {
  const days = rankedIn(a, round).map((r) => dayKey(r.at));
  if (!days.length) return [];
  const sorted = [...days].sort();
  const out: { day: string; finished: number }[] = [];
  const last = Date.parse(sorted.at(-1)!);
  for (let t = Date.parse(sorted[0]!); t <= last; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push({ day, finished: days.filter((x) => x === day).length });
  }
  return out;
}

export function preferences(d: Decision, a: Answers, roundId: string): Tally[] {
  const round = d.rounds.find((r) => r.id === roundId);
  if (!round) return [];
  return tally(
    round.options,
    rankedIn(a, roundId).map((r) => ({ id: r.participant, name: "", order: r.order })),
  );
}

export type Acceptance = {
  option: string;
  round: string;
  counts: Record<Answer, number>;
  accepted: number;
  /** Took part, but gave no answer about this option. Never counted as a yes (DR-01). */
  none: number;
  /** Everyone who has taken part so far, whether or not they answered this. */
  of: number;
};
export function acceptance(
  a: Answers,
  round: string,
  option: string,
  among?: Set<string>,
): Acceptance {
  const who = new Set(people(a).filter((p) => !among || among.has(p)));
  const rows = a.acceptance.filter(
    (r) => r.round === round && r.option === option && who.has(r.participant),
  );
  const counts = Object.fromEntries(
    ANSWERS.map(([k]) => [k, rows.filter((r) => r.answer === k).length]),
  ) as Record<Answer, number>;
  return {
    option,
    round,
    counts,
    accepted: rows.filter((r) => accepts(r.answer)).length,
    none: who.size - rows.length,
    of: who.size,
  };
}
/** Every option people were asked about in a round, in the round's own order. */
export const acceptanceIn = (d: Decision, a: Answers, roundId: string): Acceptance[] =>
  (d.rounds.find((r) => r.id === roundId)?.options ?? [])
    .filter((o) => a.acceptance.some((r) => r.round === roundId && r.option === o))
    .map((o) => acceptance(a, roundId, o));

/** The rounds whose results have been shown, with only their answers. Null when there are none (DR-03). */
export function shownBefore(d: Decision, a: Answers): { d: Decision; a: Answers } | null {
  const rounds = d.rounds.filter((r) => r.state === "closed");
  if (!rounds.length) return null;
  const ids = new Set(rounds.map((r) => r.id));
  const past = { ...d, rounds };
  const said = {
    ...a,
    rankings: a.rankings.filter((r) => ids.has(r.round)),
    acceptance: a.acceptance.filter((r) => ids.has(r.round)),
    // Scores carry no round, and some may come from the one still open.
    statements: [],
    ratings: [],
  };
  return canShow(past, said) ? { d: past, a: said } : null;
}

/** People grouped by what they put first in round 1, before anything was revised. */
export function firstChoiceGroups(d: Decision, a: Answers) {
  const first = d.rounds[0];
  if (!first) return [];
  const rows = rankedIn(a, first.id);
  return first.options.map((option) => ({
    option,
    people: new Set(rows.filter((r) => r.order[0] === option).map((r) => r.participant)),
  }));
}

/**
 * The option a page leads with: the recorded decision, or else the one most people said they could live with.
 * On a tie, or when nobody was asked, there isn't one. This is a count of explicit answers, not a winner.
 */
export function inFocus(d: Decision, a: Answers): { option: string; round: string } | null {
  const round = latestRound(d);
  if (!round) return null;
  if (d.outcome) {
    const asked = [...d.rounds].reverse().find((r) => r.options.includes(d.outcome!.option));
    return asked ? { option: d.outcome.option, round: asked.id } : null;
  }
  const rows = acceptanceIn(d, a, round.id);
  const top = Math.max(0, ...rows.map((r) => r.accepted));
  const best = rows.filter((r) => r.accepted === top);
  return top && best.length === 1 ? { option: best[0]!.option, round: round.id } : null;
}

export type Need = { concern: Concern | null; people: number; cannot: number };
/** Why people have not accepted one option, most common first. `concern: null` is people who gave no reason. */
export function whatWouldChange(a: Answers, round: string, option: string): Need[] {
  const rows = a.acceptance.filter(
    (r) => r.round === round && r.option === option && !accepts(r.answer),
  );
  const need = (id: string | null): Need => {
    const mine = rows.filter((r) => r.concern === id);
    return {
      concern: a.concerns.find((c) => c.id === id) ?? null,
      people: mine.length,
      cannot: mine.filter((r) => r.answer === "no").length,
    };
  };
  const ids = [...new Set(rows.map((r) => r.concern))].filter((id) => id !== null);
  const given = ids.map(need).sort((x, y) => y.people - x.people);
  const silent = need(null);
  return silent.people ? [...given, silent] : given;
}

/** Concerns given in the latest round, about any of its options. */
export function currentConcerns(d: Decision, a: Answers): Concern[] {
  const round = latestRound(d);
  if (!round) return [];
  const live = new Set(
    a.acceptance
      .filter((r) => r.round === round.id && !accepts(r.answer) && r.concern)
      .map((r) => r.concern),
  );
  return a.concerns.filter((c) => live.has(c.id));
}
/** Current concerns that the decision owner has not answered in writing. A decision can't close with any (DR-02). */
export const unanswered = (d: Decision, a: Answers): Concern[] =>
  currentConcerns(d, a).filter((c) => !d.replies[c.id]?.trim());

export type Priority = {
  statement: Statement;
  groups: { option: string; important: number; rated: number; size: number }[];
  /** Everyone who scored it, whatever they chose first. */
  important: number;
  rated: number;
  kind: "shared" | "different" | "mixed" | "few";
};
/** Which statements matter to people who started from different first choices. */
export function priorities(d: Decision, a: Answers): Priority[] {
  const groups = firstChoiceGroups(d, a);
  return a.statements.map((statement) => {
    const rows = a.ratings.filter((r) => r.statement === statement.id);
    const counted = groups.map(({ option, people: who }) => {
      const mine = rows.filter((r) => who.has(r.participant));
      return {
        option,
        important: mine.filter((r) => r.score >= CUTOFFS.important).length,
        rated: mine.length,
        size: who.size,
      };
    });
    const shares = counted.map((g) => (g.rated ? g.important / g.rated : 0));
    const low = Math.min(...shares);
    const few = counted.length < 2 || counted.some((g) => g.rated < CUTOFFS.minGroup);
    const kind = few
      ? "few"
      : low >= CUTOFFS.shared
        ? "shared"
        : Math.max(...shares) - low >= CUTOFFS.gap
          ? "different"
          : "mixed";
    const important = rows.filter((r) => r.score >= CUTOFFS.important).length;
    return { statement, groups: counted, important, rated: rows.length, kind };
  });
}
