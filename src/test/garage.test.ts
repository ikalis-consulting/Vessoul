import { describe, expect, it } from "vitest";
import {
  answerCounts,
  anyPrice,
  councilPage,
  councilText,
  fit,
  limitsText,
  mostPeople,
  mostPeopleText,
  standings,
  type Limits,
  type Person,
} from "@/garage/group";
import { PASSES, PLANS } from "@/garage/plans";

const person = (order: string[], limits: Limits | null, live: Person["live"] = {}): Person => ({
  role: "",
  order,
  live,
  limits,
});
const renter: Limits = { lo: 50, hi: 65, renters: "higher", hiIf: 120 };
const shop: Limits = { lo: 75, hi: 120, renters: "same", hiIf: 120 };
const worker: Limits = { lo: 50, hi: 95, renters: "same", hiIf: 95 };
const order = ["steps", "keep", "proposed"];
const people = [renter, shop, worker].map((l) => person(order, l));

describe("price limits", () => {
  it("says why a price doesn't work", () => {
    expect(fit(renter, 95, false)).toBe("high");
    expect(fit(renter, 95, true)).toBe("yes");
    expect(fit(shop, 65, false)).toBe("low");
    expect(fit({ ...worker, renters: "no" }, 65, true)).toBe("deal");
  });

  it("never counts missing limits as a yes (DR-01)", () => {
    expect(fit(null, 65, true)).toBe("none");
    expect(mostPeople([person(order, null)])).toBeNull();
    expect(mostPeopleText([...people, person(order, null)])).toContain("3 of 4");
    expect(mostPeopleText([...people, person(order, null)])).toContain("1 gave no limits");
  });

  it("treats the ends of the slider as no limit", () => {
    expect(fit(anyPrice(), 50, false)).toBe("yes");
    expect(fit(anyPrice(), 120, false)).toBe("yes");
    expect(limitsText(anyPrice())).toBe("You could live with any price.");
  });

  it("finds the prices that work for the most people, and what they depend on", () => {
    expect(mostPeopleText(people)).toBe(
      "$75 to $95 a month works for 3 of 3, if renters with no other parking keep $65. Without that, no price works for more than 2.",
    );
  });

  it("leaves the renters' price out when it adds nobody", () => {
    expect(mostPeople([person(order, shop), person(order, worker)])?.rentersKeep).toBe(false);
  });
});

describe("the council page", () => {
  const round = {
    plans: PLANS,
    people: [
      person(order, renter, { steps: { answer: "no", why: "I can’t avoid it" } }),
      person(order, shop, { steps: { answer: "yes", why: "" } }),
      person(order, null),
    ],
  };

  it("shows people who didn't answer (DR-07)", () => {
    expect(answerCounts(standings(round)[0]!)).toBe("1 yes · 1 no · 1 no answer");
  });

  it("puts objections before the order, and never says consensus or agreement (WORD-01)", () => {
    const text = councilText(councilPage(round, [], "January 5, 2027"));
    expect(text.indexOf("I can’t avoid it")).toBeLessThan(text.indexOf("First choice"));
    expect(text).toContain("not a survey of the city");
    expect(text).not.toMatch(/consensus|agreement|agreed/i);
  });

  it("names both plans in a tie", () => {
    const tied = {
      plans: PLANS.slice(0, 2),
      people: [person(["proposed", "keep"], null), person(["keep", "proposed"], null)],
    };
    expect(councilPage(tied, [], "").lead).toMatch(/^Tied for first: .+ and .+\.$/);
  });
});

it("gives every plan a price for every pass, and says who it helps and what it costs (CON-01)", () => {
  for (const p of PLANS) {
    expect(p.prices).toHaveLength(PASSES.length);
    expect(p.helps && p.costs).toBeTruthy();
  }
});
