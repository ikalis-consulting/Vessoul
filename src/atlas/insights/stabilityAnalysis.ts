// Takes each ranking away in turn and checks whether the same options still lead.
import { rankOptions } from "./rankingEngine";
import type { Ballot, MethodId } from "./types";

export type Stability = {
  /** False when there are too few rankings to take one away. */
  checked: boolean;
  /** How many of the rankings change the leading set when they are taken away. */
  changes: number;
  runs: number;
  stable: boolean;
  /** Every option that leads in at least one run, in the order the options were given. */
  leaders: string[];
};

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

export function leaveOneOut(
  ballots: readonly Ballot[],
  options: readonly string[],
  method: MethodId = "legacy",
): Stability {
  const now = rankOptions(ballots, options, method).winners;
  if (ballots.length < 2)
    return { checked: false, changes: 0, runs: 0, stable: false, leaders: now };
  const runs = ballots.map(
    (_, i) =>
      rankOptions(
        ballots.filter((_, j) => j !== i),
        options,
        method,
      ).winners,
  );
  const changes = runs.filter((winners) => !same(winners, now)).length;
  const seen = new Set([...now, ...runs.flat()]);
  return {
    checked: true,
    changes,
    runs: runs.length,
    stable: changes === 0,
    leaders: options.filter((id) => seen.has(id)),
  };
}
