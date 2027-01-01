import { afterEach, describe, expect, it } from "vitest";
import { PLAN_IDS, collective, fourth, vote, type Plan } from "@/atlas/home-example";
import { draft, localQuestions } from "@/atlas/home";
import { groupOrder } from "@/atlas/ranking.js";
import { MemoryAtlas } from "./support/memory-atlas";
import { click, open, text, unmount } from "./support/mount";

const permutations = <T>(a: T[]): T[][] =>
  a.length < 2
    ? [a]
    : a.flatMap((x) => permutations(a.filter((y) => y !== x)).map((r) => [x, ...r]));
const every = permutations(PLAN_IDS) as Plan[][];

afterEach(unmount);

describe("the made-up example on the home page", () => {
  it("changes who leads whenever the lifeguard's first choice changes", () => {
    for (const order of every) expect(collective(order).leader.id).toBe(order[0]);
  });
  it("starts where a vote ties and puts the group's leading plan last", () => {
    const order: Plan[] = ["repair", "close", "build"];
    expect(vote(order).winners).toEqual(["close", "build"]);
    expect(collective(order).without).toBe(4);
  });
  it("tells the truth for every ranking: the vote ties, or it agrees and hides who put the plan last", () => {
    for (const order of every) {
      const v = vote(order),
        c = collective(order);
      if (v.winners.length > 1) {
        expect(c.leader.first).toBe(1);
        expect(c.leader.hi).toBe(2);
      } else expect(v.winners).toEqual([c.leader.id]);
    }
  });
  it("a fourth plan everyone ranks second always leads, and is nobody's first choice", () => {
    for (const order of every) {
      const g = fourth(order);
      expect([g.id, g.place, g.first, g.avg]).toEqual(["new", 1, 0, 2]);
    }
  });
  it("with three plans, the leader is always somebody's favorite", () => {
    // Every way five people can rank three plans.
    const walk = (people: { order: string[] }[]): void => {
      if (people.length === 5) {
        if (!groupOrder(people, PLAN_IDS)[0]!.first) throw new Error(JSON.stringify(people));
        return;
      }
      for (const order of every) walk([...people, { order }]);
    };
    expect(() => walk([])).not.toThrow();
  });
  it("names the draft from what was added", () => {
    expect(draft([1])).toBe("Repair the pool, with free Fridays");
    expect(draft([2, 1, 0])).toBe(
      "Repair the pool for a longer season, with late evenings and free Fridays",
    );
  });
});

describe("the three real questions", () => {
  it("always come from three different places, and every question gets a turn", () => {
    const seen = new Set<string>();
    for (let page = 0; page < 20; page++) {
      const qs = localQuestions(page, 0);
      expect(new Set(qs.map((q) => q.s)).size).toBe(3);
      qs.forEach((q) => seen.add(q.id));
    }
    expect(seen.size).toBe(20);
  });
});

describe("the home page", () => {
  it("asks everyone again when the plan changes (DR-04), and saves nothing (SEC-08)", async () => {
    const atlas = new MemoryAtlas();
    await open(atlas, null, "/");
    click('[data-a="hadd"][data-v="0"]');
    click('[data-a="hask"]');
    expect(text("#hnew").match(/No answer yet/g)).toHaveLength(5);
    click('[data-a="hadd"][data-v="1"]');
    expect(text("#hnew")).not.toContain("No answer yet");
    expect(text("#hlive")).toContain("asked again");
    expect(Object.values(atlas.raw).flat()).toHaveLength(0);
  });
  it("keeps the six books and opens a real question", async () => {
    await open(new MemoryAtlas(), null, "/");
    expect(document.querySelectorAll(".shelf .slot")).toHaveLength(6);
    const first = document.querySelector(".local li h3")!.textContent;
    click('[data-a="hmore"]');
    expect(document.querySelector(".local li h3")!.textContent).not.toBe(first);
    const asked = document.querySelector(".local li h3")!.textContent;
    click(".local li button");
    expect(text("#main h1")).toBe(asked);
  });

  it("gives each real question a stable editorial image without adding participation statistics", async () => {
    await open(new MemoryAtlas(), null, "/");
    const cards = document.querySelectorAll<HTMLElement>("#hlocal .community-card");
    expect(cards).toHaveLength(3);
    for (const card of cards) {
      const image = card.querySelector("img");
      expect(image?.getAttribute("width")).toBe("1200");
      expect(image?.getAttribute("height")).toBe("675");
      expect(image?.getAttribute("loading")).toBe("lazy");
      expect(image?.getAttribute("alt")).toBeTruthy();
      expect(card.querySelector("button[data-a='open']")?.getAttribute("data-v")).toBeTruthy();
      expect(card.querySelector(".community-card-status")).toBeNull();
    }
  });
});
