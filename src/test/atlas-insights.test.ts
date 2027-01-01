import { describe, expect, it } from "vitest";
import { analyzeDecision, METHODS, THRESHOLDS, type Ballot } from "@/atlas/insights";
import { groupOrder } from "@/atlas/ranking.js";

const ABC = ["a", "b", "c"];
const ballot = (order: string, i: number, extra: Partial<Ballot> = {}): Ballot => ({
  participant: `p${i}`,
  order: order.split(""),
  ...extra,
});
const run = (orders: string[], more: Partial<Parameters<typeof analyzeDecision>[0]> = {}) =>
  analyzeDecision({ options: ABC, ballots: orders.map((o, i) => ballot(o, i)), ...more });
const kinds = (x: ReturnType<typeof run>) => x.insights.map((i) => i.kind);

describe("ranking", () => {
  it("a unanimous group has one leader, no spread and full points", () => {
    const r = run(["abc", "abc", "abc"]);
    expect(r.ranking.winners).toEqual(["a"]);
    expect(r.ranking.options.map((o) => o.borda)).toEqual([1, 0.5, 0]);
    expect(r.ranking.options.map((o) => o.averageRank)).toEqual([1, 2, 3]);
    expect(r.agreement.dispersion).toBe(0);
    expect(r.stability).toMatchObject({ stable: true, changes: 0, runs: 3 });
    expect(r.pairwise.winsAll).toBe("a");
  });

  it("shows ties instead of hiding them", () => {
    const r = run(["abc", "bac"]);
    expect(r.ranking.winners).toEqual(["a", "b"]);
    expect(r.ranking.ties).toEqual([["a", "b"]]);
    expect(r.ranking.options.map((o) => [o.place, o.tied])).toEqual([
      [1, true],
      [1, true],
      [3, false],
    ]);
  });

  it("the two methods give the same places, except that only the current one breaks a tie", () => {
    // a and b are level on points, and a has more first choices.
    const orders = ["abc", "abc", "bca"];
    const legacy = run(orders),
      borda = run(orders, { method: "borda" });
    expect(legacy.ranking.winners).toEqual(["a"]);
    expect(borda.ranking.winners).toEqual(["a", "b"]);
    for (const o of legacy.ranking.options)
      expect(borda.ranking.options.find((x) => x.id === o.id)).toMatchObject({
        averageRank: o.averageRank,
        borda: o.borda,
      });
  });

  it("the current method is exactly groupOrder, for every group of three", () => {
    const all = ["abc", "acb", "bac", "bca", "cab", "cba"];
    for (const x of all)
      for (const y of all)
        for (const z of all) {
          const rows = [x, y, z].map((o) => ({ order: o.split("") }));
          expect(run([x, y, z]).ranking.options.map((o) => [o.id, o.place])).toEqual(
            groupOrder(rows, ABC).map((g) => [g.id, g.place]),
          );
        }
    expect(Object.keys(METHODS)).toEqual(["legacy", "borda"]);
  });

  it("gives an empty answer for nobody, without failing", () => {
    const r = run([]);
    expect(r.ranking.options).toEqual([]);
    expect(r.insights).toEqual([]);
    expect(r.stability.checked).toBe(false);
  });
});

describe("what counts", () => {
  it("leaves out invalid rankings and says why", () => {
    const r = analyzeDecision({
      options: ABC,
      ballots: [
        ballot("abc", 1),
        ballot("ab", 2),
        ballot("aab", 3),
        ballot("abd", 4),
        ballot("abcd", 5),
      ],
    });
    expect(r.ballots).toBe(1);
    expect(r.intake.rejected.map((x) => x.problem)).toEqual([
      "missing or unknown options",
      "same option twice",
      "missing or unknown options",
      "missing or unknown options",
    ]);
  });

  it("counts one person once, with their latest ranking, whatever order it arrives in", () => {
    const early = ballot("abc", 1, { at: 1 }),
      late = ballot("cba", 1, { at: 2 });
    for (const ballots of [
      [early, late],
      [late, early],
    ]) {
      const r = analyzeDecision({ options: ABC, ballots });
      expect(r.ballots).toBe(1);
      expect(r.ranking.winners).toEqual(["c"]);
      expect(r.intake.rejected).toEqual([
        { ballot: early, problem: "replaced by a later ranking" },
      ]);
    }
  });

  it("an unfinished change does not wipe out the last whole ranking", () => {
    const r = analyzeDecision({
      options: ABC,
      ballots: [ballot("abc", 1, { at: 1 }), ballot("b", 1, { at: 2 })],
    });
    expect(r.ranking.winners).toEqual(["a"]);
  });

  it("keeps proxy rankings and proxy answers out of every count", () => {
    const proxy = ballot("cba", 9, {
      source: "proxy",
      acceptance: { answer: "yes", version: "v1" },
    });
    const real = ["abc", "abc", "abc"].map((o, i) => ballot(o, i));
    const r = analyzeDecision({
      options: ABC,
      ballots: [...real, proxy],
      version: "v1",
      expected: ["p9"],
    });
    expect(r.ballots).toBe(3);
    expect(r.intake.proxies).toEqual([proxy]);
    expect(r.acceptance).toMatchObject({ total: 3, yes: 0, unanswered: 3 });
    expect(r.participation.missing).toEqual(["p9"]);
  });

  it("starts again when the options change", () => {
    const old = [ballot("abc", 1), ballot("bac", 2)];
    const r = analyzeDecision({
      options: [...ABC, "d"],
      ballots: [...old, ballot("dabc", 3)],
    });
    expect(r.ballots).toBe(1);
    expect(r.ranking.winners).toEqual(["d"]);
  });
});

describe("comparisons and spread", () => {
  it("finds a circle, and no option that beats all the others", () => {
    const r = run(["abc", "bca", "cab"]);
    expect(r.pairwise.cycles).toEqual([["a", "b", "c"]]);
    expect(r.pairwise.winsAll).toBeNull();
    expect(r.ranking.ties).toEqual([["a", "b", "c"]]);
    expect(run(["abc", "abc", "bca"]).pairwise.cycles).toEqual([]);
  });

  it("an even split between two options has no winner", () => {
    expect(run(["abc", "bac"]).pairwise.pairs[0]).toEqual({
      a: "a",
      b: "b",
      aOver: 1,
      bOver: 1,
      winner: null,
    });
  });

  it("counts first, last and top-two places, and how far apart they are", () => {
    const a = run(["abc", "abc", "cba", "cba"]).agreement.options;
    expect(a[0]).toMatchObject({ first: 2, last: 2, topTwo: 2, dispersion: 1, best: 1, worst: 3 });
    expect(a[1]).toMatchObject({ first: 0, last: 0, topTwo: 4, dispersion: 0 });
  });
});

describe("acceptance", () => {
  const says = (answer: "yes" | "but" | "no", version = "v2") => ({
    acceptance: { answer, version },
  });
  it("counts only explicit answers for this exact result (DR-01, DR-04)", () => {
    const r = analyzeDecision({
      options: ABC,
      version: "v2",
      ballots: [
        ballot("abc", 1, says("yes")),
        ballot("abc", 2, says("but")),
        ballot("abc", 3, says("no")),
        ballot("abc", 4, says("yes", "v1")),
        ballot("abc", 5),
      ],
    });
    expect(r.acceptance).toEqual({
      total: 5,
      yes: 1,
      concern: 1,
      no: 1,
      unanswered: 2,
      outdated: 1,
    });
    expect(kinds(r)).toContain("unresolved-objection");
  });
  it("a unanimous first choice is still zero yes answers", () => {
    expect(kinds(run(["abc", "abc", "abc"]))).toEqual([]);
    const r = run(["abc", "abc", "abc"], { version: "v1" });
    expect(r.acceptance.yes).toBe(0);
    expect(kinds(r)).toEqual(["acceptance-gap"]);
  });
});

describe("insights", () => {
  it("hidden compromise and divided preferences", () => {
    const r = run(["abc", "abc", "cba", "cba"]);
    expect(r.insights.find((i) => i.kind === "hidden-compromise")!.options).toEqual(["b"]);
    expect(
      r.insights.filter((i) => i.kind === "divided-preferences").map((i) => i.options[0]),
    ).toEqual(["a", "c"]);
  });

  it("unstable result: one ranking decides who leads", () => {
    expect(kinds(run(["abc", "abc", "bac", "bac", "bca"]))).toContain("unstable-result");
    expect(kinds(run(["abc", "abc", "abc", "abc"]))).not.toContain("unstable-result");
  });

  it("ranking conflict: the leader loses a comparison", () => {
    // b has the best average place, but three of five put a above b.
    const r = run(["abc", "abc", "abc", "bca", "bca"]);
    expect(r.ranking.winners).toEqual(["b"]);
    const x = r.insights.find((i) => i.kind === "ranking-conflict")!;
    expect(x.options).toEqual(["b", "a"]);
    expect(x.numbers[0]!.value).toBe("3 of 5 (60%)");
  });

  it("missing perspectives: names the seats nobody spoke for", () => {
    const r = analyzeDecision({
      options: ABC,
      expected: ["Renter", "Owner"],
      ballots: ["abc", "abc", "abc"].map((o, i) => ballot(o, i, { perspective: "Renter" })),
    });
    const x = r.insights.find((i) => i.kind === "missing-perspectives")!;
    expect(x.explanation).toContain("Owner");
    expect(x.numbers[0]!.value).toBe("1 of 2 (50%)");
  });

  it("says nothing about fewer than three people, and every cut-off can be changed", () => {
    expect(run(["abc", "cba"]).insights).toEqual([]);
    const two = ["abc", "cba"].map((o, i) => ballot(o, i));
    const loose = analyzeDecision({ options: ABC, ballots: two }, undefined, {
      minBallots: 2,
      compromiseTopTwo: 1,
    });
    expect(loose.insights.length).toBeGreaterThan(0);
    const calm = analyzeDecision({ options: ABC, ballots: two }, undefined, {
      minBallots: 2,
      compromiseTopTwo: 2,
      dividedFirst: 2,
      gapAccept: 0,
      unstableChanges: 9,
      conflictLosses: 9,
    });
    expect(calm.insights).toEqual([]);
    expect(THRESHOLDS.minBallots).toBe(3);
  });

  it("every insight is complete, and the same rankings always give the same answer", () => {
    const orders = ["abc", "abc", "cba", "cba", "bca"];
    const again = () =>
      analyzeDecision(
        {
          options: ABC,
          expected: ["x"],
          version: "v",
          ballots: orders.map((o, i) =>
            ballot(o, i, { acceptance: { answer: "no", version: "v" } }),
          ),
        },
        (id) => id.toUpperCase(),
      );
    expect(again()).toEqual(again());
    for (const i of again().insights) {
      for (const words of [i.title, i.explanation, i.method, i.limits, i.ask])
        expect(words.length).toBeGreaterThan(5);
      expect(i.numbers.length).toBeGreaterThan(0);
      // A group order is never called an agreement (WORD-01).
      expect(`${i.title} ${i.explanation}`).not.toMatch(/consensus|agreement|the decision/i);
    }
  });
});
