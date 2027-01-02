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
  {
    id: "biddeford-parking",
    book: "ME",
    kind: 0,
    title: "Two hours on Main Street",
    place: "Downtown parking in Biddeford",
  },
  {
    id: "franklin-street",
    book: "ME",
    kind: 2,
    title: "The road through the middle",
    place: "Portland’s Franklin Street",
  },
  {
    id: "pittsburgh-strip",
    book: "PA",
    kind: 0,
    title: "Everybody wants the curb",
    place: "Pittsburgh’s Strip District",
  },
  {
    id: "allentown-streets",
    book: "PA",
    kind: 0,
    title: "The same five corners",
    place: "Street safety in Allentown",
  },
  {
    id: "chinatown-stitch",
    book: "PA",
    kind: 1,
    title: "The neighborhood a highway divided",
    place: "Philadelphia’s Chinatown Stitch",
  },
  {
    id: "philly-lots",
    book: "PA",
    kind: 1,
    title: "Twelve empty lots",
    place: "Philadelphia’s vacant land",
  },
  {
    id: "bethlehem-steel",
    book: "PA",
    kind: 2,
    title: "After the furnaces went cold",
    place: "The Bethlehem Steel plant",
  },
  {
    id: "cambridge-mass-ave",
    book: "MA",
    kind: 1,
    title: "Which way will you get there?",
    place: "Cambridge’s Massachusetts Avenue",
  },
  {
    id: "allston-highway",
    book: "MA",
    kind: 2,
    title: "A highway, a river and a bend",
    place: "Boston’s Allston highway project",
  },
  {
    id: "berkeley-street",
    book: "MA",
    kind: 2,
    title: "The building from 1908",
    place: "41 Berkeley Street in Boston",
  },
  {
    id: "downtown-dc",
    book: "DC",
    kind: 0,
    title: "Eleven empty floors",
    place: "Empty offices in downtown D.C.",
  },
  {
    id: "bridge-park",
    book: "DC",
    kind: 2,
    title: "The park that could raise the rent",
    place: "The 11th Street Bridge Park",
  },
  {
    id: "newark-green",
    book: "NJ",
    kind: 0,
    title: "$50,000, and nobody over 23",
    place: "Newark’s Gen Green",
  },
  {
    id: "hoboken-water",
    book: "NJ",
    kind: 1,
    title: "Water from both sides",
    place: "Flood protection in Hoboken",
  },
  {
    id: "blue-acres",
    book: "NJ",
    kind: 2,
    title: "The last house on the street",
    place: "New Jersey’s Blue Acres",
  },
  {
    id: "gandys-beach",
    book: "NJ",
    kind: 2,
    title: "The shore that keeps moving",
    place: "The shoreline at Gandy’s Beach",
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
