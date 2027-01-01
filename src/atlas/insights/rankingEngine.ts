// Turns rankings into one order. An experimental Community Atlas method, separate from VESSOUL's own methodology.
// `legacy` is the rule every real decision uses. It calls groupOrder, so there is still one function for it (DR-09).
import { groupOrder } from "../ranking.js";
import type { Ballot, Intake, MethodId, Problem, RankedOption, Ranking } from "./types";

export const METHOD_NOTE =
  "An experimental Community Atlas method. It is separate from VESSOUL’s own methodology.";

export const METHODS: Record<MethodId, { label: string; how: string }> = {
  legacy: {
    label: "Average place",
    how: "The lowest average place leads. If two are level, the one with more first choices goes ahead. If they are still level, they share the place.",
  },
  borda: {
    label: "Normalized Borda",
    how: "Each ranking gives an option points for every option below it. Points become a share of the most possible. Options with the same points share the place, with no tie-break.",
  },
};

function problem(ballot: Ballot, options: ReadonlySet<string>): Problem | null {
  if (new Set(ballot.order).size !== ballot.order.length) return "same option twice";
  const whole = ballot.order.length === options.size && ballot.order.every((id) => options.has(id));
  return whole ? null : "missing or unknown options";
}

/** Sorts rankings into counted, proxy and rejected. One person counts once, with their latest whole ranking. */
export function collectBallots(ballots: readonly Ballot[], options: readonly string[]): Intake {
  const set = new Set(options);
  const intake: Intake = { counted: [], proxies: [], rejected: [] };
  const latest = new Map<string, Ballot>();
  for (const ballot of ballots) {
    if (ballot.source === "proxy") {
      intake.proxies.push(ballot);
      continue;
    }
    const wrong = problem(ballot, set);
    if (wrong) {
      intake.rejected.push({ ballot, problem: wrong });
      continue;
    }
    const before = latest.get(ballot.participant);
    const newer = !before || (ballot.at ?? 0) >= (before.at ?? 0);
    if (before)
      intake.rejected.push({
        ballot: newer ? before : ballot,
        problem: "replaced by a later ranking",
      });
    if (newer) latest.set(ballot.participant, ballot);
  }
  // In the order people first appear, so the same input always gives the same output.
  intake.counted = [...latest.values()];
  return intake;
}

/** Points for each option, as whole numbers so that ties are exact. */
function points(ballots: readonly Ballot[], options: readonly string[]): Map<string, number> {
  const total = new Map(options.map((id) => [id, 0]));
  for (const { order } of ballots)
    order.forEach((id, i) => total.set(id, (total.get(id) ?? 0) + order.length - 1 - i));
  return total;
}

/** Puts the options in one order. Give it counted ballots only. */
export function rankOptions(
  ballots: readonly Ballot[],
  options: readonly string[],
  method: MethodId = "legacy",
): Ranking {
  if (!ballots.length || !options.length) return { method, options: [], winners: [], ties: [] };
  const total = points(ballots, options);
  const most = ballots.length * (options.length - 1);
  const placed: { id: string; place: number }[] =
    method === "legacy"
      ? groupOrder(
          ballots.map((b) => ({ order: [...b.order] })),
          [...options],
        )
      : options
          .map((id) => ({
            id,
            place: 1 + options.filter((x) => total.get(x)! > total.get(id)!).length,
          }))
          .sort((a, b) => a.place - b.place);
  const sharing = (place: number) => placed.filter((x) => x.place === place).map((x) => x.id);
  const ranked: RankedOption[] = placed.map(({ id, place }) => ({
    id,
    place,
    tied: sharing(place).length > 1,
    borda: most ? total.get(id)! / most : 0,
    averageRank: options.length - total.get(id)! / ballots.length,
  }));
  return {
    method,
    options: ranked,
    winners: sharing(1),
    ties: [...new Set(placed.map((x) => x.place))].map(sharing).filter((ids) => ids.length > 1),
  };
}
