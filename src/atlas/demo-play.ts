// The sums behind the playable example. Pure functions only: nothing here is saved, sent or counted.
// The group order always comes from groupOrder and the counts from acceptCounts, the same two functions real decisions use.
import { acceptCounts } from "./accept";
import { DEMO } from "./demo-data";
import { groupOrder } from "./ranking.js";

export type Answer = "yes" | "but" | "no";
export type Play = {
  /** The visitor's order. Empty means they chose to watch, so Person 5 keeps the ranking written for the example. */
  order: string[];
  live: Answer | "";
  note: string;
};

export const IDS = DEMO.options.map((o) => o.id);
/** The one chair a visitor can take: the future tenant. */
export const SEAT = "demo-p5";
const OTHERS = DEMO.people.filter((p) => p.id !== SEAT);

const orderKey = (people: { order: string[] }[]) =>
  groupOrder(people, IDS)
    .map((g) => g.id)
    .join(">");

/** Everything the page shows for one ranking and one Live-With answer. */
export function play({ order, live, note }: Play) {
  const mine = order.length === IDS.length;
  const people = DEMO.people.map((p) =>
    p.id === SEAT && mine ? { ...p, who: "You", why: "", order } : p,
  );
  const group = groupOrder(people, IDS);
  const key = orderKey(people);
  const leader = group[0]!.id;
  const written: Record<string, { v: Answer; note: string }> = DEMO.answers[leader] ?? {};
  const rows = people.map((p) => {
    const a =
      p.id === SEAT ? (mine && live ? { v: live, note: note.trim() } : null) : written[p.id];
    return { ...p, live: a ? { v: a.v, for: key, note: a.note } : null };
  });
  return { mine, rows, group, key, leader, counts: acceptCounts(rows, key) };
}

/** The four other people on their own, before the visitor's ranking is added. */
export const without = () => groupOrder(OTHERS, IDS);

const permutations = (a: string[]): string[][] =>
  a.length < 2
    ? [a]
    : a.flatMap((x) => permutations(a.filter((y) => y !== x)).map((r) => [x, ...r]));

/** Every ranking the visitor could have given, and which option would then lead. */
export const everyRanking = () =>
  permutations(IDS).map((order) => ({ order, leader: play({ order, live: "", note: "" }).leader }));

/** What a ranking alone would have hidden about the visitor, or nothing when the two answers point the same way. */
export function surprise(p: Play): string {
  const r = play(p);
  if (!r.mine || !p.live) return "";
  const place = p.order.indexOf(r.leader) + 1;
  if (place === 1 && p.live === "no")
    return "You ranked this plan first, and you still cannot live with it. Your ranking alone would have hidden that.";
  if (place === 1 && p.live === "but")
    return "You ranked this plan first, and you still have a concern. Your ranking alone would have hidden that.";
  if (place === IDS.length && p.live !== "no")
    return "You ranked this plan last, and you can still live with it. Your ranking alone would have hidden that.";
  return "";
}

/** The common-ground lists for this play. Only what people in it said, plus readings that hold whichever plan leads. */
export function common(p: Play) {
  const r = play(p);
  const said = (text: string, roles: string[]) => ({ text, basis: "said", roles });
  const nos = r.rows.filter((x) => x.live?.v === "no");
  const seat = r.rows.find((x) => x.id === SEAT)!;
  const garage = r.rows.filter((x) => x.order[0] === "demo-c");
  return {
    ...DEMO.common,
    // Conditions carry no name or role, as DR-06 asks.
    objections: r.rows
      .filter((x) => x.live && x.live.v !== "yes")
      .map((x) =>
        said(
          x.live!.note ? `“${x.live!.note}”` : "Someone gave no reason. They do not have to.",
          [],
        ),
      ),
    unresolved: nos.length
      ? [
          said(
            `${nos.length === 1 ? "One person" : `${nos.length} people`} cannot live with the leading plan.`,
            [],
          ),
        ]
      : [],
    missing: [
      ...DEMO.common.missing,
      ...(seat.live
        ? []
        : [
            said("The future tenant has not said whether they can live with the leading plan.", [
              "Future tenant",
            ]),
          ]),
    ],
    minority:
      garage.length === 1
        ? [said("Only the future tenant ranked the garage first.", ["Future tenant"])]
        : [],
  };
}
