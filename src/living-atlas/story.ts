// The story: one day on the pier, told by four people who don't know they've already met. All of it is made up.
import type { PersonId, PieceId } from "./data";
export type Hour = "dusk" | "dawn" | "morning" | "noon" | "night";
export type Token = "shell" | "umbrella" | "bell" | "lantern" | "notebook";
export const TOKENS: { id: Token; name: string }[] = [
  { id: "shell", name: "A shell" },
  { id: "umbrella", name: "An umbrella" },
  { id: "bell", name: "A bicycle bell" },
  { id: "lantern", name: "A lantern" },
  { id: "notebook", name: "A notebook" },
];
export const OPENING: { hour: Hour; title: string; text: string }[] = [
  {
    hour: "dusk",
    title: "The last ferry left on a Sunday in October.",
    text: "Nobody took down the timetable.",
  },
  {
    hour: "noon",
    title: "That was years ago. People still come.",
    text: "Some work here. Some sit. A few just stand at the end and look at the water.",
  },
  {
    hour: "morning",
    title: "Now the pier has to become something.",
    text: "Five people were asked, and each was told to leave one thing on the bench. Four parcels are here already. They stay wrapped until you’ve answered. What do you leave?",
  },
];
export const DAY: { id: PersonId; hour: Hour; time: string; thing: string; lines: string[] }[] = [
  {
    id: "deckhand",
    hour: "dawn",
    time: "5:10 in the morning",
    thing: "A coil of rope",
    lines: [
      "We tie up in the dark. Somebody up there leaves a light on, and it’s how I find the ladder.",
      "I lost a glove this morning. In January you feel that.",
      "Someone was already standing at the end of the pier.",
    ],
  },
  {
    id: "neighbor",
    hour: "morning",
    time: "7:40 in the morning",
    thing: "A dog’s leash",
    lines: [
      "The dog found a work glove, soaked through. I hung it on the rail to dry.",
      "Thirty years I’ve walked out here. You get into the habit of picking things up.",
      "There was someone at the end, looking out. I nodded. They nodded.",
    ],
  },
  {
    id: "cafe",
    hour: "noon",
    time: "1:15 in the afternoon",
    thing: "A coffee cup",
    lines: [
      "Somebody came in, counted their coins twice and asked for tap water. I said I’d made too much soup. I hadn’t.",
      "I leave the front light on all night. It costs me, and I couldn’t tell you who it’s for.",
      "Through the window I could see someone at the end of the pier.",
    ],
  },
  {
    id: "renter",
    hour: "night",
    time: "11:20 at night",
    thing: "A house key",
    lines: [
      "I read the letter about my lease on the bench. A café had given me soup they’d made too much of. First hot thing all day.",
      "There was a glove on the rail, nearly dry. I dropped it on the deck of the only boat in.",
      "I wasn’t the only one out there. Someone was standing at the end.",
    ],
  },
];
export const CLUES: {
  ask: string;
  who: PersonId;
  threads: [string, string, string][];
  told: string;
}[] = [
  {
    ask: "Who leaves the light on?",
    who: "cafe",
    threads: [["cafe", "deckhand", "light"]],
    told: "The café owner pays for it every night. The deckhand climbs the ladder by it every morning.",
  },
  {
    ask: "Whose glove was it?",
    who: "deckhand",
    threads: [
      ["neighbor", "renter", "glove"],
      ["renter", "deckhand", "glove"],
    ],
    told: "The deckhand lost it, the neighbor dried it and the renter brought it back. None of them saw the others.",
  },
  {
    ask: "Who got the soup?",
    who: "renter",
    threads: [["cafe", "renter", "soup"]],
    told: "The renter still thinks it was a mistake.",
  },
];
/** One year later, if this set of ideas were built. A story, not a forecast. */
export function later(who: PersonId, set: PieceId[]): string {
  const has = (p: PieceId) => set.includes(p);
  if (who === "deckhand")
    return has("dock")
      ? "We unload under the crane now. The café light is still on. I know whose it is."
      : "I drive forty minutes to another harbor. I still look for the light.";
  if (who === "neighbor")
    return has("path")
      ? "The dog knows every plank of the new path. We say good morning to more people than we used to."
      : "There’s a fence where we used to turn round. The dog stops there anyway.";
  if (who === "cafe")
    return has("shops")
      ? "I’ve got neighbors with awnings now. We’re all open in February."
      : has("homes") || has("path")
        ? "The soup sells out. I’ve started making too much on purpose."
        : "It was quiet again by November. I let someone go.";
  return has("homes") && has("locals")
    ? "That’s my window, with the lamp in it. I can see the bench from bed."
    : has("homes")
      ? "There are lights in the new windows. I put my name down. So did everyone else."
      : "I moved inland in April. I still have the key. I don’t know why.";
}
