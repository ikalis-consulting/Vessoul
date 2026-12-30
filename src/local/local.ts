// Local facts for the Atlas map. No network calls: everything here runs in the browser.
import data from "./county-data.json";
import shapes from "./county-shapes.json";

export type Key = "rent" | "value" | "income" | "people" | "burden" | "offline" | "older" | "seasonal" | "empty";
export type Fact = { key: Key; text: string; change: string; numbers: number[] };
export type Draft = { q: string; options: [string, string, string]; why: string };

// [latest value, margin of error, earlier value, change: 1 up, -1 down, 0 too close to tell]
type Row = [number, number, number, number];
const rows = data.counties as unknown as Record<string, Partial<Record<Key, Row>>>;
const shape = shapes as unknown as Record<string, { n: string; p: number[][][] }>;
const STATE: Record<string, string> = { "23": "Maine", "25": "Massachusetts", "34": "New Jersey", "42": "Pennsylvania", "11": "Washington, D.C." };

export const NOW = data.now;
export const THEN = data.then;
export const SOURCE = `US Census Bureau, American Community Survey, ${NOW} compared with ${THEN}. Dollar amounts are in ${data.dollars} dollars.`;
export const isCounty = (fips: string) => fips in rows;
export const stateName = (fips: string) => STATE[fips.slice(0, 2)] ?? "";
export const placeName = (fips: string) => (fips === "11001" ? "Washington, D.C." : `${shape[fips]?.n ?? ""} County`);
/** Newer population figure from the supplied 2020 to 2024 Census series. */
export const population = (fips: string) => rows[fips]?.people?.[0];

const money = (n: number) => "$" + n.toLocaleString("en-US");
const pct = (n: number) => n + "%";
const LABEL: Record<Key, { say: (v: string) => string; show: (n: number) => string }> = {
  rent: { say: (v) => `The middle rent, with utilities, is ${v} a month.`, show: money },
  value: { say: (v) => `The middle home value is ${v}.`, show: money },
  income: { say: (v) => `The middle household income is ${v} a year.`, show: money },
  people: { say: (v) => `${v} people live here.`, show: (n) => n.toLocaleString("en-US") },
  burden: { say: (v) => `${v} of renting households spend 30% or more of their income on rent.`, show: pct },
  offline: { say: (v) => `${v} of households have no internet at home.`, show: pct },
  older: { say: (v) => `${v} of households include someone aged 65 or older.`, show: pct },
  seasonal: { say: (v) => `${v} of homes are used only part of the year.`, show: pct },
  empty: { say: (v) => `${v} of homes are empty and not seasonal.`, show: pct },
};
const KEYS = Object.keys(LABEL) as Key[];

const peers = (fips: string) => {
  const same = Object.keys(rows).filter((f) => f.slice(0, 2) === fips.slice(0, 2));
  return same.length > 3 ? same : Object.keys(rows);
};
/** 1 means the highest of the counties it is compared with. */
export const rank = (fips: string, key: Key) => {
  const mine = rows[fips]?.[key]?.[0] ?? 0;
  const all = peers(fips);
  return { place: 1 + all.filter((f) => (rows[f]?.[key]?.[0] ?? 0) > mine).length, of: all.length };
};

export function facts(fips: string): Fact[] {
  return KEYS.flatMap((key) => {
    const r = rows[fips]?.[key];
    if (!r) return [];
    const { say, show } = LABEL[key];
    const before = show(r[2]);
    const real = show === money ? ", after inflation" : "";
    const change = r[3] === 0 ? `It was ${before} in ${THEN}${real}. The difference is too small to call a change.` : `${r[3] > 0 ? "Up" : "Down"} from ${before} in ${THEN}${real}.`;
    return [{ key, text: say(show(r[0])), change, numbers: [r[0], r[2]] }];
  });
}

const IDEAS: Partial<Record<Key, { when: 1 | -1 | 0; q: (p: string) => string; options: [string, string, string] }>> = {
  burden: { when: 0, q: (p) => `How should ${p} help people keep up with rent?`, options: ["Allow more homes to be built", "Help renters pay for longer", "Keep some homes at lower rents"] },
  offline: { when: 0, q: (p) => `How should ${p} get the last homes online?`, options: ["Build lines to the homes left out", "Help households pay the bill", "Open more free places to connect"] },
  older: { when: 0, q: (p) => `How should ${p} help older people stay at home?`, options: ["Bring more care to people's homes", "Pay for ramps, rails and repairs", "Run more rides to town and doctors"] },
  seasonal: { when: 0, q: (p) => `How should ${p} balance seasonal and year-round homes?`, options: ["Limit new short-term rentals", "Reward owners who rent all year", "Build homes for local workers"] },
  empty: { when: 0, q: (p) => `What should happen to empty homes in ${p}?`, options: ["Help owners repair and rent them", "Sell them to first-time buyers", "Clear the unsafe ones for new uses"] },
  value: { when: 1, q: (p) => `How should ${p} respond to rising home prices?`, options: ["Allow smaller homes and lots", "Help first-time buyers", "Ease taxes for long-time owners"] },
  people: { when: -1, q: (p) => `What should ${p} do as its population shrinks?`, options: ["Attract new workers and families", "Share services with neighbors", "Put money into fewer, stronger centers"] },
};

/** Three starter questions, chosen by what stands out here. Works signed out and without AI. */
export function starters(fips: string): Draft[] {
  if (!isCounty(fips)) return [];
  const all = facts(fips);
  return (Object.keys(IDEAS) as Key[])
    .filter((k) => {
      const r = rows[fips]?.[k];
      if (!r || r[1] > 0.3 * r[0]) return false; // too uncertain to build a question on
      if (k === "people") return r[0] < 0.97 * r[2]; // a real drop, not a wobble
      return IDEAS[k]!.when === 0 || r[3] === IDEAS[k]!.when;
    })
    .map((k) => {
      const { place, of } = rank(fips, k);
      const bad = k === "people" ? 0.6 : 1 - (place - 1) / of;
      return { k, score: bad + (rows[fips]![k]![3] === 1 ? 0.25 : 0) };
    })
    .sort((a, b) => b.score - a.score || a.k.localeCompare(b.k))
    .slice(0, 3)
    .map(({ k }) => {
      const f = all.find((x) => x.key === k)!;
      return { q: IDEAS[k]!.q(placeName(fips)), options: IDEAS[k]!.options, why: `${f.text} ${f.change}` };
    });
}

const inside = (x: number, y: number, ring: number[]) => {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [ring[i]!, ring[i + 1]!, ring[j]!, ring[j + 1]!];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
/** Finds the county for a point. The point never leaves the device. "near" means just outside, such as on a pier. */
export function countyAt(lat: number, lon: number): { fips: string; near: boolean } | null {
  for (const [fips, s] of Object.entries(shape))
    if (s.p.some((poly) => inside(lon, lat, poly[0]!) && !poly.slice(1).some((hole) => inside(lon, lat, hole)))) return { fips, near: false };
  let best = { fips: "", km: 3 };
  for (const [fips, s] of Object.entries(shape))
    for (const poly of s.p)
      for (const ring of poly)
        for (let i = 0; i < ring.length; i += 2) {
          const km = Math.hypot((ring[i]! - lon) * 111 * Math.cos((lat * Math.PI) / 180), (ring[i + 1]! - lat) * 111);
          if (km < best.km) best = { fips, km };
        }
  return best.fips ? { fips: best.fips, near: true } : null;
}

export type Found = { ok: true; fips: string; note: string } | { ok: false; note: string };
/** Call only from a button press. */
export function findMe(): Promise<Found> {
  const fail = (note: string): Found => ({ ok: false, note });
  if (!("geolocation" in navigator)) return Promise.resolve(fail("This browser can't share a location. Choose a county from the list."));
  return new Promise((done) =>
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const c = countyAt(p.coords.latitude, p.coords.longitude);
        if (!c) return done(fail("You seem to be outside the five places on this map. Choose a county from the list."));
        done({ ok: true, fips: c.fips, note: `${c.near ? "The closest county is" : "You seem to be in"} ${placeName(c.fips)}. If that's wrong, choose another from the list.` });
      },
      (e) => done(fail(e.code === 1 ? "Location is turned off for this site. Choose a county from the list." : "Your location couldn't be found. Choose a county from the list.")),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    ),
  );
}
