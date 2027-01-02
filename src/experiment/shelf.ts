// The chapters that stand in the regional books: at least three in each. Small on purpose, because the bookshelf loads it on every visit.
// Each chapter's people and plans are in src/experiment/chapters, and load only when someone opens one.

export type Book = "ME" | "PA" | "MA" | "DC" | "NJ";
export type Entry = {
  id: string;
  book: Book;
  kind: 0 | 1 | 2;
  title: string;
  place: string;
};
export const KINDS = [
  "Everyday decisions",
  "Competing interests",
  "Long-term consequences",
] as const;
export const REGIONS: Record<Book, string> = {
  ME: "Maine",
  PA: "Pennsylvania",
  MA: "Massachusetts",
  DC: "Washington, D.C.",
  NJ: "New Jersey",
};

/** `place` is the real question behind a chapter. The town in the chapter is made up (CON-04). */
export const CHAPTERS: Entry[] = [
  {
    id: "portland-stadium",
    book: "ME",
    kind: 1,
    title: "The last working waterfront",
    place: "Portland’s Cassidy Point",
  },
  {
    id: "boston-budget",
    book: "MA",
    kind: 0,
    title: "You have $1 million",
    place: "Boston’s Ideas in Action",
  },
  {
    id: "rfk-campus",
    book: "DC",
    kind: 1,
    title: "180 acres, one city",
    place: "Washington’s RFK campus",
  },
];
export const chapterOf = (id: string) => CHAPTERS.find((c) => c.id === id);
export const chaptersIn = (book: string) =>
  CHAPTERS.filter((c) => c.book === book).sort((a, b) => a.kind - b.kind);
/** “01” for the first chapter in its book. */
export const numberOf = (c: Entry) => String(chaptersIn(c.book).indexOf(c) + 1).padStart(2, "0");
/** “Maine · Chapter 02 · Competing interests”. Null for a scenario that is in no book. */
export function chapterKick(id: string): string | null {
  const c = chapterOf(id);
  return c ? `${REGIONS[c.book]} · Chapter ${numberOf(c)} · ${KINDS[c.kind]}` : null;
}
