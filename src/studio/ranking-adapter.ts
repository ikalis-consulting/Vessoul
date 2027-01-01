// The one door to VESSOUL's own group ranking method, which Joe owns (DR-09).
// Nothing in the Studio works out a group order. Until the approved method is connected here, every page says so.

export type GroupOrderInput = {
  options: readonly string[];
  ballots: readonly { participant: string; order: readonly string[] }[];
};
export type GroupOrder =
  | { status: "unavailable"; reason: string }
  /** `places` runs from first to last. Options in the same inner list are tied. */
  | { status: "ready"; method: string; version: string; places: string[][] };

export interface RankingAdapter {
  groupOrder(input: GroupOrderInput): Promise<GroupOrder>;
}

export const UNAVAILABLE =
  "The approved VESSOUL ranking method isn’t connected to Decision Studio yet. The counts on this page describe the answers. They are not a group order, and no other method is used in its place.";

export const notConnected: RankingAdapter = {
  groupOrder: async () => ({ status: "unavailable", reason: UNAVAILABLE }),
};

/** Replace this one value to connect the approved method. */
export const rankingAdapter: RankingAdapter = notConnected;
