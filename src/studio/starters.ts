// Ready-made starting points for a new decision. They fill in the question and three alternatives, and nothing about who
// is asking. Each alternative says who it helps and what it costs, at about the same length (CON-01). All can be edited.
import { blankDecision, type Alternative, type Decision } from "./types";

type Words = [name: string, does: string, helps: string, costs: string];
export type Starter = {
  id: string;
  label: string;
  title: string;
  question: string;
  alternatives: [Words, Words, Words];
};

export const STARTERS: readonly Starter[] = [
  {
    id: "meeting",
    label: "Pick a meeting time",
    title: "When our group meets",
    question: "When should our group meet?",
    alternatives: [
      [
        "Weekday evenings",
        "Meet after work, once a month.",
        "People who work days",
        "Parents miss bedtime",
      ],
      [
        "Weekday lunchtimes",
        "Meet at noon, once a month.",
        "People with evening duties",
        "Some can’t leave work",
      ],
      [
        "Saturday mornings",
        "Meet on a weekend, once a month.",
        "People who work weekdays",
        "Everyone gives up free time",
      ],
    ],
  },
  {
    id: "money",
    label: "Spend some money",
    title: "How we spend the money",
    question: "What should we spend this year’s money on first?",
    alternatives: [
      [
        "Fix what we have",
        "Repair the things people already use.",
        "People who come every week",
        "Nothing new this year",
      ],
      [
        "Start something new",
        "Pay for one new activity.",
        "People who aren’t coming yet",
        "Old repairs have to wait",
      ],
      [
        "Save it",
        "Keep the money for a bigger plan.",
        "People here in a few years",
        "No change anyone sees now",
      ],
    ],
  },
  {
    id: "space",
    label: "Share a space",
    title: "How we use the room",
    question: "How should we use the shared room?",
    alternatives: [
      [
        "Quiet space",
        "Keep it calm for reading and work.",
        "People who need to focus",
        "Groups have to meet elsewhere",
      ],
      [
        "Meeting space",
        "Let groups book it by the hour.",
        "Clubs and small groups",
        "Less time for dropping in",
      ],
      [
        "Open space",
        "Leave it free for anyone, any time.",
        "People who like to drop in",
        "Nobody can count on it",
      ],
    ],
  },
];

/** A new decision, filled in from a starting point when there is one. */
export function startFrom(starter: string | undefined, id: string, now: string): Decision {
  const d = blankDecision(id, now);
  const s = STARTERS.find((x) => x.id === starter);
  if (!s) return d;
  const alternatives: Alternative[] = d.alternatives.map((a, i) => {
    const [name, does, helps, costs] = s.alternatives[i as 0 | 1 | 2];
    return { ...a, name, does, helps, costs };
  });
  return { ...d, title: s.title, question: s.question, alternatives };
}
