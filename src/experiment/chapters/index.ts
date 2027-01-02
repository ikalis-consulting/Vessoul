import { chapterOf, type Book } from "../shelf";
import type { Scenario } from "../story";

// One file for each book, so opening a chapter loads only its own region.
const BOOKS: Record<Book, () => Promise<{ default: Scenario[] }>> = {
  ME: () => import("./me"),
  PA: () => import("./pa"),
  MA: () => import("./ma"),
  DC: () => import("./dc"),
  NJ: () => import("./nj"),
};
export async function loadChapter(id: string): Promise<Scenario | undefined> {
  const entry = chapterOf(id);
  return entry && (await BOOKS[entry.book]()).default.find((s) => s.id === id);
}
