import { describe, expect, it } from "vitest";
import data from "@/local/county-data.json";
import { CHECKED, meetingsPanel, PLACES, upcoming } from "@/local/meetings";

const PHILADELPHIA = "42101";

describe("council meetings on the map", () => {
  it("gives every place a source and real dates in order (CON-02)", () => {
    for (const [fips, p] of Object.entries(PLACES)) {
      expect(Object.keys(data.counties)).toContain(fips);
      expect(p.source.url).toMatch(/^https:/);
      const on = p.dates.map((d) => d.on);
      expect(on).toEqual([...new Set(on)].sort());
      for (const d of on) expect(new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10)).toBe(d);
    }
    expect(CHECKED).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
  it("lists Philadelphia's meetings on Thursdays, as the council does", () => {
    for (const d of PLACES[PHILADELPHIA]!.dates)
      expect(new Date(`${d.on}T12:00:00Z`).getUTCDay(), d.on).toBe(4);
  });
  it("keeps a date until its day is over on the East Coast, then moves on", () => {
    const first = (iso: string) => upcoming(PHILADELPHIA, new Date(iso))[0]?.on;
    expect(first("2027-01-15T04:59:00Z")).toBe("2027-01-14"); // 11:59 PM on the 14th
    expect(first("2027-01-15T05:01:00Z")).toBe("2027-01-21");
  });
  it("says so when no dates are left, and shows no countdown (DR-08)", () => {
    expect(meetingsPanel(PHILADELPHIA, new Date("2028-01-05T12:00:00Z"))).toContain(
      "No later dates are listed yet.",
    );
    const now = meetingsPanel(PHILADELPHIA, new Date("2026-12-30T12:00:00Z"));
    expect(now).toContain("Thursday, January 14, 2027");
    expect(now).toContain("last checked December 29, 2026");
    expect(now).not.toMatch(/days? (left|to go)|in \d+ days/i);
  });
  it("adds nothing for a county without a checked source", () => {
    expect(meetingsPanel("23001")).toBe("");
  });
});
