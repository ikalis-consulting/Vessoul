import { describe, expect, it } from "vitest";
import {
  BUDGET,
  groupOrder,
  isYes,
  PEOPLE,
  PIECE_IDS,
  PLANS,
  reply,
  samePlan,
  SPACE,
  tally,
  totals,
} from "@/living-atlas/data";

const theirs = PEOPLE.map((p) => p.order);
const ids = PLANS.map((p) => p.id);

describe("the Living Atlas", () => {
  it("has three level plans until the visitor ranks, so their first choice leads", () => {
    expect(groupOrder(theirs).map((x) => x.avg)).toEqual([2, 2, 2]);
    for (const a of ids)
      for (const b of ids)
        for (const c of ids)
          if (new Set([a, b, c]).size === 3)
            expect(groupOrder([...theirs, [a, b, c]])[0]!.id).toBe(a);
  });

  it("starts each plan with two of the four made-up people", () => {
    for (const p of PLANS)
      expect(
        PEOPLE.filter((x) => isYes(reply(x.id, p.pieces).a)),
        p.id,
      ).toHaveLength(2);
  });

  it("leaves more than one plan that fits and that all four can accept", () => {
    const fits = Array.from({ length: 1 << PIECE_IDS.length }, (_, m) =>
      PIECE_IDS.filter((_, i) => m & (1 << i)),
    ).filter((set) => {
      const t = totals(set);
      return set.length > 1 && t.plots <= SPACE && t.cost <= BUDGET && !samePlan(set);
    });
    const yes = fits.filter((set) => PEOPLE.every((p) => isYes(reply(p.id, set).a)));
    expect(yes.length).toBeGreaterThan(1);
    expect(yes.length).toBeLessThan(fits.length / 10);
  });

  it("counts a missing answer as waiting, never as a yes (DR-01)", () => {
    const set = PLANS[0]!.pieces;
    const blank = tally(set);
    expect([blank.yes, blank.waiting]).toEqual([2, 1]);
    expect(tally(set, "accept")).toMatchObject({ yes: 3, waiting: 0 });
    expect(tally(set, "cannot")).toMatchObject({ yes: 2, no: 3, waiting: 0 });
  });
});
