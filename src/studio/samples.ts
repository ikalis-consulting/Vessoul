// Three made-up decisions in the experiment's made-up town (CON-04, SEC-08). Every person, answer and date is fiction.
// Only the answers are listed here, as counts of people who gave the same ones. Every number on a page is worked out from them.
import type { Answer } from "@/experiment/measure";
import { TERN_LANDING } from "@/experiment/story";
import type { Alternative, Answers, Decision } from "./types";

/** The same shuffle every time, so the examples never change between visits. */
function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const repeat = <T>(counts: [T, number][]): T[] =>
  counts.flatMap(([value, n]) => Array.from({ length: n }, () => value));
const at = (start: string, day: number) =>
  new Date(Date.parse(`${start}T14:00:00Z`) + day * 86_400_000).toISOString();

const START: Alternative[] = TERN_LANDING.plans.map(
  ({ id, letter, name, does, helps, costs, parts }) => ({
    id,
    letter,
    name,
    does,
    helps,
    costs,
    parts: parts.map((p) => p.name),
    from: [],
    answers: [],
  }),
);

const waterfront: Decision = {
  id: "example-waterfront",
  source: "example",
  status: "decided",
  title: "The old cannery lot",
  organization: "Town of Tern Landing",
  owner: "Planning director",
  area: TERN_LANDING.town,
  question: TERN_LANDING.question,
  background:
    "The cannery closed nine years ago. The town owns the lot, and it is the last open piece of the waterfront. The lot can hold one project.",
  authority: "The planning committee advises. The town council decides.",
  documents: [],
  alternatives: [
    ...START,
    {
      id: "d",
      letter: "D",
      name: "The Living Waterfront",
      does: "Forty affordable apartments above locally run shops, with a public trail along the water.",
      helps: "Renters, shop owners, and anyone who walks the shore",
      costs: "Fewer homes than A, and a smaller park than B",
      parts: [],
      from: [
        { id: "a", keeps: "Affordable apartments" },
        { id: "b", keeps: "A public trail along the water" },
        { id: "c", keeps: "Locally run shops" },
      ],
      answers: [],
    },
    {
      id: "e",
      letter: "E",
      name: "The Living Waterfront, revised",
      does: "The same plan, with a permanent right to walk the shore and no building over four floors.",
      helps: "Renters, shop owners, and anyone who walks the shore",
      costs: "Thirty-four apartments instead of forty",
      parts: [],
      from: [{ id: "d", keeps: "Apartments, shops and the trail" }],
      answers: ["k-shore", "k-height"],
    },
  ],
  access: "invited",
  expected: 260,
  groups: ["Renters", "Shop owners", "People who fish", "Students"],
  askWhy: true,
  askThoughts: true,
  statements: [],
  rounds: [
    {
      id: "r1",
      n: 1,
      options: ["a", "b", "c"],
      state: "closed",
      opened: at("2026-10-05", 0),
      closed: at("2026-10-05", 10),
    },
    {
      id: "r2",
      n: 2,
      options: ["a", "b", "e"],
      state: "closed",
      opened: at("2026-11-09", 0),
      closed: at("2026-11-09", 8),
    },
  ],
  replies: {
    "k-rent":
      "The rent limits will be written into the deed for 40 years. The draft goes to the council with the plan.",
    "k-traffic":
      "A traffic count on Front Street comes first. The shops open only after it is public.",
    "k-upkeep":
      "Shop rents pay for the trail. The yearly cost will be in the town budget by March.",
    "k-size":
      "The lot can’t hold more homes and keep the trail. We chose the trail, and this is the cost.",
  },
  outcome: {
    option: "e",
    reasons:
      "More people said they could live with this plan than with any starting plan. It gives up six apartments to keep the shore open.",
    tasks: [
      { what: "Write the rent limits into the deed", who: "Town attorney", by: "2027-02-15" },
      { what: "Count traffic on Front Street", who: "Public works", by: "2027-03-01" },
      { what: "Publish the yearly cost of the trail", who: "Finance office", by: "2027-03-31" },
    ],
    followUp: "2027-06-01",
    at: at("2026-12-01", 0),
  },
  history: [
    { at: at("2026-10-05", 0), text: "Round 1 opened with three plans" },
    { at: at("2026-10-05", 10), text: "Round 1 closed and its results were shown" },
    { at: at("2026-10-20", 0), text: "A workshop combined parts of A, B and C into plan D" },
    { at: at("2026-11-02", 0), text: "Plan D was revised into plan E after two concerns" },
    { at: at("2026-11-09", 0), text: "Round 2 opened. Plan E took the place of plan C" },
    { at: at("2026-11-09", 8), text: "Round 2 closed and its results were shown" },
    { at: at("2026-11-24", 0), text: "The planning director replied to every concern in writing" },
    { at: at("2026-12-01", 0), text: "The council chose plan E" },
  ],
  created: at("2026-09-28", 0),
  updated: at("2026-12-01", 0),
};

type Six = [number, number, number, number, number, number];
const SAID: (Answer | null)[] = ["support", "live", "change", "no", "info", null];
/** Counts of support, live with, change, cannot, more information and no answer. One row per first choice in round 1. */
const WATERFRONT_ACCEPTANCE: [round: string, option: string, Record<string, Six>][] = [
  ["r1", "a", { a: [88, 16, 4, 1, 1, 2], b: [6, 24, 26, 12, 5, 5], c: [2, 14, 18, 18, 3, 3] }],
  ["r1", "b", { a: [16, 50, 24, 10, 6, 6], b: [60, 14, 2, 0, 1, 1], c: [3, 15, 16, 18, 3, 3] }],
  ["r1", "c", { a: [3, 19, 38, 40, 6, 6], b: [2, 12, 24, 34, 3, 3], c: [46, 9, 2, 0, 0, 1] }],
  ["r2", "e", { a: [50, 36, 9, 4, 3, 10], b: [34, 27, 7, 3, 2, 5], c: [12, 20, 8, 11, 4, 3] }],
];
/** How many found each statement important, and how many scored it, by first choice in round 1. */
const WATERFRONT_RATINGS: [id: string, text: string, Record<string, [number, number]>][] = [
  [
    "s-shore",
    "Everyone should be able to walk along the water.",
    { a: [94, 106], b: [74, 76], c: [42, 50] },
  ],
  ["s-work", "There should be steady work in town.", { a: [89, 104], b: [57, 70], c: [53, 55] }],
  [
    "s-nature",
    "The shore and the marsh should be protected.",
    { a: [89, 102], b: [70, 74], c: [39, 48] },
  ],
  [
    "s-home",
    "People who work here should be able to rent here.",
    { a: [104, 108], b: [51, 72], c: [25, 52] },
  ],
  [
    "s-tall",
    "Taller buildings are fine if they hold more homes.",
    { a: [78, 100], b: [22, 70], c: [38, 50] },
  ],
  [
    "s-shops",
    "Most of the lot should go to shops and offices.",
    { a: [41, 98], b: [19, 69], c: [47, 52] },
  ],
  [
    "s-park",
    "Parking on Front Street should stay free.",
    { a: [60, 95], b: [40, 68], c: [37, 50] },
  ],
  ["s-rink", "The town needs a skating rink in winter.", { a: [6, 9], b: [5, 6], c: [1, 3] }],
];

function waterfrontAnswers(): Answers {
  // 248 people: 112 put housing first, 78 the park and 58 the commercial plan.
  const first = shuffle(
    repeat([
      ["abc", 96],
      ["acb", 16],
      ["bac", 60],
      ["bca", 18],
      ["cab", 12],
      ["cba", 46],
    ]),
    7,
  ).map((order, i) => ({ participant: `w${i + 1}`, order: [...order] }));
  // 12 of them did not come back for round 2. Each list is for one first choice in round 1.
  const second: Record<string, string[]> = {
    a: repeat([
      ["eab", 48],
      ["eba", 14],
      ["aeb", 38],
      ["abe", 4],
      ["bea", 2],
    ]),
    b: repeat([
      ["eab", 6],
      ["eba", 26],
      ["bea", 34],
      ["bae", 3],
      ["aeb", 4],
      ["abe", 1],
    ]),
    c: repeat([
      ["eab", 16],
      ["eba", 14],
      ["aeb", 6],
      ["bea", 12],
      ["abe", 4],
      ["bae", 4],
    ]),
  };
  const groups = ["a", "b", "c"].map((option, i) => ({
    option,
    people: first.filter((p) => p.order[0] === option).map((p) => p.participant),
    back: shuffle(second[option]!, 20 + i),
  }));
  const answers: Answers = {
    rankings: first.map(({ participant, order }, i) => ({
      participant,
      round: "r1",
      order,
      why: "",
      at: at("2026-10-05", Math.floor(10 * (i / 248) ** 1.6)),
    })),
    acceptance: [],
    concerns: [
      {
        id: "k-shore",
        about: "d",
        text: "A trail can be closed later. Put the right to use it in writing.",
      },
      { id: "k-height", about: "d", text: "Five floors would block the view from Front Street." },
      { id: "k-rent", about: "e", text: "Say in writing how long the rents stay affordable." },
      {
        id: "k-traffic",
        about: "e",
        text: "Front Street can’t take more traffic. Show us a count first.",
      },
      { id: "k-upkeep", about: "e", text: "Who pays for the trail in ten years?" },
      { id: "k-size", about: "e", text: "Thirty-four homes is too few for what we are giving up." },
    ],
    statements: WATERFRONT_RATINGS.map(([id, text]) => ({ id, text })),
    ratings: [],
  };
  for (const { people, back } of groups)
    back.forEach((order, i) =>
      answers.rankings.push({
        participant: people[i]!,
        round: "r2",
        order: [...order],
        why: "",
        at: at("2026-11-09", Math.floor(8 * (i / back.length) ** 1.3)),
      }),
    );
  for (const [round, option, rows] of WATERFRONT_ACCEPTANCE)
    groups.forEach(({ option: group, people }, g) => {
      const counts = rows[group]!;
      // No answer goes to the end of the list, where the people who did not come back are.
      const given = [
        ...shuffle(repeat(SAID.slice(0, 5).map((a, i) => [a, counts[i]!])), 40 + g),
        ...repeat([[SAID[5]!, counts[5]]]),
      ];
      given.forEach((answer, i) => {
        if (answer)
          answers.acceptance.push({
            participant: people[i]!,
            round,
            option,
            answer,
            concern: null,
          });
      });
    });
  // Reasons given by 43 of the 51 people who have not accepted plan E. Giving one is optional.
  const reasons = repeat([
    ["k-rent", 16],
    ["k-traffic", 13],
    ["k-upkeep", 9],
    ["k-size", 5],
  ]);
  answers.acceptance
    .filter((r) => r.round === "r2" && ["no", "change", "info"].includes(r.answer))
    .sort((x, y) => SAID.indexOf(y.answer) - SAID.indexOf(x.answer))
    .forEach((r, i) => (r.concern = reasons[(i * 7) % 51] ?? null));
  for (const [statement, , rows] of WATERFRONT_RATINGS)
    groups.forEach(({ option, people }, g) => {
      const [important, rated] = rows[option]!;
      shuffle(people, 60 + g)
        .slice(0, rated)
        .forEach((participant, i) =>
          answers.ratings.push({
            participant,
            statement,
            score: i < important ? 4 + (i % 2) : 1 + (i % 3),
          }),
        );
    });
  return answers;
}

const option = (
  id: string,
  letter: string,
  name: string,
  does: string,
  helps: string,
  costs: string,
  parts: string[] = [],
): Alternative => ({
  id,
  letter,
  name,
  does,
  helps,
  costs,
  parts,
  from: [],
  answers: [],
});

const school: Decision = {
  ...waterfront,
  id: "example-school",
  status: "open",
  title: "When the school day starts",
  organization: "Tern Landing Schools",
  owner: "School superintendent",
  question: "When should the high school day start next fall?",
  background: "The high school starts at 7:40. One bus company serves every school in town.",
  authority: "The school board decides. This round advises it.",
  alternatives: [
    option(
      "a",
      "A",
      "Keep 7:40",
      "No change to classes, buses or sports.",
      "Families with early shifts",
      "Students keep the shortest nights",
    ),
    option(
      "b",
      "B",
      "Start at 8:10",
      "Classes move by 30 minutes. Buses run in the same order.",
      "Students who want more sleep",
      "Sports end later in the fall",
    ),
    option(
      "c",
      "C",
      "Start at 8:40",
      "Classes move by an hour. Younger children ride first.",
      "Students who travel far",
      "Younger children wait in the dark in winter",
    ),
  ],
  expected: 120,
  groups: ["Students", "Families", "Teachers", "Bus drivers"],
  rounds: [
    {
      id: "r1",
      n: 1,
      options: ["a", "b", "c"],
      state: "open",
      opened: at("2026-12-14", 0),
      closed: null,
    },
  ],
  replies: {},
  outcome: null,
  history: [{ at: at("2026-12-14", 0), text: "Round 1 opened with three start times" }],
  created: at("2026-12-10", 0),
  updated: at("2026-12-14", 0),
};
const schoolAnswers = (): Answers => ({
  rankings: shuffle(
    repeat([
      ["abc", 9],
      ["bac", 11],
      ["bca", 10],
      ["cba", 11],
    ]),
    5,
  ).map((order, i) => ({
    participant: `s${i + 1}`,
    round: "r1",
    order: [...order],
    why: "",
    at: at("2026-12-14", Math.floor(i / 6)),
  })),
  acceptance: [],
  concerns: [],
  statements: [],
  ratings: [],
});

const pantry: Decision = {
  ...waterfront,
  id: "example-pantry",
  status: "closed",
  title: "When the pantry board meets",
  organization: "Harbor Food Pantry",
  owner: "Board chair",
  question: "When should the board meet each month?",
  background: "Two members work evenings, and one drives an hour each way.",
  authority: "The board decides together.",
  alternatives: [
    option(
      "a",
      "A",
      "Tuesday evening",
      "In person at 6:30, as now.",
      "People who work days",
      "The long drive happens after dark",
      ["Meet in person", "Start at 6:30 in the evening"],
    ),
    option(
      "b",
      "B",
      "Wednesday lunch, online",
      "One hour at noon, by video.",
      "The member who lives far away",
      "Nobody meets in person",
      ["Meet by video", "Keep it to one hour"],
    ),
    option(
      "c",
      "C",
      "Saturday morning",
      "In person at 9:00, with coffee.",
      "People who work evenings",
      "It takes part of the weekend",
      ["Meet on a Saturday", "Coffee first"],
    ),
  ],
  expected: 6,
  groups: [],
  rounds: [
    {
      id: "r1",
      n: 1,
      options: ["a", "b", "c"],
      state: "closed",
      opened: at("2026-12-01", 0),
      closed: at("2026-12-01", 4),
    },
  ],
  replies: {},
  outcome: null,
  history: [
    { at: at("2026-12-01", 0), text: "Round 1 opened with three meeting times" },
    { at: at("2026-12-01", 4), text: "Round 1 closed and its results were shown" },
  ],
  created: at("2026-11-28", 0),
  updated: at("2026-12-01", 4),
};
function pantryAnswers(): Answers {
  const say = (i: number, given: string): Answers["acceptance"] =>
    [...given].flatMap((code, o) => {
      const answer = ({ s: "support", l: "live", c: "change", n: "no", i: "info" } as const)[code];
      const opt = "abc"[o]!;
      const concern =
        answer === "no" && opt === "a"
          ? "k-drive"
          : answer === "change" && opt === "b"
            ? "k-screen"
            : null;
      return answer
        ? [{ participant: `p${i + 1}`, round: "r1", option: opt, answer, concern }]
        : [];
    });
  return {
    rankings: ["abc", "acb", "bca", "cba", "bac"].map((order, i) => ({
      participant: `p${i + 1}`,
      round: "r1",
      order: [...order],
      why: "",
      at: at("2026-12-01", i < 3 ? 0 : i),
    })),
    // Each text is one person's answers about A, B and C. A dash is no answer.
    acceptance: ["slc", "scl", "nsl", "cls", "ls-"].flatMap((given, i) => say(i, given)),
    concerns: [
      { id: "k-drive", about: "a", text: "I can’t drive an hour home after dark." },
      { id: "k-screen", about: "b", text: "Meet in person at least four times a year." },
    ],
    statements: [],
    ratings: [],
  };
}

const ANSWERS_FOR: Record<string, () => Answers> = {
  [waterfront.id]: waterfrontAnswers,
  [school.id]: schoolAnswers,
  [pantry.id]: pantryAnswers,
};
export const EXAMPLES: readonly Decision[] = [school, pantry, waterfront];
export const exampleAnswers = (id: string): Answers | null => ANSWERS_FOR[id]?.() ?? null;
