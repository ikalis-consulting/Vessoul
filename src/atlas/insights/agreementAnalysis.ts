// Where people's rankings sit close together and where they spread out.
import type { Ballot } from "./types";

export type Spread = {
  id: string;
  /** How many people gave it each place: index 0 is first. */
  places: number[];
  first: number;
  last: number;
  /** How many people put it first or second. */
  topTwo: number;
  best: number;
  worst: number;
  /** 0 when everyone gave it the same place, 1 when half put it first and half put it last. */
  dispersion: number;
};
export type Agreement = {
  options: Spread[];
  /** The average dispersion of all options. */
  dispersion: number;
};

export function measureSpread(ballots: readonly Ballot[], options: readonly string[]): Agreement {
  if (!ballots.length) return { options: [], dispersion: 0 };
  const n = options.length;
  const spreads = options.map((id): Spread => {
    const given = ballots.map((b) => b.order.indexOf(id) + 1);
    const places = options.map((_, i) => given.filter((p) => p === i + 1).length);
    const mean = given.reduce((t, p) => t + p, 0) / given.length;
    const deviation = Math.sqrt(given.reduce((t, p) => t + (p - mean) ** 2, 0) / given.length);
    return {
      id,
      places,
      first: places[0] ?? 0,
      last: places[n - 1] ?? 0,
      topTwo: (places[0] ?? 0) + (places[1] ?? 0),
      best: Math.min(...given),
      worst: Math.max(...given),
      dispersion: n > 1 ? deviation / ((n - 1) / 2) : 0,
    };
  });
  return {
    options: spreads,
    dispersion: spreads.reduce((t, s) => t + s.dispersion, 0) / (spreads.length || 1),
  };
}
