// Where the Studio reads and saves. Pages only know this interface, so a shared database can take its place later
// without changing a page. Today: made-up examples, plus decisions written in this browser.
import { z } from "zod";
import { accepts, type Answer } from "@/experiment/measure";
import { EXAMPLES, exampleAnswers } from "./samples";
import {
  altName,
  latestRound,
  lines,
  nextLetter,
  noAnswers,
  type Alternative,
  type Answers,
  type Decision,
  type Statement,
} from "./types";

/** One person's answers, given while trying a decision out. */
export type TestAnswer = {
  /** Someone who answered an earlier round, or nobody for a new person. */
  participant?: string | null;
  /** What matters to them, in their own words. Other people score it. */
  thought?: string;
  /** How important they found each statement, 1 to 5. A skipped one is left out. */
  scores?: Record<string, number>;
  order: string[];
  why: string;
  live: Record<string, { answer: Answer; note: string }>;
};

export interface StudioSource {
  list(): Promise<Decision[]>;
  get(id: string): Promise<Decision | null>;
  save(decision: Decision): Promise<Decision>;
  remove(id: string): Promise<void>;
  answers(id: string): Promise<Answers>;
  addAnswer(id: string, answer: TestAnswer): Promise<void>;
  clearAnswers(id: string): Promise<void>;
}

const KEY = "vessoul-studio-decisions";
const text = z.string();
const Saved = z.array(
  z.object({
    id: text,
    source: z.literal("yours"),
    status: z.enum(["draft", "open", "closed", "decided"]),
    title: text,
    organization: text,
    owner: text,
    area: text,
    question: text,
    background: text,
    authority: text,
    documents: z.array(z.object({ title: text, url: text })),
    alternatives: z.array(
      z.object({
        id: text,
        letter: text,
        name: text,
        does: text,
        helps: text,
        costs: text,
        parts: z.array(text).default([]),
        from: z.array(z.object({ id: text, keeps: text })),
        answers: z.array(text),
      }),
    ),
    access: z.enum(["invited", "link"]),
    expected: z.number().nullable(),
    groups: z.array(text),
    askWhy: z.boolean(),
    askThoughts: z.boolean().default(false),
    statements: z.array(text).default([]),
    rounds: z.array(
      z.object({
        id: text,
        n: z.number(),
        options: z.array(text),
        state: z.enum(["open", "closed"]),
        opened: text,
        closed: text.nullable(),
      }),
    ),
    replies: z.record(text, text),
    outcome: z
      .object({
        option: text,
        reasons: text,
        tasks: z.array(z.object({ what: text, who: text, by: text })),
        followUp: text,
        at: text,
      })
      .nullable(),
    history: z.array(z.object({ at: text, text })),
    created: text,
    updated: text,
  }),
);

export const UNREADABLE =
  "The decisions saved in this browser can’t be read. They may be from another version. Nothing was deleted.";
export const FULL =
  "This browser wouldn’t save the change. Its storage may be full or switched off.";

/** Only what an organizer wrote goes in here, never an answer. */
export function browserSource(storage: () => Storage, now = () => new Date()): StudioSource {
  const memory = new Map<string, Answers>();
  let count = 0;
  const read = (): Decision[] => {
    const raw = storage().getItem(KEY);
    if (!raw) return [];
    try {
      return Saved.parse(JSON.parse(raw));
    } catch {
      throw new Error(UNREADABLE);
    }
  };
  const write = (all: Decision[]) => {
    try {
      storage().setItem(KEY, JSON.stringify(all));
    } catch {
      throw new Error(FULL);
    }
  };
  const example = (id: string) => EXAMPLES.find((d) => d.id === id);
  return {
    list: async () => [...read(), ...EXAMPLES],
    get: async (id) => example(id) ?? read().find((d) => d.id === id) ?? null,
    async save(decision) {
      if (decision.source !== "yours" || example(decision.id))
        throw new Error("An example can’t be changed. Make a copy instead.");
      const next = { ...decision, updated: now().toISOString() };
      const all = read();
      const known = all.some((d) => d.id === next.id);
      write(known ? all.map((d) => (d.id === next.id ? next : d)) : [next, ...all]);
      return next;
    },
    async remove(id) {
      write(read().filter((d) => d.id !== id));
      memory.delete(id);
    },
    async answers(id) {
      const made = exampleAnswers(id);
      if (made) return made;
      const mine = memory.get(id) ?? noAnswers();
      const decision = read().find((d) => d.id === id);
      return { ...mine, statements: [...starters(decision), ...mine.statements] };
    },
    async addAnswer(id, answer) {
      const decision = read().find((d) => d.id === id);
      const round = decision && latestRound(decision);
      if (!decision || round?.state !== "open") throw new Error("This round isn’t open.");
      const complete =
        answer.order.length === round.options.length &&
        round.options.every((o) => answer.order.includes(o));
      if (!complete) throw new Error("Rank every option once.");
      const had = memory.get(id) ?? noAnswers();
      const back = answer.participant ?? null;
      if (back && !had.rankings.some((r) => r.participant === back))
        throw new Error("That person hasn’t answered before.");
      if (had.rankings.some((r) => r.participant === back && r.round === round.id))
        throw new Error("That person has already answered this round.");
      const participant = back ?? `test-${++count}`;
      const thought = answer.thought?.trim();
      const known = [...starters(decision), ...had.statements];
      const scored = Object.entries(answer.scores ?? {}).filter(
        ([statement, score]) =>
          [1, 2, 3, 4, 5].includes(score) &&
          known.some((s) => s.id === statement && s.by !== participant) &&
          !had.ratings.some((r) => r.participant === participant && r.statement === statement),
      );
      const replies = round.options.flatMap((option) => {
        const given = answer.live[option];
        return given ? [{ option, answer: given.answer, note: given.note.trim() }] : [];
      });
      const noted = replies
        .filter((r) => r.note && !accepts(r.answer))
        .map((r) => ({
          id: `${participant}-${round.id}-${r.option}`,
          about: r.option,
          text: r.note,
        }));
      memory.set(id, {
        ...had,
        rankings: [
          ...had.rankings,
          {
            participant,
            round: round.id,
            order: answer.order,
            why: answer.why.trim(),
            at: now().toISOString(),
          },
        ],
        acceptance: [
          ...had.acceptance,
          ...replies.map((r) => ({
            participant,
            round: round.id,
            option: r.option,
            answer: r.answer,
            concern: noted.find((c) => c.about === r.option)?.id ?? null,
          })),
        ],
        concerns: [...had.concerns, ...noted],
        statements:
          thought && !had.statements.some((s) => s.by === participant)
            ? [...had.statements, { id: `${participant}-says`, text: thought, by: participant }]
            : had.statements,
        ratings: [
          ...had.ratings,
          ...scored.map(([statement, score]) => ({ participant, statement, score })),
        ],
      });
    },
    async clearAnswers(id) {
      memory.delete(id);
    },
  };
}

const starters = (d: Decision | undefined): Statement[] =>
  lines(d?.statements ?? []).map((text, i) => ({ id: `start-${i + 1}`, text }));

export const studio: StudioSource = browserSource(() => window.localStorage);

/** A new draft with the same question and starting alternatives. No answers, rounds or outcome come along. */
export function copyOf(d: Decision, id: string, now: string): Decision {
  return {
    ...d,
    id,
    source: "yours",
    status: "draft",
    title: d.title.trim() && `${d.title.trim()} (copy)`,
    alternatives: d.alternatives.slice(0, 3),
    rounds: [],
    replies: {},
    outcome: null,
    history: [],
    created: now,
    updated: now,
  };
}
export const newId = () => `d-${crypto.randomUUID().slice(0, 8)}`;

const log = (d: Decision, at: string, said: string) => [...d.history, { at, text: said }];
export function openRound(d: Decision, now: string): Decision {
  // Starting again leaves later revisions behind: they were written for answers that are gone.
  const alternatives = d.alternatives.slice(0, 3).map((a) => ({ ...a, parts: lines(a.parts) }));
  const options = alternatives.map((a) => a.id);
  return {
    ...d,
    alternatives,
    statements: lines(d.statements),
    status: "open",
    rounds: [{ id: "r1", n: 1, options, state: "open", opened: now, closed: null }],
    replies: {},
    history: log(d, now, "Round 1 opened with three alternatives"),
  };
}
export function closeRound(d: Decision, now: string): Decision {
  const round = latestRound(d);
  if (!round) return d;
  return {
    ...d,
    status: "closed",
    rounds: d.rounds.map((r) => (r === round ? { ...r, state: "closed", closed: now } : r)),
    history: log(d, now, `Round ${round.n} closed and its results were shown`),
  };
}
/** A revised alternative, before it has an id or a letter. */
export type Revision = Pick<Alternative, "name" | "does" | "helps" | "costs" | "from" | "answers">;
/** Adds a revised alternative and opens the next round with it in place of `out`. Earlier rounds stay as they were (DR-04). */
export function nextRound(d: Decision, made: Revision, out: string, now: string): Decision {
  const last = latestRound(d);
  if (!last || last.state !== "closed" || d.status !== "closed")
    throw new Error("Close this round first.");
  if (!last.options.includes(out)) throw new Error("Choose which alternative it replaces.");
  const id = `alt-${d.alternatives.length + 1}`;
  const letter = nextLetter(d);
  const n = last.n + 1;
  const from = [...new Set(made.from.map((f) => f.id))].map(
    (x) => d.alternatives.find((a) => a.id === x)?.letter ?? x,
  );
  const parents = from.length > 1 ? `${from.slice(0, -1).join(", ")} and ${from.at(-1)}` : from[0];
  const added: Alternative = { ...made, name: made.name.trim(), id, letter, parts: [] };
  const text = [
    `${letter}, ${added.name}, was made from parts of ${parents}`,
    `Round ${n} opened. ${added.name} took the place of ${altName(d, out)}`,
  ];
  return {
    ...d,
    status: "open",
    alternatives: [...d.alternatives, added],
    rounds: [
      ...d.rounds,
      {
        id: `r${n}`,
        n,
        options: last.options.map((o) => (o === out ? id : o)),
        state: "open",
        opened: now,
        closed: null,
      },
    ],
    history: [...d.history, ...text.map((said) => ({ at: now, text: said }))],
  };
}
export function decide(
  d: Decision,
  outcome: NonNullable<Decision["outcome"]>,
  replies: Decision["replies"],
): Decision {
  return {
    ...d,
    status: "decided",
    outcome,
    replies,
    history: log(d, outcome.at, `The decision was recorded: ${altName(d, outcome.option)}`),
  };
}
