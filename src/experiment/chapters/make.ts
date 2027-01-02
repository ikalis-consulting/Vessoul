import type { Person, Plan, Thought } from "../story";

// Short ways to write a chapter down. They only build the plain data in story.ts.

/** “A late bus home” reads as “a late bus home” in the middle of a sentence. */
const middle = (name: string) => name.charAt(0).toLowerCase() + name.slice(1);

type PartRow = [name: string, art: string, needs: string];
/** Option A gets the id “a” and parts a1, a2 and a3. */
export const option = (
  letter: "A" | "B" | "C",
  name: string,
  words: Pick<Plan, "does" | "helps" | "costs">,
  parts: PartRow[],
): Plan => ({
  id: letter.toLowerCase(),
  letter,
  name,
  ...words,
  parts: parts.map(([name, art, needs], i) => ({
    id: `${letter.toLowerCase()}${i + 1}`,
    name,
    say: middle(name),
    art,
    needs: needs.split(" "),
  })),
});

/** `order` is “bac”, first choice to last. The worry is always about the last one. */
export const person = (
  id: string,
  name: string,
  order: string,
  needs: string,
  says: string,
  worry: [need: string, says: string],
): Person => ({
  id,
  name,
  order: [...order],
  says,
  needs: needs.split(" "),
  worry: { plan: order.slice(-1), need: worry[0], says: worry[1] },
});

/** `marks` is “5342”: how important each person found it, in the order the people are listed. */
export const thoughts = (
  people: Person[],
  rows: [says: string, need: string | null, marks: string][],
): Thought[] =>
  rows.map(([says, need, marks], i) => ({
    id: `t${i + 1}`,
    says,
    need,
    ratings: Object.fromEntries(people.map((p, at) => [p.id, Number(marks[at])])),
  }));
