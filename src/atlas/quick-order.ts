// The sums behind Quick Rank: which option has which place, before the order is finished. Pure functions only.

/** One entry for each place, first to last. Null means nobody is there yet. */
export type Slots = (string | null)[];

export const emptySlots = (ids: readonly string[]): Slots => ids.map(() => null);
export const isDone = (slots: Slots): slots is string[] =>
  slots.length > 0 && slots.every((id) => id !== null);

/** What to draw, top to bottom: each placed card at its place, and the rest in the person's own random order (DR-10). */
export function layout(slots: Slots, random: readonly string[]): string[] {
  const waiting = random.filter((id) => !slots.includes(id));
  return slots.map((id) => id ?? waiting.shift()!);
}

/** Gives a card a place. Whatever is there moves over by as little as possible, and the last card left takes the last place. */
export function placeAt(slots: Slots, id: string, at: number, ids: readonly string[]): Slots {
  const next = [...slots];
  const from = next.indexOf(id);
  if (from >= 0) next[from] = null;
  if (next[at] !== null) {
    const gaps = next.flatMap((x, i) => (x === null ? [i] : []));
    const gap =
      from >= 0 ? from : gaps.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
    const step = gap > at ? -1 : 1;
    for (let i = gap; i !== at; i += step) next[i] = next[i + step]!;
  }
  next[at] = id;
  const left = ids.filter((x) => !next.includes(x));
  if (left.length === 1) next[next.indexOf(null)] = left[0]!;
  return next;
}

/** The next free place, for a tap. It never fills in the last card, so that a third tap can't take back what was just placed. */
export function placeNext(slots: Slots, id: string): Slots {
  const at = slots.indexOf(null);
  return at < 0 || slots.includes(id) ? slots : slots.map((x, i) => (i === at ? id : x));
}

export const takeBack = (slots: Slots, id: string): Slots =>
  slots.map((x) => (x === id ? null : x));
