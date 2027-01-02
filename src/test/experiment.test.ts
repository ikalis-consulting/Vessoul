import { describe, expect, it } from "vitest";
import shell from "@/atlas/shell.html?raw";
import { PAGES, PAGE_GROUPS } from "@/components/SiteNavigation";
import { buildGraph, linksOf } from "@/experiment/graph";
import {
  bothImportant,
  changes,
  chosen,
  coverage,
  groupLines,
  heard,
  most,
  origins,
  tally,
  yourLines,
  yourNeeds,
  type Ballot,
} from "@/experiment/measure";
import { openConcerns, recordText, replyCounts } from "@/experiment/record";
import {
  begin,
  draftProblem,
  draftText,
  update,
  type Action,
  type State,
} from "@/experiment/state";
import { TERN_LANDING as S } from "@/experiment/story";

const IDS = S.plans.map((p) => p.id);
const name = (id: string) => S.plans.find((p) => p.id === id)?.name ?? "The Morph";
const QUEUE = S.thoughts.map((t) => t.id);
const start = () => begin(IDS, QUEUE);
const you = (order: string[]): Ballot => ({ id: "you", name: "You", order });
const run = (s: State, ...actions: Action[]) => actions.reduce(update, s);
const ORDERS = ["abc", "acb", "bac", "bca", "cab", "cba"].map((o) => [...o]);

describe("the made-up town", () => {
  it("is complete: full rankings, real needs, and every need shared", () => {
    for (const p of S.people) {
      expect([...p.order].sort()).toEqual(IDS);
      expect(p.worry.plan).toBe(p.order.at(-1));
    }
    for (const t of S.thoughts) expect(Object.keys(t.ratings)).toEqual(S.people.map((p) => p.id));
    for (const n of S.needs) {
      expect(S.people.filter((p) => p.needs.includes(n.id)).length).toBeGreaterThan(1);
      expect(S.plans.some((p) => p.parts.some((x) => x.needs.includes(n.id)))).toBe(true);
    }
  });
  it("gives every plan the same amount of detail (CON-01)", () => {
    expect(new Set(S.plans.map((p) => p.parts.length)).size).toBe(1);
    for (const key of ["does", "helps", "costs"] as const) {
      const long = S.plans.map((p) => p[key].length);
      expect(Math.max(...long) / Math.min(...long)).toBeLessThan(1.5);
    }
  });
});

describe("counting the group", () => {
  it.each(ORDERS)("counts five rankings when the visitor says %s, %s, %s", (...order) => {
    const rows = tally(IDS, [...S.people, you(order)]);
    const sum = (key: "first" | "last" | "topTwo") => rows.reduce((n, r) => n + r[key], 0);
    expect([sum("first"), sum("last"), sum("topTwo")]).toEqual([5, 5, 10]);
    const without = tally(IDS, S.people);
    for (const [i, r] of rows.entries()) {
      expect(r.first - without[i]!.first).toBe(r.id === order[0] ? 1 : 0);
      expect(r.last - without[i]!.last).toBe(r.id === order[2] ? 1 : 0);
    }
    expect(groupLines(rows, name).join(" ")).not.toMatch(/consensus|agree|winner|undefined/i);
  });
  it("shows ties as ties, and leaves out a ranking that isn't finished", () => {
    const rows = tally(IDS, [...S.people, you(["a", "b"])]);
    expect(rows.map((r) => r.first)).toEqual([1, 1, 2]);
    expect(most(rows, "topTwo")).toEqual(["a", "b"]);
    expect(most(tally(IDS, []), "first")).toEqual([]);
    expect(groupLines(tally(IDS, []), name)).toEqual([]);
  });
  it("says where the visitor and the others differ", () => {
    expect(yourLines(["c", "a", "b"], S.people, name)).toEqual([
      "Your first choice, Commercial development, is also first for the shop owner and the student.",
      "It is last for the health aide and the ferry captain: 2 of the 4 others.",
      "Your last choice, Public waterfront park, is the first choice of the ferry captain.",
    ]);
  });
  it("always finds someone who put the visitor's last choice first", () => {
    for (const o of ORDERS) expect(S.people.some((p) => p.order[0] === o[2])).toBe(true);
  });
});

describe("rating what people said", () => {
  const kinds = (r: Record<string, number | null>) => heard(S, r).map((h) => h.kind);
  it("finds what nearly everyone calls important, and what splits them", () => {
    expect(kinds({})).toEqual(["shared", "shared", "shared", "mixed", "split", "split", "split"]);
  });
  it("counts the visitor, and never turns a skip into a low score", () => {
    const at = (r: Record<string, number | null>) => heard(S, r)[0]!;
    expect([at({ t1: 1 }).important, at({ t1: 1 }).of]).toEqual([4, 5]);
    expect([at({ t1: null }).important, at({ t1: null }).of]).toEqual([4, 4]);
  });
  it("finds common ground with someone who ranks the other way", () => {
    const yours = { t1: 5, t2: 3, t6: 4, t7: null };
    expect(bothImportant(S, yours, "captain").map((t) => t.id)).toEqual(["t1", "t6"]);
    expect(yourNeeds(S, yours).map((n) => n.id)).toEqual(["home", "shore"]);
    expect(bothImportant(S, {}, "captain")).toEqual([]);
  });
});

describe("the Morph", () => {
  const own = { concern: "", priority: "", idea: "" };
  const from = origins(S, "");
  it("shows which needs have a part, and who named the ones that don't", () => {
    const open = coverage(S, chosen(from, ["a1", "c1"])).filter((c) => !c.parts.length);
    expect(open.map((c) => c.need.id)).toEqual(["shore"]);
    expect(open[0]!.people.map((p) => p.id)).toEqual(["aide", "captain"]);
    expect(coverage(S, chosen(from, ["a1", "b1", "c1"])).every((c) => c.parts.length)).toBe(true);
  });
  it("needs two parts from two places, a name and a description", () => {
    const d = (parts: string[], n = "D") => ({ name: n, text: null, parts });
    expect(draftProblem(S, own, d(["a1"]), "x")).toContain("at least two parts");
    expect(draftProblem(S, own, d(["a1", "a2"]), "x")).toContain("at least two places");
    expect(draftProblem(S, own, d(["a1", "b1"], " "), "x")).toContain("name");
    expect(draftProblem(S, own, d(["a1", "b1"]), " ")).toContain("Describe");
    expect(draftProblem(S, own, d(["a1", "b1"]), "x")).toBe("");
  });
  it("can use the visitor's own idea, but only if they wrote one", () => {
    const d = { name: "D", text: null, parts: ["a1", "own"] };
    expect(draftProblem(S, own, d, "x")).not.toBe("");
    const mine = { ...own, idea: " A bus stop " };
    expect(draftProblem(S, mine, d, "x")).toBe("");
    expect(draftText(S, mine, d)).toBe(
      "A waterfront with affordable apartments and one new idea (“A bus stop”).",
    );
  });
  it("has room for three parts, and its words follow the parts until someone edits them", () => {
    const s = run(start(), ...["a1", "b1", "c1", "c2"].map((id) => ({ do: "part" as const, id })));
    expect(s.draft.parts).toEqual(["a1", "b1", "c1"]);
    expect(draftText(S, own, s.draft)).toBe(
      "A waterfront with affordable apartments, a public trail along the water and locally run shops.",
    );
    const mine = run(s, { do: "draft", change: { text: "Mine." } }, { do: "part", id: "a1" });
    expect(draftText(S, own, mine.draft)).toBe("Mine.");
  });
});

describe("one visit", () => {
  const next: Action = { do: "next" };
  const atRank = run(
    start(),
    next,
    { do: "own", change: { concern: "Parking", idea: "A bus stop" } },
    next,
    ...QUEUE.map((id, i): Action => ({ do: "rate", id, n: i < 3 ? 5 : null })),
    next,
  );
  const first = run(
    atRank,
    { do: "place", id: "c", to: 0 },
    { do: "lock" },
    { do: "reply", id: "c", change: { answer: "support" } },
    { do: "reply", id: "b", change: { answer: "no" } },
    next,
  );
  const built = run(
    first,
    next,
    next,
    { do: "part", id: "a1" },
    { do: "part", id: "b1" },
    { do: "keep", text: "Homes and a trail." },
  );
  const second = run(
    built,
    { do: "out", id: "c", order: ["a", "m1", "b"] },
    { do: "place", id: "m1", to: 0 },
    { do: "lock" },
  );

  it("can't pass a step that isn't finished", () => {
    const s = run(start(), next, next, next, { do: "go", step: 5 });
    expect([s.step, s.reached]).toEqual([3, 3]);
    expect(run(atRank, next).step).toBe(4);
    expect(run(built, { do: "lock" }, next).step).toBe(8);
  });
  it("closes each answer before the next thing could sway it", () => {
    const late = run(
      first,
      { do: "own", change: { concern: "Changed" } },
      { do: "rate", id: "t1", n: 1 },
      { do: "reply", id: "c", change: { answer: "no" } },
    );
    expect(late).toEqual(first);
  });
  it("keeps the first ranking exactly as it was", () => {
    const back = run(
      second,
      { do: "go", step: 4 },
      { do: "place", id: "a", to: 0 },
      { do: "lock" },
    );
    expect(back.rounds).toBe(second.rounds);
    expect(second.rounds.map((r) => r.order)).toEqual([
      ["c", "a", "b"],
      ["m1", "a", "b"],
    ]);
  });
  it("never turns a ranking or a missing answer into acceptance (DR-01)", () => {
    expect(replyCounts(second.rounds[0]!)).toEqual({
      of: 3,
      accept: 1,
      against: 1,
      info: 0,
      none: 1,
    });
    expect(replyCounts(second.rounds[1]!)).toEqual({
      of: 3,
      accept: 0,
      against: 0,
      info: 0,
      none: 3,
    });
    expect(recordText(S, second)).toContain("- Option D: No answer");
  });
  it("doesn't count a question as acceptance or refusal", () => {
    const s = run(second, { do: "reply", id: "m1", change: { answer: "info" } });
    expect(replyCounts(s.rounds[1]!)).toEqual({ of: 3, accept: 0, against: 0, info: 1, none: 2 });
  });
  it("keeps every concern open, even one the Morph has a part for", () => {
    const open = openConcerns(S, second);
    expect(open.map((c) => c.who)).toEqual([...S.people.map((p) => p.name), "you"]);
    expect(open[0]!.parts.map((p) => p.id)).toEqual(["a1"]);
  });
  it("starts a new version and a new round after an edit, with no old answers (DR-04)", () => {
    const s = run(
      second,
      { do: "reply", id: "m1", change: { answer: "change" } },
      { do: "reply", id: "m1", change: { note: "No shops" } },
      { do: "go", step: 7 },
      { do: "part", id: "c1" },
      { do: "keep", text: "Homes, a trail and shops." },
    );
    expect([s.step, s.reached, s.versions.length]).toEqual([8, 8, 2]);
    expect(s.rounds[1]!.replies["m1"]).toEqual({ answer: "change", note: "No shops" });
    const third = run(s, { do: "out", id: "b", order: ["m2", "a", "c"] }, { do: "lock" });
    expect(third.rounds).toHaveLength(3);
    expect(third.rounds[2]!.replies).toEqual({});
  });
  it("keeps the same version when nothing was edited", () => {
    const s = run(second, { do: "go", step: 7 }, { do: "keep", text: "Homes and a trail. " });
    expect([s.step, s.reached, s.versions.length]).toEqual([8, 9, 1]);
  });
  it("keeps a change of mind apart from a change in the choices", () => {
    expect(changes(["c", "a", "b"], ["m1", "b", "a"], name)).toEqual({
      options: [
        "Commercial development left the ranking, so your old first choice could not stay first.",
        "The Morph joined it. You placed it 1 of 3.",
      ],
      order: [
        "You now prefer Public waterfront park to Affordable housing. Before, it was the other way around.",
      ],
    });
  });
  it("draws a map whose links all lead somewhere, before and after the Morph", () => {
    for (const s of [first, second]) {
      const g = buildGraph(S, s);
      const ids = g.nodes.map((n) => n.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(g.edges.map((e) => e.id)).size).toBe(g.edges.length);
      for (const e of g.edges) expect(ids).toEqual(expect.arrayContaining([e.from, e.to]));
      for (const id of ids) expect(linksOf(g, id).length).toBeGreaterThan(0);
    }
    const g = buildGraph(S, second);
    expect(g.nodes.find((n) => n.id === "c")!.kind).toBe("earlier");
    expect(linksOf(g, "m1").map(([says, n]) => [says, n.map((x) => x.id)])).toEqual([
      ["Needs with a part", ["home", "shore"]],
      ["Parts from", ["a", "b"]],
    ]);
  });
});

it("has the same menu as the atlas", () => {
  const nav = /<nav aria-label="Pages">(.*?)<\/nav>/s.exec(shell)?.[1] ?? "";
  const links = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]);
  expect(links).toEqual(PAGES.map((p) => [...p]));
});


it("nests the decision room under Rank and the experiment under Studio", () => {
  expect(PAGE_GROUPS[0]?.links.map(({ page }) => page[0])).toEqual(["/rank", "/decision-room"]);
  expect(PAGE_GROUPS[1]?.links.map(({ page }) => page[0])).toEqual([
    "/studio",
    "/experiment/common-ground",
  ]);
});
