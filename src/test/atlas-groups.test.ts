// Who takes part in a group: the saving rules, and what each reader is sent.
import { describe, expect, it } from "vitest";
import {
  governs,
  INVITE_ONLY,
  inviteOnly,
  MAX_ADDED,
  realRound,
  saveRefusal,
} from "@/atlas/ownership";
import { buildView, type RawAtlas } from "@/atlas/view";
import { accountHash, accountPrefix, TOKEN } from "@/atlas/tokens";

const open = { closed: false, shown: [] };
const round = "a|b|c";
const own = { q: "u-q1", set: round, order: ["a", "b", "c"], who: "Ana", role: "", why: "" };
const builtIn = { ...own, q: "pa-2" };
const mine = (data: unknown) => ({ owner: "me" as const, data });

describe("a question someone wrote themselves", () => {
  it("is invite only, while built-in questions and boards are open", () => {
    expect(inviteOnly("room:u-q1")).toBe(true);
    for (const g of ["room:pa-2", "rank:ME", null]) expect(inviteOnly(g)).toBe(false);
  });
  it("takes rankings from its organizer and the people they invited, and nobody else", () => {
    const save = (state: object) =>
      saveRefusal("responses", true, null, own, { ...open, ...state });
    expect(save({})).toBe(INVITE_ONLY);
    expect(save({ member: true })).toBeNull();
    expect(save({ organizer: true })).toBeNull();
    expect(save({ joined: "room:u-q1" })).toBeNull();
    expect(save({ joined: "room:u-q2" })).toEqual(expect.any(String));
  });
  it("still lets someone who was never invited take their own entry out, but not change it", () => {
    expect(saveRefusal("responses", true, mine(own), null, open)).toBeNull();
    expect(saveRefusal("responses", true, mine(own), { ...own, why: "New" }, open)).toBe(
      INVITE_ONLY,
    );
  });
  it("leaves built-in questions open to anyone signed in", () => {
    expect(saveRefusal("responses", true, null, builtIn, open)).toBeNull();
  });
});

describe("adding an option", () => {
  const option = { q: "pa-2", l: "Shared passes", from: [] };
  const add = (state: object, existing: ReturnType<typeof mine> | null = null, next = option) =>
    saveRefusal("options", true, existing, next, { ...open, ...state });
  it("belongs to the group of its question", () => {
    expect(governs("options", "x1", option)).toBe("room:pa-2");
    expect(governs("lists", "ME", {})).toBe("rank:ME");
  });
  it("needs someone taking part", () => {
    expect(add({})).toContain("taking part");
    expect(add({ member: true })).toBeNull();
    expect(add({ organizer: true })).toBeNull();
    expect(add({}, null, { ...option, q: "u-q1" })).toBe(INVITE_ONLY);
  });
  it("is refused once the question is closed, for adding, changing and removing", () => {
    const closed = { closed: true, member: true };
    expect(add(closed)).toContain("closed");
    expect(add(closed, mine(option))).toContain("closed");
    expect(saveRefusal("options", true, mine(option), null, { ...open, ...closed })).toContain(
      "closed",
    );
  });
  it("stops at six options, and still lets the last one be changed", () => {
    expect(add({ member: true, added: MAX_ADDED - 1 })).toBeNull();
    expect(add({ member: true, added: MAX_ADDED })).toContain("Six options");
    expect(add({ member: true, added: MAX_ADDED }, mine(option))).toBeNull();
  });
  it("cannot be moved to another question", () => {
    expect(add({ member: true }, mine({ ...option, q: "pa-3" }))).toContain("another question");
  });
});

describe("a round", () => {
  const rank = (ids: string[]) => ({ set: [...ids].sort().join("|"), order: ids });
  it("has the question's own three options, and only options people really added", () => {
    expect(realRound(rank(["b", "a", "c"]), [])).toBe(true);
    expect(realRound(rank(["b", "a", "c", "x1"]), ["x1", "x2"])).toBe(true);
    expect(realRound(rank(["b", "a", "c", "x9"]), ["x1"])).toBe(false);
    expect(realRound(rank(["z1", "z2", "z3"]), [])).toBe(false);
    expect(realRound({ set: round, order: ["a", "b", "b"] }, [])).toBe(false);
  });
});

describe("what someone taking part is sent", () => {
  const say = (who: string, q: string, set = round) => ({
    ...own,
    q,
    set,
    order: set.split("|"),
    who,
  });
  const at = (q: string, extra: RawAtlas["responses"] = []) => {
    const raw: RawAtlas = {
      options: [],
      questions: [],
      lists: [],
      ranks: [],
      responses: [
        ...["Ana", "Ben", "Cal"].map((who) => ({
          id: who,
          owner_id: who.toLowerCase(),
          data: say(who, q),
        })),
        ...extra,
      ],
    };
    const groups = [{ id: `room:${q}`, closed_at: null, shown: [round] }];
    const args = (viewer: string | null, invited: string[] = []) =>
      [raw, groups, viewer, new Set<string>(), invited] as const;
    return Object.assign((viewer: string, invited: string[] = []) => buildView(...args(viewer, invited)), { args });
  };
  it("follows the invite, not an entry, on a question someone wrote", () => {
    const view = at("u-q1", [{ id: "x", owner_id: "dee", data: say("Dee", "u-q1", "a|b|c|x1") }]);
    expect(view("dee").responses.map((r) => r.id)).toEqual(["x"]);
    expect(view("dee").groups["room:u-q1"]!.member).toBe(false);
    expect(view("eli", ["room:u-q1"]).responses.map((r) => r.id)).toEqual(["Ana", "Ben", "Cal"]);
    expect(view("eli", ["room:u-q1"]).groups["room:u-q1"]!.rounds[round]!.full).toBe(true);
    expect(view("eli", ["room:u-q2"]).responses).toEqual([]);
  });
  it("sends an invite-only group's totals only to the people taking part in it", () => {
    const own = at("u-q1");
    // Nothing about the group reaches anyone outside it: not that it exists, is closed, or has shown a result.
    for (const outsider of [null, "dee"] as const) {
      const v = buildView(...own.args(outsider));
      expect(v.groups["room:u-q1"]).toBeUndefined();
      expect(JSON.stringify(v.groups)).not.toContain("u-q1");
    }
    expect(own("eli", ["room:u-q1"]).groups["room:u-q1"]!.rounds[round]!.count).toBe(3);
    // A question open to everyone still shows how many have finished (DR-03).
    expect(at("pa-2")("dee").groups["room:pa-2"]!.rounds[round]!.count).toBe(3);
  });
  it("covers only the rounds they finished, on a question open to everyone", () => {
    const view = at("pa-2", [{ id: "x", owner_id: "dee", data: say("Dee", "pa-2", "a|b|c|x1") }]);
    expect(view("ana").responses.map((r) => r.id)).toEqual(["Ana", "Ben", "Cal"]);
    expect(view("dee").responses.map((r) => r.id)).toEqual(["x"]);
    const rounds = view("dee").groups["room:pa-2"]!.rounds;
    expect(rounds[round]!.full).toBeUndefined();
    expect(rounds[round]!.order).toHaveLength(3);
  });
  it("does not count an unfinished or test entry as taking part", () => {
    const partial = { ...say("Dee", "pa-2"), order: ["a", "b", "b"] };
    for (const entry of [
      { id: "x", owner_id: "dee", data: partial },
      { id: "x", owner_id: "dee", data: say("Dee", "pa-2"), is_test: true },
    ])
      expect(at("pa-2", [entry])("dee").responses.map((r) => r.id)).toEqual(["x"]);
  });
});

describe("an account's place in a group", () => {
  it("is found again from the account, and never looks like a link someone could open", async () => {
    const [a, again, b, other] = await Promise.all([
      accountHash("u1", "room:u-q1"),
      accountHash("u1", "room:u-q1"),
      accountHash("u1", "room:u-q2"),
      accountHash("u2", "room:u-q1"),
    ]);
    expect(a).toBe(again);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(new Set([a, b, other]).size).toBe(3);
    const prefix = await accountPrefix("u1");
    expect([a, b, other].map((h) => h.startsWith(prefix))).toEqual([true, true, false]);
    expect(TOKEN.test(a)).toBe(false);
  });
});

describe("the words of a question someone wrote themselves", () => {
  const raw: RawAtlas = {
    responses: [],
    ranks: [],
    lists: [],
    questions: [
      { id: "q1", owner_id: "olga", data: { q: "Private question?", o: ["One", "Two", "Three"], f: "", at: 1 } },
    ],
    options: [
      { id: "x1", owner_id: "ana", data: { q: "u-q1", l: "Private plan", at: 2 } },
      { id: "x2", owner_id: "ana", data: { q: "pa-2", l: "Open plan", at: 3 } },
    ],
  };
  const groups = [{ id: "room:u-q1", closed_at: null, shown: [] }];
  it("never reach a visitor or an account that was not invited", () => {
    for (const viewer of [null, "stranger"]) {
      const v = buildView(raw, groups, viewer, new Set());
      expect(v.questions).toEqual([]);
      expect(v.options.map((o) => o.id)).toEqual(["x2"]);
      expect(JSON.stringify(v)).not.toContain("Private");
    }
    expect(buildView(raw, groups, "stranger", new Set(), ["room:u-other"]).questions).toEqual([]);
  });
  it("reach its organizer, the people invited and whoever wrote them", () => {
    const sees = (v: ReturnType<typeof buildView>) => [v.questions.map((q) => q.id), v.options.map((o) => o.id)];
    expect(sees(buildView(raw, groups, "olga", new Set(["room:u-q1"])))).toEqual([["q1"], ["x1", "x2"]]);
    expect(sees(buildView(raw, groups, "erin", new Set(), ["room:u-q1"]))).toEqual([["q1"], ["x1", "x2"]]);
    expect(sees(buildView(raw, groups, "p1", new Set(), "room:u-q1"))).toEqual([["q1"], ["x1", "x2"]]);
    expect(sees(buildView(raw, groups, "ana", new Set()))).toEqual([[], ["x1", "x2"]]);
  });
});
