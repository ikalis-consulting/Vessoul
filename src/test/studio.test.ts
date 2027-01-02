import { describe, expect, it, vi } from "vitest";
import {
  acceptance,
  acceptanceIn,
  byDay,
  canShow,
  inFocus,
  participation,
  percent,
  preferences,
  priorities,
  share,
  shownBefore,
  unanswered,
  whatWouldChange,
} from "@/studio/analytics";
import { revisionProblems, safeLink, stepProblems } from "@/studio/checks";
import { connections } from "@/studio/connections";
import { rankingAdapter } from "@/studio/ranking-adapter";
import { csv, findings, limitations, nextSteps, summary } from "@/studio/report";
import { EXAMPLES, exampleAnswers } from "@/studio/samples";
import {
  browserSource,
  closeRound,
  copyOf,
  decide,
  nextRound,
  openRound,
  UNREADABLE,
} from "@/studio/source";
import { STARTERS, startFrom } from "@/studio/starters";
import { blankDecision, type Decision } from "@/studio/types";

const NOW = "2027-01-01T12:00:00.000Z";
const town = EXAMPLES.find((d) => d.id === "example-waterfront")!;
const said = exampleAnswers(town.id)!;
const school = EXAMPLES.find((d) => d.id === "example-school")!;
const pantry = EXAMPLES.find((d) => d.id === "example-pantry")!;

const filled = (): Decision => ({
  ...blankDecision("d-1", NOW),
  title: "Front desk hours",
  organization: "Library",
  owner: "Director",
  question: "When should the desk open?",
  authority: "The director decides.",
  expected: 5,
  alternatives: blankDecision("d-1", NOW).alternatives.map((a) => ({
    ...a,
    name: `Plan ${a.letter}`,
    does: "Something",
    helps: "Someone",
    costs: "Something else",
  })),
});
const memory = () => {
  const kept = new Map<string, string>();
  return {
    kept,
    storage: {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, v),
    } as unknown as Storage,
  };
};

describe("the waterfront example", () => {
  it("counts every place from the rankings", () => {
    const rows = preferences(town, said, "r1").map((t) => t.places.map((p) => p.length));
    expect(rows).toEqual([
      [112, 72, 64],
      [78, 142, 28],
      [58, 34, 156],
    ]);
    expect(preferences(town, said, "r2").map((t) => t.places.flat().length)).toEqual([
      236, 236, 236,
    ]);
  });
  it("counts acceptance, and keeps people who said nothing out of the yes count (DR-01)", () => {
    const e = acceptance(said, "r2", "e");
    expect(e).toMatchObject({ accepted: 179, none: 18, of: 248 });
    expect(e.counts).toEqual({ support: 96, live: 83, change: 24, no: 18, info: 9 });
    expect(acceptanceIn(town, said, "r1").map((r) => r.accepted)).toEqual([150, 158, 91]);
    for (const r of acceptanceIn(town, said, "r1"))
      expect(Object.values(r.counts).reduce((t, n) => t + n, r.none)).toBe(248);
  });
  it("gives each person one ranking and one answer per round and option", () => {
    const keys = said.rankings.map((r) => `${r.participant} ${r.round}`);
    expect(new Set(keys).size).toBe(keys.length);
    const live = said.acceptance.map((r) => `${r.participant} ${r.round} ${r.option}`);
    expect(new Set(live).size).toBe(live.length);
    const back = new Set(said.rankings.filter((r) => r.round === "r2").map((r) => r.participant));
    expect(
      said.acceptance.filter((r) => r.round === "r2").every((r) => back.has(r.participant)),
    ).toBe(true);
  });
  it("adds up acceptance by first choice to the whole", () => {
    const { focus } = findings(town, said);
    expect(focus!.byFirst.map((g) => [g.result.accepted, g.result.of])).toEqual([
      [86, 112],
      [61, 78],
      [32, 58],
    ]);
  });
  it("lists what would change a no, including people who gave no reason", () => {
    const needs = whatWouldChange(said, "r2", "e");
    expect(needs.map((n) => [n.concern?.id ?? null, n.people])).toEqual([
      ["k-rent", 16],
      ["k-traffic", 13],
      ["k-upkeep", 9],
      ["k-size", 5],
      [null, 8],
    ]);
    expect(needs.reduce((t, n) => t + n.cannot, 0)).toBe(18);
    expect(unanswered(town, said)).toEqual([]);
  });
  it("sorts statements into shared, different, mixed and too few", () => {
    expect(priorities(town, said).map((p) => [p.statement.id, p.kind])).toEqual([
      ["s-shore", "shared"],
      ["s-work", "shared"],
      ["s-nature", "shared"],
      ["s-home", "different"],
      ["s-tall", "different"],
      ["s-shops", "different"],
      ["s-park", "mixed"],
      ["s-rink", "few"],
    ]);
  });
  it("accounts for everyone in the daily counts", () => {
    expect(byDay(said, "r1").reduce((t, d) => t + d.finished, 0)).toBe(248);
    expect(participation(town, said)).toMatchObject({ expected: 260, took: 248, missing: 12 });
  });
  it("never changes between visits", () => expect(exampleAnswers(town.id)).toEqual(said));
});

describe("what can be shown", () => {
  it("counts an evening answer on the reader's own day", () => {
    vi.stubEnv("TZ", "America/New_York");
    const one = { ...said.rankings[0]!, round: "late", at: "2027-01-02T01:00:00Z" };
    expect(byDay({ ...said, rankings: [one] }, "late")).toEqual([
      { day: "2027-01-01", finished: 1 },
    ]);
    vi.unstubAllEnvs();
  });
  it("hides results while a round is open (DR-03)", () => {
    const a = exampleAnswers(school.id)!;
    expect(participation(school, a).took).toBe(41);
    expect(canShow(school, a)).toBe(false);
    const text = csv(school, findings(school, a));
    expect(text).not.toContain("Ranking");
    expect(text).toContain("41,120");
  });
  it("shows counts without percentages for a small group", () => {
    expect(share(3, 5)).toBe("3 of 5");
    expect(share(179, 248)).toBe("179 of 248 (72%)");
    expect(percent(0, 0)).toBe(0);
  });
  it("leads with the option most people could live with, and with none on a tie", () => {
    const a = exampleAnswers(pantry.id)!;
    expect(acceptanceIn(pantry, a, "r1").map((r) => r.accepted)).toEqual([3, 4, 3]);
    expect(inFocus(pantry, a)?.option).toBe("b");
    const level = { ...a, acceptance: a.acceptance.filter((r) => r.participant !== "p4") };
    expect(acceptanceIn(pantry, level, "r1").map((r) => r.accepted)).toEqual([3, 3, 2]);
    expect(inFocus(pantry, level)).toBeNull();
    expect(inFocus(pantry, { ...a, acceptance: [] })).toBeNull();
  });
  it("never offers a group order without the approved method", async () => {
    const order = await rankingAdapter.groupOrder({ options: ["a", "b"], ballots: [] });
    expect(order.status).toBe("unavailable");
  });
});

describe("the ready-made starting points", () => {
  it("fill in everything about the choices, evenly, and nothing about who is asking (CON-01)", () => {
    for (const s of STARTERS) {
      const d = startFrom(s.id, "d-1", NOW);
      expect(stepProblems(d)[1]).toEqual({});
      expect([d.organization, d.owner, d.authority, d.expected]).toEqual(["", "", "", null]);
      for (const key of ["does", "helps", "costs"] as const) {
        const sizes = d.alternatives.map((a) => a[key].length);
        expect(Math.max(...sizes) - Math.min(...sizes), `${s.id} ${key}`).toBeLessThanOrEqual(15);
      }
    }
  });
  it("leave a decision blank when the name isn't known", () =>
    expect(startFrom("nope", "d-1", NOW)).toEqual(blankDecision("d-1", NOW)));
});

describe("a decision made in this browser", () => {
  it("finds what is missing, step by step", () => {
    const [one, two, three] = stepProblems(blankDecision("d-1", NOW));
    expect(Object.keys(one)).toEqual(["title", "organization", "owner", "question", "authority"]);
    expect(Object.keys(two)).toHaveLength(12);
    expect(three["expected"]).toBeTruthy();
    expect(stepProblems(filled())).toEqual([{}, {}, {}]);
    const twins = filled();
    twins.alternatives[1]!.name = " plan a ";
    expect(stepProblems(twins)[1]).toHaveProperty(["alternatives.1.name"]);
  });
  it("only opens web links", () => {
    expect(safeLink("javascript:alert(1)")).toBeUndefined();
    expect(safeLink(" https://example.org/a ")).toBe("https://example.org/a");
    const d = { ...filled(), documents: [{ title: "Plan", url: "javascript:alert(1)" }] };
    expect(stepProblems(d)[0]).toHaveProperty(["documents.0.url"]);
  });
  it("saves drafts, and never an answer", async () => {
    const { kept, storage } = memory();
    const source = browserSource(() => storage);
    await source.save(openRound(filled(), NOW));
    await source.addAnswer("d-1", {
      order: ["alt-2", "alt-1", "alt-3"],
      why: "secret reason",
      live: {
        "alt-1": { answer: "no", note: "secret concern" },
        "alt-2": { answer: "support", note: "" },
      },
    });
    const again = browserSource(() => storage);
    expect((await again.get("d-1"))?.title).toBe("Front desk hours");
    expect((await source.answers("d-1")).rankings).toHaveLength(1);
    expect((await again.answers("d-1")).rankings).toHaveLength(0);
    expect([...kept.values()].join()).not.toContain("secret");
  });
  it("refuses an incomplete ranking, a closed round and a change to an example", async () => {
    const source = browserSource(() => memory().storage);
    await expect(source.save(town)).rejects.toThrow("copy");
    const { storage } = memory();
    const mine = browserSource(() => storage);
    const open = openRound(filled(), NOW);
    await mine.save(open);
    await expect(
      mine.addAnswer("d-1", { order: ["alt-1", "alt-1", "alt-2"], why: "", live: {} }),
    ).rejects.toThrow("every option");
    await mine.save(closeRound(open, NOW));
    await expect(
      mine.addAnswer("d-1", { order: ["alt-1", "alt-2", "alt-3"], why: "", live: {} }),
    ).rejects.toThrow("open");
  });
  it("keeps unreadable storage and says so", async () => {
    const { kept, storage } = memory();
    kept.set("vessoul-studio-decisions", '[{"id":1}]');
    const source = browserSource(() => storage);
    await expect(source.list()).rejects.toThrow(UNREADABLE);
    await expect(source.save(filled())).rejects.toThrow(UNREADABLE);
    expect(kept.get("vessoul-studio-decisions")).toBe('[{"id":1}]');
  });
  it("knows which concerns still need a reply (DR-02)", async () => {
    const { storage } = memory();
    const source = browserSource(() => storage);
    const open = openRound(filled(), NOW);
    await source.save(open);
    for (const note of ["Too early", "", ""])
      await source.addAnswer("d-1", {
        order: ["alt-1", "alt-2", "alt-3"],
        why: "",
        live: { "alt-1": { answer: note ? "no" : "live", note } },
      });
    const a = await source.answers("d-1");
    const closed = closeRound(open, NOW);
    expect(canShow(closed, a)).toBe(true);
    const [concern] = unanswered(closed, a);
    expect(concern?.text).toBe("Too early");
    const done = decide(
      closed,
      { option: "alt-1", reasons: "", tasks: [], followUp: "", at: NOW },
      { [concern!.id]: "We moved it." },
    );
    expect(unanswered(done, a)).toEqual([]);
  });
  it("copies the question without anyone's answers", () => {
    const copy = copyOf(town, "d-2", NOW);
    expect(copy).toMatchObject({
      source: "yours",
      status: "draft",
      rounds: [],
      replies: {},
      outcome: null,
    });
    expect(copy.alternatives).toHaveLength(3);
    expect(copy.title).toBe("The old cannery lot (copy)");
    expect(copyOf(blankDecision("d-3", NOW), "d-4", NOW).title).toBe("");
  });
});

describe("thoughts people score", () => {
  const start = async () => {
    const { kept, storage } = memory();
    const source = browserSource(() => storage);
    const open = openRound(
      { ...filled(), statements: ["Quiet matters.", " ", "Quiet matters."] },
      NOW,
    );
    await source.save(open);
    return { kept, source, open };
  };
  const order = ["alt-1", "alt-2", "alt-3"];
  it("adds each person's thought for the next person, and never stores it", async () => {
    const { kept, source, open } = await start();
    expect(open.statements).toEqual(["Quiet matters."]);
    await source.addAnswer("d-1", {
      order,
      why: "",
      live: {},
      thought: " Keep it private ",
      scores: { "start-1": 5 },
    });
    await source.addAnswer("d-1", {
      order,
      why: "",
      live: {},
      scores: { "test-1-says": 4, nowhere: 5, "start-1": 9 },
    });
    const a = await source.answers("d-1");
    expect(a.statements.map((s) => s.text)).toEqual(["Quiet matters.", "Keep it private"]);
    expect(a.ratings).toEqual([
      { participant: "test-1", statement: "start-1", score: 5 },
      { participant: "test-2", statement: "test-1-says", score: 4 },
    ]);
    expect([...kept.values()].join()).not.toContain("private");
  });
  it("never counts a score for your own words, or a second score", async () => {
    const { source, open } = await start();
    for (const thought of ["Mine", "", ""])
      await source.addAnswer("d-1", {
        order,
        why: "",
        live: {},
        thought,
        scores: { "start-1": 2 },
      });
    await source.save(nextRound(closeRound(open, NOW), made, "alt-3", NOW));
    await source.addAnswer("d-1", {
      participant: "test-1",
      order: ["alt-4", "alt-1", "alt-2"],
      why: "",
      live: {},
      scores: { "test-1-says": 5, "start-1": 5 },
    });
    const { ratings } = await source.answers("d-1");
    expect(ratings).toHaveLength(3);
    expect(ratings.every((r) => r.score === 2)).toBe(true);
  });
  it("shows everyone's count when the groups are too small to compare", () => {
    const rink = priorities(town, said).find((p) => p.statement.id === "s-rink")!;
    expect([rink.important, rink.rated]).toEqual([12, 18]);
  });
});

const made = {
  name: "Plan D",
  does: "Both",
  helps: "Most",
  costs: "Some",
  from: [
    { id: "alt-1", keeps: "One part" },
    { id: "alt-2", keeps: "Another" },
  ],
  answers: [],
};
describe("a revised alternative", () => {
  it("needs parts, the same four answers and something to replace", () => {
    const d = closeRound(openRound(filled(), NOW), NOW);
    expect(revisionProblems(d, made, "alt-3")).toEqual({});
    const empty = { ...made, name: " plan a ", costs: "", from: [] };
    expect(Object.keys(revisionProblems(d, empty, "")).sort()).toEqual([
      "costs",
      "from",
      "name",
      "out",
    ]);
  });
  it("opens round 2 and leaves round 1 as it was (DR-04)", async () => {
    const { storage } = memory();
    const source = browserSource(() => storage);
    const open = openRound(filled(), NOW);
    expect(() => nextRound(open, made, "alt-3", NOW)).toThrow("Close this round");
    await source.save(open);
    const order = ["alt-1", "alt-2", "alt-3"];
    for (let i = 0; i < 3; i++)
      await source.addAnswer("d-1", {
        order,
        why: "",
        live: { "alt-1": { answer: "no", note: "Too early" } },
      });
    const closed = closeRound(open, NOW);
    expect(() => nextRound(closed, made, "alt-9", NOW)).toThrow("replaces");
    const second = nextRound(closed, made, "alt-3", NOW);
    await source.save(second);
    expect(second.rounds[0]).toEqual(closed.rounds[0]);
    expect(second.rounds[1]!.options).toEqual(["alt-1", "alt-2", "alt-4"]);
    expect(second.alternatives[3]).toMatchObject({ letter: "D", name: "Plan D" });
    expect(second.history.at(-2)?.text).toBe("D, Plan D, was made from parts of A and B");

    const again = ["alt-4", "alt-1", "alt-2"];
    await source.addAnswer("d-1", {
      participant: "test-1",
      order: again,
      why: "",
      live: { "alt-4": { answer: "live", note: "" } },
    });
    await expect(
      source.addAnswer("d-1", { participant: "test-1", order: again, why: "", live: {} }),
    ).rejects.toThrow("already answered");
    await expect(
      source.addAnswer("d-1", { participant: "test-9", order: again, why: "", live: {} }),
    ).rejects.toThrow("hasn’t answered");
    const a = await source.answers("d-1");
    // Round 2 is open: hidden, while round 1 can still be read without anything from round 2.
    expect(canShow(second, a)).toBe(false);
    const past = shownBefore(second, a)!;
    expect(past.a.rankings).toHaveLength(3);
    expect(past.d.rounds).toHaveLength(1);
    expect(acceptance(a, "r2", "alt-4")).toMatchObject({ accepted: 1, none: 2, of: 3 });
    expect(shownBefore(open, a)).toBeNull();
  });
  it("goes back to the first three when a decision starts again", () => {
    const d = nextRound(closeRound(openRound(filled(), NOW), NOW), made, "alt-3", NOW);
    expect(openRound(d, NOW).alternatives.map((x) => x.id)).toEqual(["alt-1", "alt-2", "alt-3"]);
  });
});

describe("the map", () => {
  it("links only things people said or revisions kept", () => {
    const { nodes, edges } = connections(town, said);
    const ids = new Set(nodes.map((n) => n.id));
    expect(edges.every((e) => ids.has(e.from) && ids.has(e.to))).toBe(true);
    expect(new Set(edges.map((e) => e.id)).size).toBe(edges.length);
    const kind = (id: string) => nodes.find((n) => n.id === id)?.kind;
    expect(["a", "c", "d", "e"].map(kind)).toEqual(["plan", "earlier", "earlier", "morph"]);
    expect(nodes.filter((n) => n.kind === "need").map((n) => n.id)).toEqual([
      "s-shore",
      "s-work",
      "s-nature",
    ]);
    expect(edges.some((e) => e.from === "k-height" && e.to === "e")).toBe(true);
    expect(nodes.find((n) => n.id === "d")?.text.at(-1)).toContain("Nobody was asked");
  });
});

describe("the report", () => {
  const f = findings(town, said);
  it("says the same as the counts", () => {
    const text = summary(town, f).join(" ");
    expect(text).toContain("248 of 260 (95%)");
    expect(text).toContain("112 of 248");
    expect(text).toContain("179 of 248 (72%)");
    expect(text).toContain("did not exist in round 1");
    const small = summary(pantry, findings(pantry, exampleAnswers(pantry.id)!)).join(" ");
    expect(small).toContain("That includes 2 of 3 of the people who first chose something else");
    expect(text).toContain("18 people said they cannot accept it, and 18 people gave no answer");
  });
  it("says it is made up, and that there is no group order", () => {
    const text = limitations(town, f).join(" ");
    expect(text).toContain("made up");
    expect(text).toContain("not a group order");
    expect(nextSteps(town, f).join(" ")).toContain("not a yes");
  });
  it("writes a spreadsheet of totals that can't run a formula", () => {
    const text = csv({ ...town, title: '=HYPERLINK("x")' }, f);
    expect(text).toContain(`"'=HYPERLINK(""x"")"`);
    expect(text).toContain("Ranking,1,Affordable housing,Place 1,112,248");
    expect(text).not.toMatch(/\bw\d+\b/);
  });
});
