import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryAtlas } from "./support/memory-atlas";
import { click, open, settle, text, type, unmount } from "./support/mount";
import { CAT, Q, START } from "@/atlas/catalog.js";
import { optionWords } from "@/atlas/option-words";
import { emptySlots, isDone, layout, placeAt, placeNext, takeBack } from "@/atlas/quick-order";

const ROOM = "/decision-room#me-1";
const GROUP = "room:me-1";
const SET = "a|b|c";
const quick = { mode: "quick" } as const;

let atlas: MemoryAtlas;
beforeEach(() => {
  atlas = new MemoryAtlas();
  sessionStorage.clear();
});
afterEach(unmount);

const go = (step: number) => click(`.quick [data-a="qkgo"][data-v="${step}"]`);
const cards = () =>
  [...document.querySelectorAll<HTMLElement>("#qcards > li")].map((e) => e.dataset["id"]);
const places = () => [...document.querySelectorAll(".qnum")].map((e) => e.textContent);
const tap = (id: string) => click(`#qcards .qnum[data-v="${id}"]`);
const rank = (order: string) => {
  go(1);
  for (const id of order) tap(id);
};
const press = (id: string, key: string, more: KeyboardEventInit = {}) =>
  document
    .querySelector(`#qcards .qnum[data-v="${id}"]`)!
    .dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }));
/** Four people whose rankings are already in. */
const others = () =>
  ["abc", "bca", "bac", "cba"].forEach((order, i) =>
    atlas.add("responses", `r${i}`, `p${i}`, {
      q: "me-1",
      set: SET,
      order: order.split(""),
      who: `Name${i}`,
      role: "Resident",
      why: `Secret reason ${i}`,
    }),
  );

describe("placing cards", () => {
  const ABCD = ["a", "b", "c", "d"];
  it("gives each tap the next free place, and leaves the last card to the person", () => {
    let s = emptySlots(ABCD);
    for (const id of ["c", "a", "d", "b"]) s = placeNext(s, id);
    expect(s).toEqual(["c", "a", "d", "b"]);
    expect(isDone(s)).toBe(true);
    expect(placeNext(["c", "a", null, null], "d")).toEqual(["c", "a", "d", null]);
    expect(placeAt(["c", "a", null, null], "d", 2, ABCD)).toEqual(["c", "a", "d", "b"]);
  });
  it("moves a card in a finished order, and keeps the others in order", () => {
    expect(placeAt(ABCD, "d", 0, ABCD)).toEqual(["d", "a", "b", "c"]);
    expect(placeAt(ABCD, "a", 2, ABCD)).toEqual(["b", "c", "a", "d"]);
  });
  it("moves a placed card over by as little as possible when its place is taken", () => {
    expect(placeAt([null, "a", null, null], "b", 1, ABCD)).toEqual(["a", "b", null, null]);
    expect(placeAt(["a", null, null, null], "b", 0, ABCD)).toEqual(["b", "a", null, null]);
  });
  it("draws unplaced cards in the person's own order, around the placed ones", () => {
    expect(layout([null, "c", null, null], ["d", "c", "b", "a"])).toEqual(["d", "c", "b", "a"]);
    expect(takeBack(["a", "b", "c", "d"], "b")).toEqual(["a", null, "c", "d"]);
  });
});

describe("the cards", () => {
  it("have a sentence and a picture for every built-in option", () => {
    for (const q of Object.values(Q))
      for (const o of q.o) {
        const w = optionWords(q.id, o.id);
        expect(w.s, `${q.id} ${o.id}`).toMatch(/^[A-Z].*\.$/);
        expect(w.p).not.toBe("idea");
      }
  });
  it("show what each option is, who it helps and what it costs, with sources visible", async () => {
    await open(atlas, null, ROOM, quick);
    const card = text(".qcards");
    for (const o of Q["me-1"]!.o)
      for (const words of [o.l, o.h, o.c]) expect(card).toContain(words);
    expect(document.querySelectorAll(".qevidence a")).toHaveLength(
      Q["me-1"]!.src.length * Q["me-1"]!.o.length,
    );
    expect(document.querySelector(".qcards a")!.getAttribute("href")).toBe(Q["me-1"]!.src[0]![1]);
  });
  it("never invent who a board decision helps, and say that nobody has written it", async () => {
    await open(atlas, null, "/rank#rank-me", quick);
    expect(document.querySelectorAll(".qcard")).toHaveLength(START["ME"]!.length);
    expect(document.querySelector(".qcards dl")).toBeNull();
    click('[data-a="qkmore"]');
    expect(text(".qmore")).toContain("Nobody has written down yet");
  });
  it("escape what a person typed", async () => {
    atlas.add("options", "x1", "p1", { q: "me-1", l: "<img src=x onerror=alert(1)>", from: [] });
    await open(atlas, null, ROOM, quick);
    expect(document.querySelector("#main img")).toBeNull();
    expect(text(".qcards")).toContain("<img src=x");
  });
});

describe("a visitor", () => {
  it("starts on the cards, and says what to tap next", async () => {
    await open(atlas, null, ROOM, quick);
    expect(document.querySelectorAll(".qsteps button")).toHaveLength(4);
    expect(text('.qsteps [aria-current="step"]')).toBe("01 Rank");
    expect(text("#qh")).toBe("Tap your favorite first");
    tap("c");
    expect(text("#qh")).toBe("Now tap your second choice");
    tap("a");
    tap("b");
    expect(text("#qh")).toBe("That’s your order");
  });
  it("is told who can see a ranking before giving one (DR-03)", async () => {
    await open(atlas, null, ROOM, quick);
    expect(text("#quick")).toContain("until an organizer shows the result");
  });

  it("can try an order, with taps, arrows, number keys and undo, and nothing is saved", async () => {
    await open(atlas, null, ROOM, quick);
    expect(text(".qjoin")).toContain("Join");
    go(1);
    const start = cards();
    expect(places()).toEqual(["", "", ""]);
    expect(document.querySelector<HTMLButtonElement>('.qgo [data-v="2"]')!.disabled).toBe(true);
    tap("b");
    expect(cards()[0]).toBe("b");
    expect(places()).toEqual(["1", "", ""]);
    press("c", "2");
    expect(cards()).toEqual(["b", "c", "a"]);
    expect(places()).toEqual(["1", "2", "3"]);
    click('[data-a="qkdown"][data-v="b"]');
    expect(cards()).toEqual(["c", "b", "a"]);
    press("a", "ArrowUp");
    expect(cards()).toEqual(["c", "a", "b"]);
    expect(document.activeElement?.getAttribute("aria-label")).toContain(
      "Move Protect commercial fishing",
    );
    press("a", "z", { ctrlKey: true });
    expect(cards()).toEqual(["c", "b", "a"]);
    for (let i = 0; i < 3; i++) click('[data-a="qkundo"]');
    expect(cards()).toEqual(start);
    expect(places()).toEqual(["", "", ""]);

    rank("abc");
    go(2);
    expect(text(".qgo")).toContain("Join to save");
    expect(document.querySelector('[data-a="qksave"]')).toBeNull();
    go(3);
    expect(text("#quick")).toContain("Your order is not saved.");
    expect(atlas.raw.responses).toHaveLength(0);
  });

  it("sees a result only on a made-up question, marked as made up, and nothing of it is saved", async () => {
    others();
    await open(atlas, null, ROOM, quick);
    click('[data-a="qkdemo"]');
    expect(text(".band")).toContain("Made-up question");
    expect(text("#main")).not.toContain(Q["me-1"]!.q);
    go(1);
    tap("demo-c");
    tap("demo-a");
    tap("demo-b");
    go(2);
    go(3);
    expect(text("#quick .exb")).toContain("made up");
    expect(text("#quick .bars li")).toContain("Free overnight");
    expect(text(".qpanel")).toContain("Worked out with fixed rules, not AI");
    // Nobody has been asked what they can live with yet, so nothing is said about it.
    expect(text(".qpanel")).not.toMatch(/Acceptance gap|Unresolved objection/);
    go(4);
    expect(text("#quick")).not.toContain("said they can live with it");
    click('[data-a="qklive"][data-v="no"]');
    expect(text("#quick .tally")).toBe("3 of 5");
    go(3);
    expect(text(".qpanel")).toContain("Unresolved objection");

    // A changed order is set beside the earlier one.
    go(1);
    press("demo-b", "1");
    go(3);
    expect(text("#quick .box")).toContain("You changed your order. Before that, “Free overnight");
    expect(atlas.raw.responses).toHaveLength(4);
    click('[data-a="qkdemo"]');
    expect(text("h1")).toBe(Q["me-1"]!.q);
  });
});

describe("someone who joined in", () => {
  it("saves a ranking with reasons, sees nobody else's, and can change it before the result", async () => {
    others();
    await open(atlas, "Ana", ROOM, quick);
    rank("cab");
    go(2);
    type("#qk-why", "More room");
    type("#qk-worry", "Crowds");
    type("#qk-change", "A cost estimate");
    type("#qk-who", "Ana");
    click('[data-a="qkrole"][data-v="Resident"]');
    click('[data-a="qksave"]');
    await settle();
    const mine = () => atlas.raw.responses.filter((r) => r.owner_id === "Ana");
    expect(mine()).toHaveLength(1);
    expect(mine()[0]!.data).toMatchObject({
      order: ["c", "a", "b"],
      why: "More room",
      worry: "Crowds",
      change: "A cost estimate",
      who: "Ana",
      role: "Resident",
    });
    expect(text("#quick")).toContain("Your ranking is in");
    expect(text("#quick")).toContain("5 people have finished");
    expect(document.body.textContent).not.toMatch(/Secret|average place|Name\d/);

    go(4);
    go(1);
    press("b", "1");
    go(2);
    click('[data-a="qksave"]');
    await settle();
    expect(mine()).toHaveLength(1);
    expect(mine()[0]!.data).toMatchObject({ order: ["b", "c", "a"], why: "More room" });
  });

  it("sees the group's order and the insights once the result shows, then says what they can live with", async () => {
    others();
    atlas.group(GROUP).shown = [SET];
    await open(atlas, "p0", ROOM, quick);
    expect(text("#qh")).toBe("The group’s order so far");
    expect(text("#quick .bars li")).toContain(Q["me-1"]!.o[1]!.l);
    expect(text(".qpanel")).toContain("Missing perspectives");
    expect(text("#quick")).not.toMatch(/Name\d/);
    go(4);
    expect(text("#quick")).toContain("rankings in this round can no longer change");
    click('[data-a="qklive"][data-v="but"]');
    await settle();
    expect(atlas.view("p0").groups[GROUP]!.rounds[SET]!.live).toMatchObject({
      yes: 0,
      but: 1,
      unanswered: 3,
    });
  });

  it("is told when a question is invite only, and cannot save there", async () => {
    atlas.add("questions", "q1", "Olive", { q: "A private one?", o: ["x", "y", "z"], f: "" });
    await open(atlas, "Ana", "/decision-room#u-q1", quick);
    expect(text("main")).toContain("This question is invite only");
    expect(text("main")).not.toContain("A private one?");
    expect(document.querySelector("#qcards")).toBeNull();
    expect(document.querySelector('[data-a="qksave"]')).toBeNull();
  });

  it("saves a board ranking as places, where the grid shows it too", async () => {
    const ids = START["ME"]!;
    await open(atlas, "Ana", "/rank#rank-me", quick);
    go(1);
    for (const id of ids) tap(id);
    go(2);
    type("#qk-worry", "Too slow");
    click('[data-a="qksave"]');
    await settle();
    expect(atlas.raw.ranks).toHaveLength(1);
    expect(atlas.raw.ranks[0]!.data).toMatchObject({
      list: "ME",
      worry: "Too slow",
      n: Object.fromEntries(ids.map((id, i) => [id, i + 1])),
    });
    click('[data-a="mode"][data-v="work"]');
    expect(
      [...document.querySelectorAll<HTMLInputElement>("[data-n1]")].map((e) => e.value),
    ).toEqual(ids.map((_, i) => String(i + 1)));
    expect(CAT[ids[0]!]!.t.length).toBeGreaterThan(0);
  });
});

describe("the two modes", () => {
  it("an organizer starts in the workspace, where the organizer's tools are", async () => {
    atlas.organize(GROUP, "Olive");
    await open(atlas, "Olive", ROOM, quick);
    expect(document.querySelector("#org")).not.toBeNull();
    click('[data-a="mode"][data-v="quick"]');
    expect(document.querySelector("#quick")).not.toBeNull();
  });
  it("the workspace shows the same insights beside the group's result", async () => {
    others();
    atlas.group(GROUP).shown = [SET];
    await open(atlas, "p0", ROOM);
    expect(text("#result .qpanel")).toContain("What the rankings show");
    click('[data-a="qkmethod"][data-v="borda"]');
    expect(text("#result .qall")).toContain("Options with the same points share the place");
    // The group's own order never changes with it (DR-09).
    expect(text("#result .bars li b")).toBe("1");
  });
});
