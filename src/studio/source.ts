// Where the Studio reads and saves. Pages only know this interface, so a shared database can take its place later
// without changing a page. Today: made-up examples, plus decisions written in this browser.
import { z } from "zod";
import { accepts, type Answer } from "@/experiment/measure";
import { EXAMPLES, exampleAnswers } from "./samples";
import { altName, latestRound, noAnswers, type Answers, type Decision } from "./types";

/** One person's answers, given while trying a decision out. */
export type TestAnswer = {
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
        from: z.array(z.object({ id: text, keeps: text })),
        answers: z.array(text),
      }),
    ),
    access: z.enum(["invited", "link"]),
    expected: z.number().nullable(),
    groups: z.array(text),
    askWhy: z.boolean(),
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
    answers: async (id) => exampleAnswers(id) ?? memory.get(id) ?? noAnswers(),
    async addAnswer(id, answer) {
      const decision = read().find((d) => d.id === id);
      const round = decision && latestRound(decision);
      if (!decision || round?.state !== "open") throw new Error("This round isn’t open.");
      const complete =
        answer.order.length === round.options.length &&
        round.options.every((o) => answer.order.includes(o));
      if (!complete) throw new Error("Rank every option once.");
      const had = memory.get(id) ?? noAnswers();
      const participant = `test-${++count}`;
      const replies = round.options.flatMap((option) => {
        const given = answer.live[option];
        return given ? [{ option, answer: given.answer, note: given.note.trim() }] : [];
      });
      const noted = replies
        .filter((r) => r.note && !accepts(r.answer))
        .map((r) => ({ id: `${participant}-${r.option}`, about: r.option, text: r.note }));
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
      });
    },
    async clearAnswers(id) {
      memory.delete(id);
    },
  };
}

export const studio: StudioSource = browserSource(() => window.localStorage);

/** A new draft with the same question and starting alternatives. No answers, rounds or outcome come along. */
export function copyOf(d: Decision, id: string, now: string): Decision {
  return {
    ...d,
    id,
    source: "yours",
    status: "draft",
    title: `${d.title} (copy)`,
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
  const options = d.alternatives.slice(0, 3).map((a) => a.id);
  return {
    ...d,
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
