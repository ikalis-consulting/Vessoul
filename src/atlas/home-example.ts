// The home page's opening, and the made-up example that sections 03 and 04 share. The server sends the opening in the first HTML,
// so this file must stay small: the book catalog and sections 02 to 05 are in home.ts, which loads with the engine.
// The five people and three plans are made up. They live in memory, and nothing here is saved, sent or counted (SEC-08).
// The group order always comes from groupOrder, the same function real decisions use (DR-09).
import { groupOrder } from "./ranking.js";

export type Plan = "close" | "repair" | "build";
export type Ballot = { id: string; who: string; order: string[] };
export type HomeState = {
  /** The lifeguard's ranking. The other four never change. */
  order: Plan[];
  /** Section 03: count whole rankings, or first choices only. */
  full: boolean;
  /** Section 04: which conditions the new plan answers, and whether everyone has been asked again. */
  add: number[];
  asked: boolean;
  /** Section 02: how many times the visitor asked for other questions. */
  page: number;
};

/** Each plan says who it helps and who pays for it, in the same few words (CON-01). */
export const PLANS: Record<Plan, { l: string; h: string; c: string }> = {
  close: { l: "Close the pool", h: "taxpayers", c: "swimmers" },
  repair: { l: "Repair the pool", h: "families", c: "taxpayers a little" },
  build: { l: "Build a new pool", h: "swim teams", c: "taxpayers the most" },
};
export const PLAN_IDS = Object.keys(PLANS) as Plan[];
const GUARD = "lifeguard";
const OTHERS: Ballot[] = [
  { id: "neighbor", who: "Neighbor", order: ["close", "repair", "build"] },
  { id: "treasurer", who: "Treasurer", order: ["close", "repair", "build"] },
  { id: "coach", who: "Swim coach", order: ["build", "repair", "close"] },
  { id: "teen", who: "Teenager", order: ["build", "repair", "close"] },
];
export const newHome = (): HomeState => ({
  order: ["repair", "close", "build"],
  full: false,
  add: [],
  asked: false,
  page: 0,
});

export const label = (id: string) => PLANS[id as Plan].l;

export const ballots = (order: Plan[]): Ballot[] => [
  ...OTHERS,
  { id: GUARD, who: "Lifeguard", order: [...order] },
];

/** The group order, and how many people did not have the leading plan first. */
export function collective(order: Plan[]) {
  const people = ballots(order);
  const group = groupOrder(people, PLAN_IDS);
  const leader = group[0]!;
  return { people, group, leader, without: people.length - leader.first };
}

/** The same five people, counted the way a simple vote does: first choices and nothing else. */
export function vote(order: Plan[]) {
  const people = ballots(order);
  const counts = PLAN_IDS.map((id) => ({ id, n: people.filter((p) => p.order[0] === id).length }));
  const most = Math.max(...counts.map((c) => c.n));
  return { counts, most, winners: counts.filter((c) => c.n === most).map((c) => c.id) };
}

/** What would happen if all five put a new, fourth plan second, right behind their own favorite. */
export function fourth(order: Plan[]) {
  const people = ballots(order).map((p) => ({
    ...p,
    order: [p.order[0]!, "new", ...p.order.slice(1)],
  }));
  return groupOrder(people, [...PLAN_IDS, "new"])[0]!;
}

/* ---------- drawings ---------- */
/* A game piece for each person. Same size and body for all; what they carry tells them apart, and the name is always written beside it. */
const CARRY: Record<string, string> = {
  neighbor: `<path fill="var(--chart-3)" d="M12 15q0-10 10-10t10 10z"/><path fill="var(--chart-3)" d="M22 12h15v4H22z"/>`,
  treasurer: `<path fill="var(--chart-5)" d="M11 17q-1-13 11-13t11 13q-4-7-11-7t-11 7z"/><path fill="none" stroke="var(--night)" stroke-width="1.6" d="M14 19h6v3h-6zM24 19h6v3h-6zM20 20h4"/>`,
  coach: `<path fill="var(--chart-2)" d="M10 19Q9 6 22 6t12 13z"/><path fill="none" stroke="var(--night)" stroke-width="2" d="M10 20h24"/><path fill="var(--chart-1)" stroke="var(--night)" stroke-width="1.6" d="M13 18h8v5h-8zM23 18h8v5h-8z"/>`,
  teen: `<path fill="none" stroke="var(--chart-4)" stroke-width="3.500" d="M11 20Q11 5 22 5t11 15"/><path fill="var(--chart-4)" d="M8 17h6v9H8zM30 17h6v9h-6z"/>`,
  lifeguard: `<path fill="var(--paper)" stroke="var(--night)" stroke-width="1.6" d="M5 16q0-3 8-3 0-9 9-9t9 9q8 0 8 3z"/><path fill="none" stroke="var(--night)" stroke-width="1.6" d="M15 36l7 9 7-9"/><circle cx="22" cy="47" r="3.500" fill="var(--paper)" stroke="var(--night)" stroke-width="1.6"/>`,
};
export const piece = (id: string) =>
  `<svg class="pc${id === GUARD ? " mv" : ""}" viewBox="0 0 44 62" aria-hidden="true"><path class="pcb" d="M7 60V47q0-13 15-13t15 13v13z"/><circle cx="22" cy="21" r="11.500" fill="var(--paper)" stroke="var(--night)" stroke-width="1.600"/>${CARRY[id]}</svg>`;

/* ---------- the opening ---------- */
export const TAG = '<p class="exb">Simulated example. Made-up people.</p>';

/** The example beside the headline: five made-up people, three plans, and one ranking the visitor can change. */
export const preview = (order: Plan[]) => {
  const { people, group, leader, without } = collective(order);
  const tied = group.filter((g) => g.place === 1);
  const head =
    tied.length > 1
      ? `A tie: ${tied.map((g) => `“${label(g.id)}”`).join(" and ")}`
      : `“${label(leader.id)}” leads the group’s order`;
  return `<div class="heroex" role="group" aria-labelledby="hxt">${TAG}<h2 id="hxt">The town pool is leaking. Five people rank three plans.</h2><ul class="hxp">${people.map((p) => `<li>${piece(p.id)}<span>${p.who}</span><small>1st: ${label(p.order[0]!)}</small></li>`).join("")}</ul><h3 id="hxl">Change the lifeguard’s ranking</h3><ol class="hxo" aria-labelledby="hxl">${order.map((id, i) => `<li><b>${i + 1}</b><span>${label(id)}<small>Helps ${PLANS[id].h}, costs ${PLANS[id].c}</small></span><button class="b" data-a="hmove" data-v="${i}:-1" aria-label="Move ${label(id)} up"${i ? "" : " disabled"}>↑</button><button class="b" data-a="hmove" data-v="${i}:1" aria-label="Move ${label(id)} down"${i < order.length - 1 ? "" : " disabled"}>↓</button></li>`).join("")}</ol><div class="hxr" id="hxr"><h3>${head}</h3><ol class="bars">${group.map((g) => `<li><b>${g.place}</b><div class="t"><span>${label(g.id)}</span><span>average place ${g.avg.toFixed(1)}</span></div><i style="width:${Math.max(3, ((3 - g.avg) / 2) * 100)}%"></i></li>`).join("")}</ol><p>${without} of ${people.length} people did not get their first choice. The order does not say who can live with it.</p></div></div>`;
};

export const hero = (order: Plan[] = newHome().order) =>

  `<div class="herotx"><p class="eyebrow">Community Atlas / Experiment 01</p><h1>What happens when nobody gets their first choice?</h1><p>Explore a real community decision, rank three possibilities, and discover what everyone might be willing to live with.</p><div class="row"><button class="b p" data-a="go" data-v="demo">Try a 3-minute experiment</button><button class="b lit" data-a="toshelf">Explore the Atlas</button></div></div>${preview(order)}`;
