// HUD's Fair Market Rents beside the county figures on the Map page. Saved by scripts/hud-rents.mjs, so nothing is fetched here.
import data from "./hud-rents.json";

const areas = data.areas as [string, number, number, number, number, number][];
// One area for the whole county, or each town's area where HUD splits a county.
const counties = data.counties as unknown as Record<string, number | Record<string, number>>;
const SIZES = ["Studio", "1 bedroom", "2 bedrooms", "3 bedrooms", "4 bedrooms"];
const LINK = "https://www.huduser.gov/portal/datasets/fmr.html";
const picked: Record<string, string> = {};

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const money = (n: number) => "$" + n.toLocaleString("en-US");
const area = (i: number | undefined) => {
  const a = i === undefined ? undefined : areas[i];
  return a
    ? { name: a[0].replace(/ (HUD Metro FMR Area|MSA)$/, ""), rents: a.slice(1) as number[] }
    : null;
};

export const RENT_YEAR = data.year;
/** The towns to choose from, or none where HUD has one figure for the whole county. */
export const towns = (fips: string) =>
  typeof counties[fips] === "object" ? Object.keys(counties[fips]) : [];
export const pickTown = (fips: string, town: string) => void (picked[fips] = town);
/** A split county has no rent of its own, so without a town there is no answer. */
export const rentFor = (fips: string, town = "") => {
  const c = counties[fips];
  return area(typeof c === "object" ? c[town] : c);
};
/** The lowest and highest two-bedroom rent in the county. */
export const rentRange = (fips: string) => {
  const c = counties[fips];
  const two = (typeof c === "object" ? Object.values(c) : [c]).flatMap(
    (i) => area(i)?.rents[2] ?? [],
  );
  return [Math.min(...two), Math.max(...two)] as const;
};

export function rentPanel(fips: string, name: string): string {
  if (!(fips in counties)) return "";
  const list = towns(fips);
  const town = picked[fips] ?? "";
  const r = rentFor(fips, town);
  const [low, high] = rentRange(fips);
  const day = new Date(`${data.checked}T12:00:00Z`).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  return `<section class="lq lq-rent" aria-labelledby="lqr-h"><h3 id="lqr-h">What a rental costs in ${esc(name)}</h3>
${list.length ? `<div class="lq-ask"><label for="lqr-t">HUD’s figure depends on the town</label><select id="lqr-t" data-town="${fips}"><option value="">Choose a town</option>${list.map((t) => `<option${t === town ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>` : ""}
<div role="status">${r ? `<p><strong>${money(r.rents[2]!)} a month for 2 bedrooms</strong>, with utilities.</p><dl>${SIZES.map((s, i) => `<dt>${s}</dt><dd>${money(r.rents[i]!)}</dd>`).join("")}</dl><p class="soft">One figure covers this whole HUD area: ${esc(r.name)}.</p>` : `<p>Two bedrooms run from <strong>${money(low)}</strong> to <strong>${money(high)}</strong> a month, with utilities.</p>`}</div>
<p class="soft">About 4 in 10 standard rentals cost less than this. HUD sets it for housing aid, so it isn’t an average of today’s ads, and it differs from the Census middle rent above. <a href="${LINK}">HUD Fair Market Rents, ${data.year}</a>, last checked ${day}. This product uses the HUD User Data API but is not endorsed or certified by HUD User.</p></section>`;
}
