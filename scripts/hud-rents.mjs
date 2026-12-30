// Saves HUD's Fair Market Rents for the counties on the map, so the site never needs HUD's token.
// Run it once a year, after HUD publishes new figures (usually around September):
//   HUD_TOKEN=... node scripts/hud-rents.mjs
// Never put the token in a file here. This repository is public.
import { readFileSync, writeFileSync } from "node:fs";

const token = process.env.HUD_TOKEN;
if (!token)
  throw new Error(
    "Set HUD_TOKEN first. Get one from https://www.huduser.gov/portal/dataset/fmr-api.html",
  );
const STATES = ["ME", "MA", "NJ", "PA", "DC"];
const SIZES = ["Efficiency", "One-Bedroom", "Two-Bedroom", "Three-Bedroom", "Four-Bedroom"];
const here = (f) => new URL(`../src/local/${f}`, import.meta.url);
const onMap = new Set(
  Object.keys(JSON.parse(readFileSync(here("county-data.json"), "utf8")).counties),
);

const areas = {}; // HUD area name -> rent by size
const counties = {}; // county -> its one area, or in New England each town -> its area
let year;
for (const state of STATES) {
  const res = await fetch(`https://www.huduser.gov/hudapi/public/fmr/statedata/${state}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`HUD answered ${res.status} for ${state}`);
  const { data } = await res.json();
  if (year && year !== data.year) throw new Error("HUD sent different years for different states");
  year = data.year;
  for (const r of data.counties) {
    const fips = r.fips_code.slice(0, 5);
    if (!onMap.has(fips)) throw new Error(`County ${fips} is not on the map`);
    const rents = SIZES.map((s) => r[s]);
    if (!rents.every((n) => Number.isInteger(n) && n > 0) || r["FMR Percentile"] !== 40)
      throw new Error(`Unexpected figures for ${r.fips_code}`);
    const area = r.metro_name;
    if (areas[area] && String(areas[area]) !== String(rents))
      throw new Error(`Two sets of rents for ${area}`);
    areas[area] = rents;
    if (!r.town_name) counties[fips] = area;
    else {
      const town = r.town_name
        .replace(/ UT$/, " (unorganized territory)")
        .replace(/( Town)? (city|town)$/, "");
      const towns = (counties[fips] ??= {});
      if (towns[town]) throw new Error(`${town} appears twice in ${fips}`);
      towns[town] = area;
    }
  }
}
const missing = [...onMap].filter((f) => !counties[f]);
if (missing.length) throw new Error(`HUD sent nothing for ${missing}`);

const names = Object.keys(areas).sort();
const at = (area) => names.indexOf(area);
const out = {
  year,
  checked: new Date().toISOString().slice(0, 10),
  areas: names.map((name) => [name, ...areas[name]]),
  counties: Object.fromEntries(
    Object.keys(counties)
      .sort()
      .map((f) => {
        const c = counties[f];
        if (typeof c === "string") return [f, at(c)];
        const towns = Object.keys(c).sort((a, b) => a.localeCompare(b, "en"));
        // Where every town has the same figure, the list of towns adds nothing.
        return [
          f,
          new Set(Object.values(c)).size === 1
            ? at(c[towns[0]])
            : Object.fromEntries(towns.map((t) => [t, at(c[t])])),
        ];
      }),
  ),
};
writeFileSync(here("hud-rents.json"), JSON.stringify(out) + "\n");
console.log(`Saved ${year} rents: ${names.length} areas, ${onMap.size} counties.`);
