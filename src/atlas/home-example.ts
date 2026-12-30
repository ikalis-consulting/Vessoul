// The made-up example on the home page, and the opening that shows it. The server sends the opening in the first HTML,
// so this file must stay small: the book catalog and sections 02 to 05 are in home.ts, which loads with the engine.
// The five people and three plans are made up. They live in memory, and nothing here is saved, sent or counted (SEC-08).
// The group order always comes from groupOrder, the same function real decisions use (DR-09).
import { groupOrder } from "./ranking.js";

export type Plan = "cars" | "sundays" | "summer";
export type Ballot = { id: string; who: string; order: string[] };
export type HomeState = {
  /** The baker's ranking, the one a visitor can move. */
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
  cars: { l: "Cars as usual", h: "drivers", c: "people on foot" },
  sundays: { l: "Car-free Sundays", h: "families", c: "Sunday drivers" },
  summer: { l: "Car-free all summer", h: "cafés", c: "daily drivers" },
};
export const PLAN_IDS = Object.keys(PLANS) as Plan[];
const BAKER = "baker";
const OTHERS: Ballot[] = [
  { id: "driver", who: "Driver", order: ["cars", "sundays", "summer"] },
  { id: "neighbor", who: "Neighbor", order: ["cars", "sundays", "summer"] },
  { id: "cafe", who: "Café owner", order: ["summer", "sundays", "cars"] },
  { id: "student", who: "Student", order: ["summer", "sundays", "cars"] },
];
export const newHome = (): HomeState => ({
  order: ["sundays", "cars", "summer"],
  full: false,
  add: [],
  asked: false,
  page: 0,
});

export const label = (id: string) => PLANS[id as Plan].l;

export const ballots = (order: Plan[]): Ballot[] => [
  ...OTHERS,
  { id: BAKER, who: "Baker", order: [...order] },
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
  driver: `<path fill="var(--chart-3)" d="M12 15q0-10 10-10t10 10z"/><path fill="var(--chart-3)" d="M22 12h15v4H22z"/>`,
  neighbor: `<path fill="var(--chart-5)" d="M11 17q-1-13 11-13t11 13q-4-7-11-7t-11 7z"/><path fill="none" stroke="var(--night)" stroke-width="1.6" d="M14 19h6v3h-6zM24 19h6v3h-6zM20 20h4"/>`,
  cafe: `<path fill="var(--chart-2)" d="M11 22q-2-17 11-17t11 17l-3-7q-8 0-13-4-3 3-3 11z"/><path fill="var(--paper)" d="M16 43h11v8H16z"/><path fill="none" stroke="var(--paper)" stroke-width="2" d="M27 45h4v4h-4"/>`,
  student: `<path fill="none" stroke="var(--chart-4)" stroke-width="3.500" d="M11 20Q11 5 22 5t11 15"/><path fill="var(--chart-4)" d="M8 17h6v9H8zM30 17h6v9h-6z"/>`,
  baker: `<path fill="var(--paper)" stroke="var(--night)" stroke-width="1.600" d="M13 15V10q-6-1-4-6 3-4 7-2 6-4 12 0 4-2 7 2 2 5-4 6v5z"/>`,
};
export const piece = (id: string) =>
  `<svg class="pc${id === BAKER ? " mv" : ""}" viewBox="0 0 44 62" aria-hidden="true"><path class="pcb" d="M7 60V47q0-13 15-13t15 13v13z"/><circle cx="22" cy="21" r="11.500" fill="var(--paper)" stroke="var(--night)" stroke-width="1.600"/>${CARRY[id]}</svg>`;

/* ---------- the opening ---------- */
export const TAG = '<p class="exb">Simulated example. Made-up people.</p>';

/* Every plan keeps the same height wherever the pieces stand, so nothing moves under a thumb (DES-07). */
const yard = (s: HomeState) => {
  const { people, group } = collective(s.order);
  return `<ul class="yard" aria-label="The three plans, and who has each one first">${PLAN_IDS.map(
    (id) => {
      const g = group.find((x) => x.id === id)!;
      const here = people.filter((p) => p.order[0] === id);
      return `<li${g.place === 1 ? ' class="on"' : ""}><h3>${label(id).replace("Car-free", '<span class="nw">Car-free</span>')}</h3><p class="yp">${g.place === 1 ? "Leads" : ["", "", "2nd", "3rd"][g.place]}</p><ul class="stood" aria-label="${here.length ? "First choice of" : "Nobody’s first choice"}">${here.map((p) => `<li data-pc="${p.id}">${piece(p.id)}<span>${p.who}</span></li>`).join("")}</ul></li>`;
    },
  ).join("")}</ul>`;
};

const ballot = (s: HomeState) =>
  `<div class="hrank" role="group" aria-labelledby="hrankh"><h3 id="hrankh">${piece(BAKER)}Move the baker’s ranking</h3><ol>${s.order
    .map(
      (id, i) =>
        `<li data-hr="${id}"><span class="grip" aria-hidden="true" title="Drag to move">${i + 1}</span><span>${label(id)}</span><span class="mv"><button class="b" data-a="hup" data-v="${id}" aria-label="Move ${label(id)} up, from place ${i + 1} of 3" ${i ? "" : "disabled"}>↑</button><button class="b" data-a="hdown" data-v="${id}" aria-label="Move ${label(id)} down, from place ${i + 1} of 3" ${i < 2 ? "" : "disabled"}>↓</button></span></li>`,
    )
    .join("")}</ol></div>`;

export const hero = (s: HomeState = newHome()) =>
  `<div class="herotx"><p class="eyebrow">Community Atlas / Experiment 01</p><h1>What happens when nobody gets their first choice?</h1><p>Explore a real community decision, rank three possibilities, and discover what everyone might be willing to live with.</p><div class="row"><button class="b p" data-a="go" data-v="demo">Try a 3-minute experiment</button><button class="b lit" data-a="toshelf">Explore the Atlas</button></div></div>
<section class="hx" aria-labelledby="hxh">${TAG}<h2 id="hxh">Should Main Street go car-free?</h2>${yard(s)}${ballot(s)}<p class="hout"><span><b>${collective(s.order).without} of 5</b> didn’t get their first choice.</span> <button class="lnk" data-a="hfour">Could it be all 5?</button></p></section>`;
