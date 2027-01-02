// The whole challenge: words, people, costs and rules. Everything here is made up.
export type PlanId = "homes" | "park" | "trade";
export type NeedId = "afford" | "water" | "work" | "stay";
export type PersonId = "renter" | "deckhand" | "neighbor" | "cafe";
export type PieceId =
  "homes" | "locals" | "parking" | "path" | "garden" | "marsh" | "shops" | "dock" | "hotel";
export type Answer = "support" | "accept" | "needs" | "cannot";
import { groupOrder as siteOrder } from "@/atlas/ranking.js";
import type { Token } from "./story";
export type Reply = { a: Answer; note: string };

export const PLANS: {
  id: PlanId;
  name: string;
  short: string;
  helps: string;
  costs: string;
  pieces: PieceId[];
}[] = [
  {
    id: "homes",
    name: "Affordable housing",
    short: "Housing",
    helps: "Renters and people who work nearby",
    costs: "The open edge of the pier and room for boats",
    pieces: ["homes", "locals", "parking"],
  },
  {
    id: "park",
    name: "Public waterfront park",
    short: "Park",
    helps: "Walkers, families and nearby streets",
    costs: "Space that could hold homes or jobs",
    pieces: ["path", "garden", "marsh"],
  },
  {
    id: "trade",
    name: "Commercial district",
    short: "Commercial",
    helps: "Boat crews, shop owners and visitors",
    costs: "Quiet, and a free way down to the water",
    pieces: ["shops", "dock", "hotel"],
  },
];
export const plan = (id: PlanId) => PLANS.find((p) => p.id === id)!;

export const PIECES: Record<
  PieceId,
  { name: string; from: PlanId; plots: number; cost: number; needs: NeedId[]; askedBy: PersonId[] }
> = {
  homes: {
    name: "Affordable homes",
    from: "homes",
    plots: 2,
    cost: 4,
    needs: ["afford", "stay"],
    askedBy: ["renter", "cafe"],
  },
  locals: {
    name: "First homes for locals",
    from: "homes",
    plots: 0,
    cost: 1,
    needs: ["afford", "stay"],
    askedBy: ["renter"],
  },
  parking: { name: "Residents’ parking", from: "homes", plots: 2, cost: 1, needs: [], askedBy: [] },
  path: {
    name: "Open waterfront path",
    from: "park",
    plots: 1,
    cost: 2,
    needs: ["water"],
    askedBy: ["neighbor"],
  },
  garden: {
    name: "Community garden",
    from: "park",
    plots: 1,
    cost: 1,
    needs: ["stay"],
    askedBy: ["neighbor"],
  },
  marsh: { name: "Storm-ready shoreline", from: "park", plots: 1, cost: 2, needs: [], askedBy: [] },
  shops: {
    name: "Small local shops",
    from: "trade",
    plots: 1,
    cost: 1,
    needs: ["work"],
    askedBy: ["cafe"],
  },
  dock: {
    name: "Working dock",
    from: "trade",
    plots: 1,
    cost: 2,
    needs: ["work", "water"],
    askedBy: ["deckhand"],
  },
  hotel: { name: "Visitor hotel", from: "trade", plots: 2, cost: 0, needs: ["work"], askedBy: [] },
};
export const PIECE_IDS = Object.keys(PIECES) as PieceId[];
export const SPACE = 6;
export const BUDGET = 10;

export const NEEDS: { id: NeedId; name: string }[] = [
  { id: "afford", name: "Rents people can keep paying" },
  { id: "water", name: "Getting down to the water" },
  { id: "work", name: "Work that lasts all year" },
  { id: "stay", name: "Staying part of this place" },
];
export const need = (id: NeedId) => NEEDS.find((n) => n.id === id)!;

export const PEOPLE: {
  id: PersonId;
  role: string;
  order: PlanId[];
  why: string;
  needs: Partial<Record<NeedId, string>>;
}[] = [
  {
    id: "renter",
    role: "Renter",
    order: ["homes", "park", "trade"],
    why: "My lease ends in spring, and I can’t find anything here I can pay for.",
    needs: {
      afford: "My rent went up twice in one year. Once more and I’m gone.",
      stay: "I grew up four streets from here. I don’t want to be from somewhere I can’t live.",
    },
  },
  {
    id: "deckhand",
    role: "Deckhand",
    order: ["trade", "homes", "park"],
    why: "This pier is where I work. A plan without boats is a plan without me.",
    needs: {
      work: "We need a place to unload in January, not only in July.",
      water: "The edge has to stay clear. You can’t tie a boat to a view.",
      stay: "If the boats go, my crew goes, and nobody comes back.",
    },
  },
  {
    id: "neighbor",
    role: "Neighbor",
    order: ["park", "homes", "trade"],
    why: "It’s the last open spot on our side of the harbor.",
    needs: {
      water: "It’s the last place I can reach the water without buying something.",
      stay: "I’ve walked here for thirty years. People know me.",
    },
  },
  {
    id: "cafe",
    role: "Café owner",
    order: ["trade", "park", "homes"],
    why: "Last winter nearly closed us. I need people walking past.",
    needs: {
      afford: "My cook drives fifty minutes because nothing near here is in reach.",
      work: "I let two people go every November. I’d like to stop doing that.",
      stay: "Half my regulars have moved inland. I notice who’s missing.",
    },
  },
];

export const ANSWERS: { id: Answer; name: string; short: string }[] = [
  { id: "support", name: "Support", short: "I want this" },
  { id: "accept", name: "Accept", short: "I can live with it" },
  { id: "needs", name: "Needs changes", short: "Not as it stands" },
  { id: "cannot", name: "Cannot accept", short: "Not this plan" },
];
export const isYes = (a?: Answer) => a === "support" || a === "accept";

/** How each made-up person answers an exact set of ideas. Written by hand from what they said. */
export function reply(who: PersonId, set: PieceId[]): Reply {
  const has = (p: PieceId) => set.includes(p);
  if (who === "renter") {
    if (has("homes") && has("locals"))
      return has("hotel") ? { a: "accept", note: "" } : { a: "support", note: "" };
    if (has("homes"))
      return { a: "needs", note: "Only if people who already live here get the first homes." };
    return { a: "cannot", note: "There’s nowhere to live in this plan." };
  }
  if (who === "deckhand") {
    if (has("dock"))
      return has("shops") || has("homes") || has("hotel")
        ? { a: "support", note: "" }
        : { a: "accept", note: "" };
    return has("hotel")
      ? { a: "cannot", note: "A hotel where the boats were won’t work." }
      : { a: "needs", note: "Only if boats can still tie up and unload." };
  }
  if (who === "neighbor") {
    if (has("path"))
      return has("garden") || has("marsh") ? { a: "support", note: "" } : { a: "accept", note: "" };
    return has("hotel")
      ? { a: "cannot", note: "A hotel would close off the last open edge." }
      : { a: "needs", note: "Only if anyone can still walk to the water." };
  }
  if (has("shops"))
    return has("homes") || has("path") ? { a: "support", note: "" } : { a: "accept", note: "" };
  if (has("homes") || has("path")) return { a: "accept", note: "" };
  return { a: "needs", note: "Only if something here brings people in winter." };
}

/** The site's own group-order rule, in its one place (DR-09). */
export const groupOrder = (orders: PlanId[][]) =>
  siteOrder(
    orders.map((order) => ({ order })),
    PLANS.map((p) => p.id),
  ) as { id: PlanId; avg: number; first: number }[];

export const totals = (set: PieceId[]) => ({
  plots: set.reduce((t, p) => t + PIECES[p].plots, 0),
  cost: set.reduce((t, p) => t + PIECES[p].cost, 0),
});
export const samePlan = (set: PieceId[]) =>
  PLANS.find((p) => p.pieces.length === set.length && p.pieces.every((x) => set.includes(x)));

export type Version = { n: number; name: string; pieces: PieceId[]; you?: Answer | undefined };
export type State = {
  screen: "home" | "play";
  step: number;
  order: PlanId[];
  needs: NeedId[];
  round1: Partial<Record<PlanId, Answer>>;
  pieces: PieceId[];
  name: string;
  versions: Version[];
  open: boolean;
  token: Token | undefined;
  read: PersonId[];
  solved: number; // story: your object, stories read, clues found (-1 before the puzzle)
};
export const tally = (set: PieceId[], you?: Answer) => {
  const others = PEOPLE.map((p) => reply(p.id, set));
  const all = [...others.map((r) => r.a), ...(you ? [you] : [])];
  return {
    yes: all.filter(isYes).length,
    no: all.filter((a) => !isYes(a)).length,
    waiting: you ? 0 : 1,
    concerns: [
      ...others.filter((r) => !isYes(r.a)).map((r) => r.note),
      ...(you && !isYes(you)
        ? [
            "You said this plan " +
              (you === "needs" ? "needs changes." : "isn’t one you can accept."),
          ]
        : []),
    ],
    by: Object.fromEntries(
      ANSWERS.map((x) => [x.id, all.filter((a) => a === x.id).length]),
    ) as Record<Answer, number>,
  };
};
export const sharedNeeds = (yours: NeedId[]) =>
  NEEDS.map((n) => ({
    ...n,
    count: PEOPLE.filter((p) => p.needs[n.id]).length + (yours.includes(n.id) ? 1 : 0),
  })).sort((a, b) => b.count - a.count);
