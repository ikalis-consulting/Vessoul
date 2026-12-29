import { describe, expect, it } from "vitest";
import { DEMO } from "@/atlas/demo-data";
import { IDS, SEAT, common, everyRanking, play, surprise, without } from "@/atlas/demo-play";
import { groupOrder } from "@/atlas/ranking.js";

const [A, B, C] = IDS as [string, string, string];
const quiet = { live: "" as const, note: "" };

describe("the playable example", () => {
  it("starts from a real tie that the empty chair breaks", () => {
    const first = without().filter((g) => g.place === 1);
    expect(first.map((g) => g.id).sort()).toEqual([A, B]);
  });
  it("covers all six rankings, and says truthfully which plans can lead", () => {
    const all = everyRanking();
    expect(new Set(all.map((x) => x.order.join())).size).toBe(6);
    expect([...new Set(all.map((x) => x.leader))].sort()).toEqual([A, B]);
  });
  it("uses the same ranking function as real decisions", () => {
    const r = play({ order: [A, C, B], ...quiet });
    expect(r.group).toEqual(groupOrder(r.rows, IDS));
  });
  it("has written answers for every plan that can lead, with someone who cannot live with it", () => {
    for (const x of everyRanking()) {
      const r = play({ order: x.order, ...quiet });
      expect(r.rows.filter((p) => p.id !== SEAT).every((p) => p.live)).toBe(true);
      expect(r.counts).toEqual({ total: 5, yes: 2, but: 1, no: 1, unanswered: 1 });
    }
  });
  it("gives a reason in words for every “no” and every concern written for the example", () => {
    for (const set of Object.values(DEMO.answers))
      for (const a of Object.values(set)) expect(a.v === "yes" || a.note.length > 0).toBe(true);
  });
});

describe("the visitor’s own answer", () => {
  it("counts only once it is given", () => {
    const order = [A, B, C];
    expect(play({ order, ...quiet }).counts.unanswered).toBe(1);
    expect(play({ order, live: "yes", note: "" }).counts).toEqual({
      total: 5,
      yes: 3,
      but: 1,
      no: 1,
      unanswered: 0,
    });
    expect(play({ order, live: "no", note: "" }).counts.no).toBe(2);
  });
  it("is never made up for someone who only watches", () => {
    const r = play({ order: [], live: "yes", note: "" });
    expect(r.mine).toBe(false);
    expect(r.counts.unanswered).toBe(1);
  });
  it("points out when the ranking alone would have hidden the answer", () => {
    expect(surprise({ order: [A, B, C], live: "no", note: "" })).toContain(
      "ranked this plan first",
    );
    expect(surprise({ order: [C, B, A], live: "no", note: "" })).toBe("");
    expect(surprise({ order: [A, B, C], live: "yes", note: "" })).toBe("");
  });
});

describe("the common-ground lists", () => {
  it("say only what is true for this play", () => {
    const quietC = common({ order: [C, A, B], ...quiet });
    expect(quietC.minority).toHaveLength(1);
    expect(quietC.missing).toHaveLength(2);
    const loud = common({ order: [A, B, C], live: "no", note: " Build homes with parking. " });
    expect(loud.minority).toHaveLength(0);
    expect(loud.missing).toHaveLength(1);
    expect(loud.objections.map((x) => x.text)).toContain("“Build homes with parking.”");
    expect(loud.unresolved[0]?.text).toMatch(/^2 people/);
  });
  it("never attach a name or role to a condition", () => {
    for (const x of common({ order: [B, A, C], live: "but", note: "x" }).objections)
      expect(x.roles).toEqual([]);
  });
});
