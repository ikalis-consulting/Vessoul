// The made-up town in the experiment “The Option Nobody Chose”. Every person, plan and word here is fiction (CON-04), and none of it reaches a real result.
// The page only reads a Scenario, so a real group could later arrive in the same shape from a database.

export type Need = { id: string; name: string };
/** One piece of a plan that a Morph can keep. `say` is how it reads in the middle of a sentence. */
export type Part = {
  id: string;
  name: string;
  say: string;
  needs: string[];
  /** Which drawing in Scene.tsx stands for it. */
  art: string;
};
export type Plan = {
  id: string;
  letter: string;
  name: string;
  does: string;
  helps: string;
  costs: string;
  parts: Part[];
};
export type Person = {
  id: string;
  /** People go by a role, as people in a real group go by an alias (DR-06). Reads in the middle of a sentence. */
  name: string;
  /** Plan ids, first choice to last. */
  order: string[];
  says: string;
  needs: string[];
  worry: { plan: string; need: string; says: string };
};
/** One anonymous thought, with how important each made-up person found it, from 1 to 5. */
export type Thought = {
  id: string;
  says: string;
  need: string | null;
  ratings: Record<string, number>;
};
export type Source = { title: string; url: string };
/** One documented fact. Every one has a source (CON-02). */
export type Fact = { says: string; from: Source };
/** The real question a chapter is modeled on. It never holds a made-up person or number (CON-04). */
export type Real = {
  place: string;
  about: string;
  /** Where the real decision stood on the day it was checked. */
  stands: Fact;
  facts: Fact[];
  checked: string;
};
/** Something to share out between the plans: money, or land on a small map. `size` is what one piece is worth. */
export type Split = {
  kind: "money" | "land";
  title: string;
  intro: string;
  pieces: number;
  size: number;
  /** What one piece of land is called, when it isn’t an acre. */
  unit?: string;
  /** What each made-up person asked for, in pieces. Together they ask for more than there is. */
  asks: { who: string; plan: string; pieces: number }[];
};
/** A way to look closer on the first step. Everything in it is simulated. */
export type Look = { title: string; intro: string } & (
  | {
      /** Move through a day and see who wants the same spaces. `cars` goes in the order of `who`. */
      kind: "day";
      room: number;
      who: string[];
      hours: { at: string; cars: number[] }[];
    }
  /** Slide between the place today and each option. */
  | { kind: "before" }
  /** The same spot, as different people see it. */
  | { kind: "eyes"; eyes: { who: string; says: string; sees: string[] }[] }
);
/** What only a chapter in a regional book has. The made-up town has none of it. */
export type Chapter = {
  real: Real;
  /** Someone the made-up town forgot to invite. The visitor may answer from their chair. */
  chair: { who: string; says: string };
  split?: Split;
  look?: Look;
  /** One more mix to compare with, shown only after the visitor has built their own. */
  mix: string;
  /** A chapter in another book with the same disagreement under it. */
  next: { id: string; says: string[] };
};
export type Backdrop = "harbor" | "river" | "coast" | "street" | "highway";
export type Scenario = {
  id: string;
  town: string;
  title: string;
  sub: string;
  tale: string[];
  question: string;
  /** The hint under “One concern”. */
  worry: string;
  /** How the Morph Studio talks about the space: “The lot has room for 3 parts”, “3 parts on the lot”. */
  room: { has: string; on: string };
  /** How a description written from the parts begins. */
  lead: string;
  backdrop: Backdrop;
  /** The drawings that stand there before anything is decided. */
  before: string[];
  chapter?: Chapter;
  plans: Plan[];
  needs: Need[];
  people: Person[];
  thoughts: Thought[];
};

export const TERN_LANDING: Scenario = {
  id: "common-ground",
  town: "Tern Landing",
  title: "The option nobody chose",
  sub: "What might we discover together that none of us would have chosen alone?",
  tale: [
    "The cannery closed in spring. Its lot is the last open piece of the waterfront, and now the town owns it.",
    "Three plans are on the table. There is room for one. Each has people who need it, and each leaves someone out.",
    "The town council will decide, after it has heard from people like you. You live here too. Say what you think first. Then find out what your neighbors need.",
  ],
  worry: "What worries you about changing the waterfront?",
  room: { has: "The lot has room for", on: "on the lot" },
  lead: "A waterfront with",
  backdrop: "harbor",
  before: ["cannery"],
  question: "What should the old cannery lot become?",
  needs: [
    { id: "home", name: "A home people can afford" },
    { id: "shore", name: "A shore open to everyone" },
    { id: "work", name: "Steady work in town" },
    { id: "winter", name: "A waterfront that is alive in winter" },
  ],
  plans: [
    {
      id: "a",
      letter: "A",
      name: "Affordable housing",
      does: "Sixty apartments, with rents tied to what local people earn.",
      helps: "Renters, and people who work in town",
      costs: "Most of the shore becomes yards and parking",
      parts: [
        {
          id: "a1",
          name: "Affordable apartments",
          say: "affordable apartments",
          art: "homes",
          needs: ["home"],
        },
        {
          id: "a2",
          name: "Workshops at street level",
          say: "workshops at street level",
          art: "workshops",
          needs: ["work"],
        },
        {
          id: "a3",
          name: "A community room",
          say: "a community room",
          art: "hall",
          needs: ["winter"],
        },
      ],
    },
    {
      id: "b",
      letter: "B",
      name: "Public waterfront park",
      does: "A park with a trail, a fishing pier and a lawn for events.",
      helps: "Anyone who wants to reach the water",
      costs: "The town pays for upkeep and gains no homes",
      parts: [
        {
          id: "b1",
          name: "A public trail along the water",
          say: "a public trail along the water",
          art: "trail",
          needs: ["shore"],
        },
        { id: "b2", name: "A fishing pier", say: "a fishing pier", art: "pier", needs: ["shore"] },
        {
          id: "b3",
          name: "A lawn that freezes into a rink",
          say: "a lawn that freezes into a rink",
          art: "rink",
          needs: ["winter"],
        },
      ],
    },
    {
      id: "c",
      letter: "C",
      name: "Commercial development",
      does: "Shops, offices and a boat yard, with an indoor market.",
      helps: "Shop owners, and people looking for work",
      costs: "More traffic, and rents nearby may rise",
      parts: [
        {
          id: "c1",
          name: "Locally run shops",
          say: "locally run shops",
          art: "shops",
          needs: ["work", "winter"],
        },
        {
          id: "c2",
          name: "An indoor market",
          say: "an indoor market",
          art: "market",
          needs: ["winter"],
        },
        {
          id: "c3",
          name: "A boat repair yard",
          say: "a boat repair yard",
          art: "boatyard",
          needs: ["work"],
        },
      ],
    },
  ],
  people: [
    {
      id: "aide",
      name: "the health aide",
      order: ["a", "b", "c"],
      says: "I care for people in this town and drive forty minutes home, because I can’t rent here. On days off I bring my son to the water.",
      needs: ["home", "shore"],
      worry: {
        plan: "c",
        need: "home",
        says: "Offices push rents up. I’d end up driving even farther.",
      },
    },
    {
      id: "captain",
      name: "the ferry captain",
      order: ["b", "a", "c"],
      says: "My grandchildren learned to swim off that lot. Sell the shore once and you never get it back.",
      needs: ["shore", "winter"],
      worry: {
        plan: "c",
        need: "winter",
        says: "All winter I walk past dark windows. Offices that close at five won’t change that.",
      },
    },
    {
      id: "shop",
      name: "the shop owner",
      order: ["c", "b", "a"],
      says: "I sell bait and coffee. From November to April I can count my customers on one hand.",
      needs: ["work", "winter"],
      worry: {
        plan: "a",
        need: "winter",
        says: "If it’s all homes, nobody else has a reason to come down here.",
      },
    },
    {
      id: "student",
      name: "the student",
      order: ["c", "a", "b"],
      says: "My brother left because there was no job for him here, and no room he could afford.",
      needs: ["work", "home"],
      worry: { plan: "b", need: "work", says: "A park is nice. It won’t hire me." },
    },
  ],
  thoughts: [
    {
      id: "t1",
      says: "People who work here should be able to rent here.",
      need: "home",
      ratings: { aide: 5, captain: 4, shop: 4, student: 5 },
    },
    {
      id: "t2",
      says: "Everyone should be able to walk along the water.",
      need: "shore",
      ratings: { aide: 5, captain: 5, shop: 4, student: 4 },
    },
    {
      id: "t3",
      says: "Young people need a reason to stay.",
      need: "work",
      ratings: { aide: 4, captain: 4, shop: 5, student: 5 },
    },
    {
      id: "t4",
      says: "I dread the empty streets from November to April.",
      need: "winter",
      ratings: { aide: 3, captain: 5, shop: 5, student: 3 },
    },
    {
      id: "t5",
      says: "Front Street can’t take any more traffic.",
      need: null,
      ratings: { aide: 4, captain: 5, shop: 2, student: 2 },
    },
    {
      id: "t6",
      says: "Build nothing. Leave the lot open.",
      need: "shore",
      ratings: { aide: 2, captain: 5, shop: 1, student: 1 },
    },
    {
      id: "t7",
      says: "Let one big company build it, if that is fastest.",
      need: null,
      ratings: { aide: 1, captain: 1, shop: 3, student: 4 },
    },
  ],
};
