import { describe, expect, it } from "vitest";
import data from "@/local/county-data.json";
import { pickTown, rentFor, rentPanel, rentRange, towns } from "@/local/rents";

const YORK = "23031";

describe("HUD rents on the map", () => {
  it("covers every county on the map", () => {
    for (const fips of Object.keys(data.counties)) {
      const [low, high] = rentRange(fips);
      expect(low, fips).toBeGreaterThan(500);
      expect(high, fips).toBeLessThan(5000);
      for (const t of towns(fips)) expect(rentFor(fips, t), `${fips} ${t}`).not.toBeNull();
    }
  });
  it("gives the town's own figure, never one town's figure for a split county", () => {
    expect(rentFor(YORK)).toBeNull();
    expect(rentFor(YORK, "Biddeford")?.rents[2]).toBe(1792);
    expect(rentFor(YORK, "Kittery")?.rents[2]).toBe(2376);
    expect(rentFor("25009", "Marblehead")?.rents[2]).toBe(3008);
  });
  it("needs no town where one figure covers the county", () => {
    expect(towns("42101")).toEqual([]);
    expect(rentFor("42101")?.rents[2]).toBe(1860);
  });
  it("shows the range until a town is chosen, with its source, date and HUD's notice (CON-02)", () => {
    const before = rentPanel(YORK, "York County");
    expect(before).toContain("$1,792");
    expect(before).toContain("$2,376");
    expect(before).not.toContain("<dl>");
    expect(before).toMatch(/last checked \w+ \d+, 20\d\d/);
    expect(before).toContain(
      "This product uses the HUD User Data API but is not endorsed or certified by HUD User.",
    );
    pickTown(YORK, "Biddeford");
    expect(rentPanel(YORK, "York County")).toContain("$1,792 a month for 2 bedrooms");
    pickTown(YORK, "");
  });
});
