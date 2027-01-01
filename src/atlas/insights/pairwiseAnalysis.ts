// Compares the options two at a time: how many people put one above the other.
import type { Ballot } from "./types";

export type Pair = {
  a: string;
  b: string;
  /** How many people put `a` above `b`, and the other way round. */
  aOver: number;
  bOver: number;
  /** The option more than half the people put higher, or null when it is even. */
  winner: string | null;
};
export type Pairwise = {
  pairs: Pair[];
  /** The option that wins every comparison, when there is one. */
  winsAll: string | null;
  /** Sets of options that beat each other in a circle, so no order of them can satisfy every majority. */
  cycles: string[][];
};

export function comparePairs(ballots: readonly Ballot[], options: readonly string[]): Pairwise {
  const pairs: Pair[] = [];
  options.forEach((a, i) => {
    for (const b of options.slice(i + 1)) {
      const aOver = ballots.filter((x) => x.order.indexOf(a) < x.order.indexOf(b)).length;
      const bOver = ballots.length - aOver;
      pairs.push({ a, b, aOver, bOver, winner: aOver > bOver ? a : bOver > aOver ? b : null });
    }
  });
  const beats = new Map(
    options.map((id) => [
      id,
      pairs
        .filter((p) => p.winner === id)
        .map((p) => (p.a === id ? p.b : p.a))
        .sort((x, y) => options.indexOf(x) - options.indexOf(y)),
    ]),
  );
  const winsAll =
    ballots.length && options.length > 1
      ? (options.find((id) => beats.get(id)!.length === options.length - 1) ?? null)
      : null;
  return { pairs, winsAll, cycles: circles(options, beats) };
}

/** The comparisons an option loses, with the counts. */
export const lossesOf = (id: string, { pairs }: Pairwise) =>
  pairs
    .filter((p) => (p.a === id || p.b === id) && p.winner !== null && p.winner !== id)
    .map((p) => ({
      to: p.winner!,
      against: Math.max(p.aOver, p.bOver),
      for: Math.min(p.aOver, p.bOver),
    }));

/** Two options are in the same circle when each can reach the other by following wins. */
function circles(options: readonly string[], beats: Map<string, string[]>): string[][] {
  const reach = new Map(
    options.map((id) => {
      const seen = new Set<string>();
      const queue = [...beats.get(id)!];
      for (let next = queue.pop(); next !== undefined; next = queue.pop())
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(...beats.get(next)!);
        }
      return [id, seen];
    }),
  );
  const done = new Set<string>();
  const found: string[][] = [];
  for (const id of options) {
    if (done.has(id) || !reach.get(id)!.has(id)) continue;
    const circle = options.filter((x) => reach.get(id)!.has(x) && reach.get(x)!.has(id));
    circle.forEach((x) => done.add(x));
    found.push(circle);
  }
  return found;
}
