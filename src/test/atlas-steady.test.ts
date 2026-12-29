import { describe, expect, it } from "vitest";
import { orderSeed, steadyOrder } from "@/atlas/steady";

describe("the order cards are shown in", () => {
  const ids = ["a", "b", "c"];
  it("is the same every time for one person and question", () => {
    expect(steadyOrder(ids, "q1", "s")).toEqual(steadyOrder(["c", "a", "b"], "q1", "s"));
    expect(orderSeed()).toBe(orderSeed());
    expect(localStorage.getItem("atlas-order-seed")).toBe(orderSeed());
  });
  it("gives every order about equally often across people", () => {
    const seen = new Map<string, number>();
    for (let i = 0; i < 6000; i++) {
      const k = steadyOrder(ids, "q1", `person-${i}`).join("");
      seen.set(k, (seen.get(k) ?? 0) + 1);
    }
    expect(seen.size).toBe(6);
    for (const n of seen.values()) expect(Math.abs(n - 1000)).toBeLessThan(150);
  });
});
