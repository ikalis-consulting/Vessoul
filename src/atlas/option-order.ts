// The order the option cards appear in: random for each person, and the same for that person after a reload (DR-10).
// Only a random number is kept, for this browser tab. It says nothing about the person or their answers.
const KEY = "atlas-order";
let memory = "";
const fresh = () => crypto.getRandomValues(new Uint32Array(2)).join("-");

function seed(): string {
  try {
    const kept = sessionStorage.getItem(KEY);
    if (kept) return kept;
    const made = fresh();
    sessionStorage.setItem(KEY, made);
    return made;
  } catch {
    // Storage is blocked. The order then lasts until the page is closed or reloaded.
    return (memory ||= fresh());
  }
}

/** For the next person on a shared device, so they do not inherit the last person's order. */
export function newOptionOrder(): void {
  memory = "";
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing was kept */
  }
}

/** Turns text into an evenly spread number, so no option is favored for an early place. */
function spread(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function optionOrder(question: string, ids: readonly string[], key = seed()): string[] {
  return ids
    .map((id) => ({ id, at: spread(`${key}/${question}/${id}`) }))
    .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1))
    .map((x) => x.id);
}
