import { groupOrder } from "@/atlas/ranking.js";
import { CHECKED, ROLES, SOURCES, type Plan } from "./plans";

// What a group's answers add up to. No page code here, so every count can be tested.

export type Live = "yes" | "but" | "no";
/** LOW and HIGH are the ends of the slider and mean "no limit". */
export type Limits = { lo: number; hi: number; renters: "same" | "higher" | "no"; hiIf: number };
export type Person = {
  role: string;
  order: string[];
  live: Record<string, { answer: Live; why: string }>;
  limits: Limits | null;
};
export type Round = { plans: Plan[]; people: Person[] };

export const MIN_PEOPLE = 3;
export const LOW = 50;
export const HIGH = 120;
export const PRICES = Array.from({ length: (HIGH - LOW) / 5 + 1 }, (_, i) => LOW + i * 5);
export const anyPrice = (): Limits => ({ lo: LOW, hi: HIGH, renters: "same", hiIf: HIGH });
const KEEP = "renters with no other parking keep $65";

export type Fit = "yes" | "high" | "low" | "deal" | "none";
/** Can this person live with this price? Someone who gave no limits is "none", never "yes" (DR-01). */
export function fit(l: Limits | null, price: number, rentersKeep: boolean): Fit {
  if (!l) return "none";
  if (rentersKeep && l.renters === "no") return "deal";
  if (l.lo > LOW && price < l.lo) return "low";
  const top = rentersKeep && l.renters === "higher" ? l.hiIf : l.hi;
  return top < HIGH && price > top ? "high" : "yes";
}

export const fitCount = (people: Person[], price: number, rentersKeep: boolean) =>
  people.filter((p) => fit(p.limits, price, rentersKeep) === "yes").length;

/** The prices that work for the most people. The renters' price is used only when it adds someone. */
export function mostPeople(people: Person[]) {
  const gave = people.filter((p) => p.limits).length;
  if (!gave) return null;
  const search = (rentersKeep: boolean) => {
    const counts = PRICES.map((p) => fitCount(people, p, rentersKeep));
    const count = Math.max(...counts);
    return { count, rentersKeep, prices: PRICES.filter((_, i) => counts[i] === count) };
  };
  const plain = search(false);
  const keep = search(true);
  return { ...(keep.count > plain.count ? keep : plain), without: plain.count, gave };
}

export function priceRange(prices: number[]) {
  const runs: [number, number][] = [];
  for (const p of prices) {
    const last = runs.at(-1);
    if (last && last[1] === p - 5) last[1] = p;
    else runs.push([p, p]);
  }
  return runs
    .map(([a, b]) => {
      if (a === LOW && b === HIGH) return `Any price from $${LOW} to $${HIGH}`;
      return a === b ? `$${a}` : `$${a} to $${b}`;
    })
    .join(", or ");
}

export function mostPeopleText(people: Person[]) {
  const best = mostPeople(people);
  const n = people.length;
  if (!best) return "No one gave price limits.";
  const missing = best.gave < n ? ` ${n - best.gave} gave no limits.` : "";
  if (!best.count)
    return `No price from $${LOW} to $${HIGH} worked for anyone who gave limits.${missing}`;
  const only = best.rentersKeep
    ? `, if ${KEEP}. Without that, no price works for more than ${best.without}`
    : "";
  return `${priceRange(best.prices)} a month works for ${best.count} of ${n}${only}.${missing}`;
}

export function limitsText(l: Limits) {
  const range = (lo: number, hi: number) => {
    if (lo <= LOW && hi >= HIGH) return "any price";
    if (lo <= LOW) return `up to $${hi}`;
    if (hi >= HIGH) return `$${lo} or more`;
    return lo === hi ? `only $${lo}` : `$${lo} to $${hi}`;
  };
  const end =
    l.renters === "higher"
      ? `, or ${range(l.lo, Math.max(l.lo, l.hiIf))} if renters keep $65.`
      : l.renters === "no"
        ? ", but not if renters keep $65."
        : ".";
  return `You could live with ${range(l.lo, l.hi)}${end}`;
}

/** Every plan in the group's order. The order comes from the app's one ranking function (DR-09). */
export function standings({ plans, people }: Round) {
  return groupOrder(
    people,
    plans.map((p) => p.id),
  ).map((g) => {
    const plan = plans.find((p) => p.id === g.id)!;
    const given = people.map((p) => p.live[g.id]);
    const count = (a: Live) => given.filter((x) => x?.answer === a).length;
    const whys = (a: Live) => given.flatMap((x) => (x?.answer === a && x.why ? [x.why] : []));
    return {
      plan,
      place: g.place,
      first: g.first,
      yes: count("yes"),
      but: count("but"),
      no: count("no"),
      none: given.filter((x) => !x).length,
      whyNo: whys("no"),
      whyBut: whys("but"),
    };
  });
}
export type Standing = ReturnType<typeof standings>[number];

const WORDS = ["No one", "One person", "Two people", "Three people", "Four people", "Five people"];
export const peopleWord = (n: number) => WORDS[n] ?? `${n} people`;

export function answerCounts(s: Standing) {
  return [
    s.yes && `${s.yes} yes`,
    s.but && `${s.but} yes, with a concern`,
    s.no && `${s.no} no`,
    s.none && `${s.none} no answer`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export const missingRoles = (people: Person[]) =>
  ROLES.filter((r) => !people.some((p) => p.role === r.id)).map((r) => r.name);

/** The page for the council, as data, so the screen and the copied text can't disagree. */
export function councilPage(round: Round, earlier: Round[], date: string) {
  const { people, plans } = round;
  const n = people.length;
  const order = standings(round);
  const lead = order.filter((s) => s.place === 1);
  const roles = ROLES.map((r) => ({
    name: r.name,
    n: people.filter((p) => p.role === r.id).length,
  })).filter((r) => r.n);
  const unsaid = n - roles.reduce((t, r) => t + r.n, 0);
  const notCity = plans.filter((p) => p.id !== "proposed" && p.id !== "keep").map((p) => p.name);
  return {
    title: "Monthly prices at the Pearl Street garage",
    date: `For the Biddeford City Council, ${date}`,
    who: `${n} people answered on one shared device. This is a small group, not a survey of the city.`,
    objections: order.filter((s) => s.no),
    lead: `${lead.length > 1 ? "Tied for first" : "First choice"}: ${lead.map((s) => s.plan.name).join(" and ")}.`,
    leadLive: lead.map((s) => `${s.plan.name}: ${answerCounts(s)}, out of ${n}.`),
    concerns: lead.flatMap((s) => s.whyBut),
    order,
    price: mostPeopleText(people),
    answered: [
      ...roles.map((r) => `${r.name} (${r.n})`),
      ...(unsaid ? [`Didn’t say (${unsaid})`] : []),
    ].join(", "),
    notHeard: missingRoles(people).join(", "),
    method:
      "Each person ranked the plans, then said which ones they could live with. The lowest average place comes first, and ties go to the plan with more first choices. No answer is never counted as a yes." +
      (earlier.length ? ` This is round ${earlier.length + 1}, after a new plan was added.` : ""),
    drafts: notCity.length ? `Drafts for discussion, not city plans: ${notCity.join("; ")}.` : "",
    source: `Prices: Portland Press Herald, December 11, 2026. Saco Bay News, December 3, gives different figures for two passes. Last checked ${CHECKED}.`,
  };
}

export function councilText(page: ReturnType<typeof councilPage>) {
  const n = page.order[0]
    ? page.order[0].yes + page.order[0].but + page.order[0].no + page.order[0].none
    : 0;
  return [
    page.title,
    page.date,
    page.who,
    "",
    "WHAT PEOPLE CAN’T LIVE WITH",
    ...(page.objections.length
      ? page.objections.flatMap((s) => [
          `${s.plan.name}: ${s.no} of ${n} said no.`,
          ...s.whyNo.map((w) => `  “${w}”`),
        ])
      : ["No one said no to any plan."]),
    "",
    "WHERE THE GROUP STANDS",
    page.lead,
    ...page.concerns.map((w) => `  Concern: “${w}”`),
    ...page.order.map((s) => `${s.place}. ${s.plan.name}: ${answerCounts(s)}`),
    "",
    "THE PRICE PEOPLE COULD LIVE WITH (24/7 pass, any space)",
    page.price,
    "",
    "WHO ANSWERED",
    page.answered,
    ...(page.notHeard ? [`Not heard from: ${page.notHeard}`] : []),
    "",
    "HOW THIS WAS MADE",
    page.method,
    ...(page.drafts ? [page.drafts] : []),
    page.source,
    SOURCES.herald,
  ].join("\n");
}
