// The "Questions that fit here" box on the Map page. Returns HTML because the page is built from strings.
import { meetingsPanel } from "./meetings";
import { rentPanel } from "./rents";
export { pickTown } from "./rents";
import { facts, findMe, placeName, SOURCE, starters, type Draft } from "./local";
export { placeName, population } from "./local";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
type Ai = { busy?: boolean; error?: string | undefined; drafts?: Draft[]; topic?: string };
const ai: Record<string, Ai> = {};
let note = "";
let finding = false;

const list = (fips: string) => ai[fips]?.drafts ?? starters(fips);
/** The draft behind button i, shaped for the "Your question" form. */
export const draftForm = (fips: string, i: number) => {
  const d = list(fips)[i];
  return d ? { q: d.q, o0: d.options[0], o1: d.options[1], o2: d.options[2], f: fips } : { f: fips };
};

export const findRow = () => `<div class="lq-find"><button class="b lit" type="button" data-a="lqfind" ${finding ? "disabled" : ""}>${finding ? "Finding your county…" : "Find my county"}</button>
<p class="soft" role="status">${note ? esc(note) : "Your location stays on this device."}</p></div>`;

export function localPanel(fips: string, signedIn: boolean): string {
  const s = ai[fips] ?? {};
  const name = esc(placeName(fips));
  return `<section class="lq" aria-labelledby="lq-h"><h3 id="lq-h">Questions that fit ${name}</h3>
<p class="soft" role="status">${s.busy ? "Arti is writing three questions…" : s.error ? esc(s.error) : s.drafts ? "Draft by Arti (AI) from the figures below. Check them before you post." : "Ready-made questions, picked by what stands out in the figures below."}</p>
<ol>${list(fips).map((d, i) => `<li><strong>${esc(d.q)}</strong><span class="soft">${esc(d.why)}</span><ul>${d.options.map((o) => `<li>${esc(o)}</li>`).join("")}</ul><button class="b" type="button" data-a="lquse" data-v="${i}" aria-label="Edit and use: ${esc(d.q)}">Edit and use</button></li>`).join("")}</ol>
${signedIn ? `<div class="lq-ask"><label for="lq-t">What matters here? (optional)</label><input id="lq-t" maxlength="200" value="${esc(s.topic ?? "")}" placeholder="School buses, flooding, parking"><button class="b p" type="button" data-a="lqask" ${s.busy ? "disabled" : ""}>Ask Arti for three new ones</button></div>` : `<p class="soft">Sign in to ask Arti for more.</p>`}
<details><summary>What the figures say</summary><ul>${facts(fips).map((f) => `<li>${esc(f.text)} <span class="soft">${esc(f.change)}</span></li>`).join("")}</ul><p class="soft">${esc(SOURCE)} These figures don't say why something changed.</p></details></section>${rentPanel(fips, placeName(fips))}${meetingsPanel(fips)}`;
}

/** Returns the county to select, or nothing. Call draw() whenever the page should show the new state. */
export async function locate(draw: () => void): Promise<string | undefined> {
  finding = true; note = ""; draw();
  const r = await findMe();
  finding = false; note = r.note;
  if (!r.ok) draw();
  return r.ok ? r.fips : undefined;
}

export async function askArti(fips: string, topic: string, token: string, draw: () => void) {
  if (ai[fips]?.busy) return;
  ai[fips] = { ...ai[fips], busy: true, error: undefined, topic }; draw();
  try {
    const r = await fetch("/api/arti-questions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ fips, topic }) });
    const body = await r.json().catch(() => null);
    if (!r.ok || !Array.isArray(body?.drafts)) throw new Error(typeof body?.error === "string" ? body.error : "Arti isn't available right now. The ready-made questions still work.");
    ai[fips] = { drafts: body.drafts, topic };
  } catch (e) {
    ai[fips] = { ...ai[fips], busy: false, error: e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Arti can't be reached right now. The ready-made questions still work." };
  }
  draw();
}
