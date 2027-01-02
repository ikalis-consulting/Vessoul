import { describe, expect, it } from "vitest";
import { loadChapter } from "@/experiment/chapters";
import { given, heard, splitLines } from "@/experiment/measure";
import { amount, fileName, recordText } from "@/experiment/record";
import { PARTS } from "@/experiment/Scene";
import { chapterKick, chapterOf, CHAPTERS, chaptersIn } from "@/experiment/shelf";
import { begin, update, type Action } from "@/experiment/state";

const ORDERS = ["abc", "acb", "bac", "bca", "cab", "cba"].map((o) => [...o]);
const all = await Promise.all(
  CHAPTERS.map(async (c) => [c.id, (await loadChapter(c.id))!] as const),
);

describe.each(all)("chapter %s", (id, s) => {
  const c = s.chapter!;
  it("stands on the shelf under the same title", () => {
    expect(s.title).toBe(chapterOf(id)!.title);
    expect(chapterKick(id)).toMatch(/ · Chapter \d\d · /);
  });
  it("is complete: full rankings, real needs, and a drawing for every part", () => {
    const plans = s.plans.map((p) => p.id);
    const needs = s.needs.map((n) => n.id);
    expect([plans, needs.length, s.people.length]).toEqual([["a", "b", "c"], 4, 4]);
    for (const p of s.people) {
      expect([...p.order].sort()).toEqual(plans);
      expect(p.worry.plan).toBe(p.order.at(-1));
      expect(p.needs).toContain(p.worry.need);
      for (const n of p.needs) expect(needs).toContain(n);
    }
    for (const n of s.needs) {
      expect(s.people.filter((p) => p.needs.includes(n.id)).length).toBeGreaterThan(1);
      expect(s.plans.some((p) => p.parts.some((x) => x.needs.includes(n.id)))).toBe(true);
    }
    for (const x of s.plans.flatMap((p) => p.parts)) {
      expect(Object.keys(PARTS)).toContain(x.art);
      expect(x.needs.length).toBeGreaterThan(0);
      for (const n of x.needs) expect(needs).toContain(n);
    }
    for (const x of s.before) expect(Object.keys(PARTS)).toContain(x);
    for (const t of s.thoughts) {
      expect(Object.keys(t.ratings)).toEqual(s.people.map((p) => p.id));
      if (t.need) expect(needs).toContain(t.need);
    }
  });
  it("gives every plan the same amount of detail (CON-01)", () => {
    expect(s.plans.map((p) => p.parts.length)).toEqual([3, 3, 3]);
    for (const key of ["does", "helps", "costs"] as const) {
      const long = s.plans.map((p) => p[key].length);
      expect(Math.max(...long) / Math.min(...long), key).toBeLessThan(1.5);
    }
  });
  it("always has someone who wants what the visitor wants least, and something shared and split", () => {
    for (const o of ORDERS) expect(s.people.some((p) => p.order[0] === o[2])).toBe(true);
    const kinds = heard(s, {}).map((h) => h.kind);
    expect(kinds).toEqual(expect.arrayContaining(["shared", "split"]));
  });
  it("has three documented facts, each with a source, and no made-up name among them (CON-02, CON-04)", () => {
    const facts = [c.real.stands, ...c.real.facts];
    expect(facts.length).toBeGreaterThan(2);
    for (const f of facts) {
      expect(f.from.url).toMatch(/^https:\/\//);
      expect(f.from.title).toBeTruthy();
      expect(f.says).not.toContain(s.town);
    }
    expect(c.real.checked).toMatch(/^[A-Z][a-z]+ \d{1,2}, 20\d\d$/);
    expect(c.real.place).not.toMatch(/\.$/);
  });
  it("leads to a chapter in another book", () => {
    const there = chapterOf(c.next.id);
    expect(there).toBeDefined();
    expect(there!.book).not.toBe(chapterOf(id)!.book);
  });
  it("asks for more than there is, when there is something to share out", () => {
    if (!c.split) return;
    const wanted = c.split.asks.reduce((n, a) => n + a.pieces, 0);
    expect(wanted).toBeGreaterThan(c.split.pieces);
    for (const a of c.split.asks) expect(s.people.map((p) => p.name)).toContain(a.who);
  });
});

describe("the books (the owner asked for three chapters in each)", () => {
  it.each(["ME", "PA", "MA", "DC", "NJ"])("%s has one of each kind", (book) => {
    expect(new Set(chaptersIn(book).map((c) => c.kind))).toEqual(new Set([0, 1, 2]));
  });
  it("counts every kind of car at every hour", async () => {
    const { look } = (await loadChapter("biddeford-parking"))!.chapter!;
    if (look?.kind !== "day") throw new Error("no day");
    for (const h of look.hours) expect(h.cars).toHaveLength(look.who.length);
  });
});

describe("the shelf", () => {
  it("numbers the chapters in each book from one, and never repeats an address", () => {
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(CHAPTERS.length);
    expect(chapterKick(chaptersIn("ME")[0]!.id)).toContain("Chapter 01");
    expect(chapterKick("common-ground")).toBeNull();
  });
  it("finds nothing at an unknown address", async () => {
    expect(await loadChapter("nowhere")).toBeUndefined();
  });
});

describe("sharing things out", () => {
  const s = all.find(([id]) => id === "boston-budget")![1];
  const split = s.chapter!.split!;
  const name = (id: string) => s.plans.find((p) => p.id === id)!.name;
  const put = (...ids: (string | null)[]) => [...ids, ...Array(10 - ids.length).fill(null)];
  it("counts pieces and says the amounts in words", () => {
    expect(given(put("a", "b", "a"), "a")).toBe(2);
    expect(amount(split, 3)).toBe("$300,000");
    expect(amount({ ...split, kind: "land", size: 1 }, 1)).toBe("1 acre");
  });
  it("compares it with the ranking, without calling either one wrong", () => {
    expect(splitLines(["a", "b", "c"], put(), name)).toEqual([]);
    expect(splitLines(["a", "b", "c"], put("b", "b", "a"), name)).toEqual([
      "You ranked Youth opportunities first, and Housing stability got the most.",
      "Neighborhood improvements got nothing.",
    ]);
    expect(splitLines(["a", "b", "c"], put("a", "b", "c"), name)[0]).toMatch(/got the same/);
  });
  it("is kept in the record, with the chair and the sources, and cleared by starting over", () => {
    const next: Action = { do: "next" };
    const steps: Action[] = [
      next,
      { do: "chair", on: true },
      next,
      ...s.thoughts.map((t): Action => ({ do: "rate", id: t.id, n: 4 })),
      next,
      { do: "lock" },
      next,
      { do: "piece", at: 0, id: "b" },
      next,
      next,
      { do: "part", id: "a1" },
      { do: "part", id: "b1" },
      { do: "keep", text: "Both." },
      { do: "out", id: "c", order: ["m1", "a", "b"] },
      { do: "lock" },
    ];
    const fresh = begin(
      ["a", "b", "c"],
      s.thoughts.map((t) => t.id),
      10,
    );
    const end = steps.reduce(update, fresh);
    const text = recordText(s, end);
    expect(text).toContain("YOU HAVE $1 MILLION");
    expect(text).toContain("I answered from the empty chair: A teenager");
    expect(text).toContain("Housing stability, $100,000");
    expect(text).toContain(s.chapter!.real.stands.from.url);
    expect(text).toContain("made-up people were not asked");
    expect(update(end, { do: "chair", on: false }).chair).toBe(true);
    expect(fileName(s)).toBe("you-have-1-million.txt");
    expect(fresh.pieces).toEqual(Array(10).fill(null));
  });
});
