// A random order that stays the same for one person, so reloading the page doesn't move the cards (DR-10).
// The seed is a random number kept in this browser. It says nothing about the person and is never sent anywhere.
const KEY = "atlas-order-seed";
let memory = "";

export function orderSeed(): string {
  if (memory) return memory;
  try {
    memory = localStorage.getItem(KEY) ?? "";
  } catch {
    /* Storage can be blocked. The order then holds until the page closes. */
  }
  if (!memory) {
    memory = crypto.randomUUID();
    try {
      localStorage.setItem(KEY, memory);
    } catch {
      /* Same as above. */
    }
  }
  return memory;
}

/** Turns text into an evenly spread number (FNV-1a, then a final mix). */
function spread(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** The same ids in an order that depends only on the seed and the question, not on the order they came in. */
export const steadyOrder = (ids: readonly string[], question: string, seed: string): string[] =>
  ids
    .map((id) => ({ id, n: spread(`${seed}|${question}|${id}`) }))
    .sort((a, b) => a.n - b.n || (a.id < b.id ? -1 : 1))
    .map((x) => x.id);
