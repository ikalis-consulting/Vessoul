// Fixed rules that point at something worth talking about. No AI: the same rankings always give the same insights.
import type { Acceptance } from "./acceptanceAnalysis";
import type { Agreement } from "./agreementAnalysis";
import { lossesOf, type Pairwise } from "./pairwiseAnalysis";
import type { Stability } from "./stabilityAnalysis";
import type { Ranking } from "./types";

/** Every cut-off in one place. Shares run from 0 to 1. Pass your own to `analyzeDecision` to change any of them. */
export const THRESHOLDS = {
  /** Fewer confirmed rankings than this give no insights. */
  minBallots: 3,
  compromiseTopTwo: 0.75,
  compromiseFirst: 0.25,
  /** When more than this share already has the same first choice, there is nothing hidden to find. */
  compromiseMajority: 0.5,
  dividedFirst: 0.3,
  dividedLast: 0.3,
  /** How many rankings must change the leader when taken away. */
  unstableChanges: 1,
  conflictLosses: 1,
  rejections: 1,
  missing: 1,
  /** An acceptance gap is looked for in options at this place or better. */
  gapPlace: 1,
  /** Below this share of people saying they can live with it, there is a gap. */
  gapAccept: 0.5,
};
export type Thresholds = typeof THRESHOLDS;

export type InsightKind =
  | "unresolved-objection"
  | "unstable-result"
  | "ranking-conflict"
  | "hidden-compromise"
  | "divided-preferences"
  | "acceptance-gap"
  | "missing-perspectives";

export type Insight = {
  kind: InsightKind;
  /** The options it is about. */
  options: string[];
  title: string;
  /** In plain words. */
  explanation: string;
  numbers: { label: string; value: string }[];
  /** How it was worked out. */
  method: string;
  /** What it does not show. */
  limits: string;
  /** Something the group could ask next. */
  ask: string;
};

export type Facts = {
  ballots: number;
  ranking: Ranking;
  pairwise: Pairwise;
  agreement: Agreement;
  stability: Stability;
  acceptance: Acceptance;
  /** Whether people have been asked the Live-With question yet. Before that, there is no gap to report. */
  asked: boolean;
  participation: { expected: number; missing: string[] };
};

const share = (n: number, of: number) => (of ? n / of : 0);
/** Counts come before percentages (DR-07). */
const count = (n: number, of: number) => `${n} of ${of} (${Math.round(share(n, of) * 100)}%)`;
const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;
const list = (names: string[]) =>
  names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** `label` turns an option's id into its words. The answer is plain text, so escape it before putting it in a page. */
export function findInsights(
  f: Facts,
  label: (id: string) => string = (id) => id,
  t: Thresholds = THRESHOLDS,
): Insight[] {
  const n = f.ballots;
  if (n < t.minBallots) return [];
  const q = (id: string) => `“${label(id)}”`;
  const out: Insight[] = [];
  const { winners } = f.ranking;
  const lead = list(winners.map(q));
  const a = f.acceptance;

  if (a.no >= t.rejections)
    out.push({
      kind: "unresolved-objection",
      options: winners,
      title: "Unresolved objection",
      explanation: `${people(a.no)} said they cannot live with this result. An objection is a reason to look again. It is not a veto.`,
      numbers: [
        { label: "Said no", value: count(a.no, a.total) },
        { label: "Not answered", value: count(a.unanswered, a.total) },
      ],
      method: "Counts explicit “No” answers given for this exact result.",
      limits:
        "It says nothing about how strongly anyone feels, or about people who did not answer.",
      ask: "What would have to change for this to work for you?",
    });

  if (f.stability.checked && f.stability.changes >= t.unstableChanges)
    out.push({
      kind: "unstable-result",
      options: f.stability.leaders,
      title: "Unstable result",
      explanation:
        "Taking away one person’s ranking can change what leads. Treat the order as a starting point.",
      numbers: [
        {
          label: "Rankings that change the leader when taken away",
          value: count(f.stability.changes, f.stability.runs),
        },
        { label: "Could lead", value: list(f.stability.leaders.map(label)) },
      ],
      method: "Leaves out one ranking at a time and works the order out again.",
      limits: "In a small group, one ranking always carries a lot of weight.",
      ask: "If one more person joined, what might change?",
    });

  for (const id of winners) {
    const losses = lossesOf(id, f.pairwise);
    if (losses.length < t.conflictLosses) continue;
    const worst = losses.reduce((x, y) => (y.against > x.against ? y : x));
    out.push({
      kind: "ranking-conflict",
      options: [id, ...losses.map((l) => l.to)],
      title: "Ranking conflict",
      explanation: `${q(id)} leads overall, yet more people put ${q(worst.to)} above it when only those two are compared.`,
      numbers: [
        { label: `Put ${q(worst.to)} above ${q(id)}`, value: count(worst.against, n) },
        { label: "Comparisons the leader loses", value: String(losses.length) },
      ],
      method: "Compares the options two at a time and counts who put which one higher.",
      limits: "Both ways of counting are fair. They answer different questions.",
      ask: `What does ${q(worst.to)} do that ${q(id)} does not?`,
    });
  }

  const split = f.agreement.options.every((s) => share(s.first, n) <= t.compromiseMajority);
  for (const s of f.agreement.options) {
    if (
      split &&
      f.agreement.options.length > 2 &&
      share(s.topTwo, n) >= t.compromiseTopTwo &&
      share(s.first, n) <= t.compromiseFirst
    )
      out.push({
        kind: "hidden-compromise",
        options: [s.id],
        title: "Hidden compromise",
        explanation: `Few people put ${q(s.id)} first, but most put it in their top two. Counting only first choices would miss it.`,
        numbers: [
          { label: "First or second choice", value: count(s.topTwo, n) },
          { label: "First choice", value: count(s.first, n) },
        ],
        method: `Looks for an option in the top two for at least ${pct(t.compromiseTopTwo)} and first for at most ${pct(t.compromiseFirst)}, when no single option is the favorite of more than ${pct(t.compromiseMajority)}.`,
        limits: "A high place is a preference. Nobody has said they accept it because of this.",
        ask: `What would make ${q(s.id)} good enough for you?`,
      });
    if (share(s.first, n) >= t.dividedFirst && share(s.last, n) >= t.dividedLast)
      out.push({
        kind: "divided-preferences",
        options: [s.id],
        title: "Divided preferences",
        explanation: `${q(s.id)} is a favorite for some people and the last choice for others.`,
        numbers: [
          { label: "First choice", value: count(s.first, n) },
          { label: "Last choice", value: count(s.last, n) },
          { label: "Spread of places, 0 to 1", value: s.dispersion.toFixed(2) },
        ],
        method: `Looks for an option first for at least ${pct(t.dividedFirst)} and last for at least ${pct(t.dividedLast)}.`,
        limits: "It shows that people differ, not why.",
        ask: `What does ${q(s.id)} protect for some, and cost others?`,
      });
  }

  const accepted = a.yes + a.concern;
  if (
    f.asked &&
    f.ranking.options.some((o) => o.place <= t.gapPlace) &&
    share(accepted, a.total) < t.gapAccept
  )
    out.push({
      kind: "acceptance-gap",
      options: winners,
      title: "Acceptance gap",
      explanation: `${lead} ${winners.length > 1 ? "rank" : "ranks"} highest, but only ${accepted} of ${people(a.total)} said they can live with the result.`,
      numbers: [
        { label: "Said they can live with it", value: count(accepted, a.total) },
        { label: "Not answered", value: count(a.unanswered, a.total) },
      ],
      method: "Compares the top place with people’s own answers to “Can you live with it?” for this exact result.",
      limits: "People who have not answered are unknown. They are not a yes or a no.",
      ask: "Can you live with this result?",
    });

  const { missing, expected } = f.participation;
  if (missing.length >= t.missing)
    out.push({
      kind: "missing-perspectives",
      options: [],
      title: "Missing perspectives",
      explanation: `No ranking has come from ${list(missing)}.`,
      numbers: [{ label: "Heard from", value: count(expected - missing.length, expected) }],
      method: "Compares who was expected with the confirmed rankings.",
      limits: "One person in a seat does not speak for everyone like them.",
      ask: "Who else should be asked before anything is settled?",
    });
  return out;
}
