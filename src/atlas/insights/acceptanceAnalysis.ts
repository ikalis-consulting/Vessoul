// Counts what people said about living with the result. It never looks at a ranking, so a preference can't pass for a yes (DR-01).
import { acceptCounts } from "../accept";
import type { Ballot } from "./types";

export type Acceptance = {
  total: number;
  yes: number;
  concern: number;
  no: number;
  unanswered: number;
  /** People who answered for an earlier result. They are in `unanswered` until they answer again (DR-04). */
  outdated: number;
};

/** Give it counted ballots only: an answer filled in for someone is not an answer. */
export function countAcceptance(ballots: readonly Ballot[], version?: string): Acceptance {
  const rows = ballots.map(({ acceptance: a }) => ({
    live: a ? { v: a.answer, for: a.version } : null,
  }));
  // With no version to match, nobody has answered. The empty text can never be an answer's version.
  const c = acceptCounts(rows, version || "\u0000");
  return {
    total: c.total,
    yes: c.yes,
    concern: c.but,
    no: c.no,
    unanswered: c.unanswered,
    outdated: ballots.filter((b) => b.acceptance && b.acceptance.version !== version).length,
  };
}
