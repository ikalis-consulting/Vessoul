// The records behind Decision Studio. Answers, counts and plan wording come from the experiment in src/experiment;
// this file adds what an organizer needs around them: ids, rounds, dates and who is running the decision.
import type { Answer } from "@/experiment/measure";

export type Alternative = {
  id: string;
  letter: string;
  name: string;
  does: string;
  helps: string;
  costs: string;
  /** Short pieces of it that a revision can keep, such as "Affordable apartments". Optional. */
  parts: string[];
  /** Where a revised alternative came from, and what it kept from each. Empty for a starting alternative. */
  from: { id: string; keeps: string }[];
  /** Concerns this revision was written to answer. Only the people who raised them can say they are settled. */
  answers: string[];
};
export type Round = {
  id: string;
  n: number;
  /** Ids of the alternatives ranked in this round. They never change once it opens (DR-04). */
  options: string[];
  state: "open" | "closed";
  opened: string;
  closed: string | null;
};
export type Task = { what: string; who: string; by: string };
export type Outcome = {
  option: string;
  reasons: string;
  tasks: Task[];
  followUp: string;
  at: string;
};
export type Access = "invited" | "link";
export type Status = "draft" | "open" | "closed" | "decided";

export type Decision = {
  id: string;
  /** "example" is made up, from start to finish. "yours" was written in this browser. */
  source: "example" | "yours";
  status: Status;
  title: string;
  organization: string;
  owner: string;
  area: string;
  question: string;
  background: string;
  authority: string;
  documents: { title: string; url: string }[];
  alternatives: Alternative[];
  access: Access;
  expected: number | null;
  /** Groups the organizer wants to hear from, such as "Renters". */
  groups: string[];
  askWhy: boolean;
  /** Ask each person what matters to them, then how important others' thoughts are, before they rank. */
  askThoughts: boolean;
  /** Statements the organizer wrote for people to score. What people add themselves stays with the answers. */
  statements: string[];
  rounds: Round[];
  /** The organizer's written replies, by concern (DR-02). */
  replies: Record<string, string>;
  outcome: Outcome | null;
  history: { at: string; text: string }[];
  created: string;
  updated: string;
};

export type RankingRow = {
  participant: string;
  round: string;
  /** Alternative ids, first choice first. */
  order: string[];
  why: string;
  at: string;
};
export type AcceptanceRow = {
  participant: string;
  round: string;
  option: string;
  answer: Answer;
  /** The concern this person gave, if any. A reason is always optional (DR-08). */
  concern: string | null;
};
export type Concern = { id: string; about: string; text: string };
/** `by` is the person who wrote it, so the page never asks them to score their own words. Nobody sees it. */
export type Statement = { id: string; text: string; by?: string };
/** How important one person found one statement, 1 to 5. A skipped statement has no row. */
export type RatingRow = { participant: string; statement: string; score: number };

/** Everything people said about one decision. It never goes into browser storage (AGENTS.md). */
export type Answers = {
  rankings: RankingRow[];
  acceptance: AcceptanceRow[];
  concerns: Concern[];
  statements: Statement[];
  ratings: RatingRow[];
};
export const noAnswers = (): Answers => ({
  rankings: [],
  acceptance: [],
  concerns: [],
  statements: [],
  ratings: [],
});

export const LETTERS = ["A", "B", "C"] as const;
export const blankAlternative = (i: number): Alternative => ({
  id: `alt-${i + 1}`,
  letter: LETTERS[i] ?? String(i + 1),
  name: "",
  does: "",
  helps: "",
  costs: "",
  parts: [],
  from: [],
  answers: [],
});
export function blankDecision(id: string, now: string): Decision {
  return {
    id,
    source: "yours",
    status: "draft",
    title: "",
    organization: "",
    owner: "",
    area: "",
    question: "",
    background: "",
    authority: "",
    documents: [],
    alternatives: LETTERS.map((_, i) => blankAlternative(i)),
    access: "invited",
    expected: null,
    groups: [],
    askWhy: true,
    askThoughts: true,
    statements: [],
    rounds: [],
    replies: {},
    outcome: null,
    history: [],
    created: now,
    updated: now,
  };
}
export const titleOf = (d: Pick<Decision, "title">) => d.title.trim() || "Untitled decision";
/** Lines someone typed, without blanks or repeats. */
export const lines = (all: readonly string[]) => [
  ...new Set(all.map((t) => t.trim()).filter(Boolean)),
];
export const nextLetter = (d: Pick<Decision, "alternatives">) =>
  d.alternatives.length < 26 ? String.fromCharCode(65 + d.alternatives.length) : "New";
export const latestRound = (d: Decision) => d.rounds.at(-1);
export const altName = (d: Decision, id: string) =>
  d.alternatives.find((a) => a.id === id)?.name ?? id;
