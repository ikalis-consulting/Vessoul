import { describe, expect, it } from "vitest";
import { WATERFRONT } from "@/atlas/home-hero";
import { Q } from "@/atlas/catalog.js";

describe("Public waterfront preview", () => {
  it("uses the existing question and all three trade-offs, not invented wording", () => {
    expect(WATERFRONT.question).toBe(Q["me-1"]!.q);
    expect(WATERFRONT.options).toEqual(Q["me-1"]!.o.map((o: { l: string; h: string; c: string }) => [o.l, o.h, o.c]));
  });
});