// One plain sentence and one picture for each built-in option, for the Quick Rank cards.
// The sentence says what the option would do. Who it helps and what it costs stay in the catalog. All of them are drafts (CON-06).
type Words = [sentence: string, picture: Picture];

/* Flat drawings in two tones on the book's color: paper shapes with a dark outline. Decoration only, so they are hidden from screen readers. */
const DRAW = {
  money: `<circle cx="26" cy="38" r="14"/><circle cx="42" cy="26" r="14"/><path d="M42 18v16M38 22h6a3 3 0 010 5h-4a3 3 0 000 5h6"/>`,
  house: `<path d="M12 32v22h40V32"/><path d="M6 34L32 12l26 22"/><path d="M27 54V40h10v14"/>`,
  homes: `<path d="M4 54V34l12-10 12 10v20zM24 54V30l12-10 12 10v24z"/><path d="M42 54V36l9-8 9 8v18z"/><path d="M13 54v-9h6v9M33 54v-9h6v9"/>`,
  tower: `<path d="M16 56V10h20v46zM36 56V26h14v30z"/><path d="M22 18h3M28 18h3M22 27h3M28 27h3M22 36h3M28 36h3M41 34h4M41 43h4M23 56v-9h7v9"/>`,
  boat: `<path d="M8 40h48l-7 13H15z"/><path d="M22 40V26h15v14M30 26V10l13 10H30"/><path d="M4 58q7-5 14 0t14 0 14 0 14 0" fill="none"/>`,
  beach: `<path d="M8 30Q12 10 32 10t24 20z"/><path d="M32 10v44M6 54h52" fill="none"/><path d="M40 54l10-12 6 4"/>`,
  dock: `<path d="M8 28h48v8H8z"/><path d="M14 36v18M32 36v18M50 36v18" fill="none"/><path d="M14 28V14h14v14M38 28q0-12 10-12t8 12"/><path d="M4 58q7-5 14 0t14 0 14 0 14 0" fill="none"/>`,
  bus: `<rect x="7" y="16" width="50" height="30" rx="5"/><path d="M7 33h50M24 16v17M41 16v17"/><circle cx="19" cy="47" r="6"/><circle cx="45" cy="47" r="6"/>`,
  train: `<rect x="15" y="8" width="34" height="38" rx="8"/><path d="M15 28h34M32 14v14"/><circle cx="24" cy="37" r="2.500"/><circle cx="40" cy="37" r="2.500"/><path d="M22 46l-8 11M42 46l8 11M18 52h28" fill="none"/>`,
  car: `<path d="M6 42V32l8-3 6-12h22l9 12 7 3v10z"/><path d="M20 29h28M32 17v12"/><circle cx="18" cy="43" r="6"/><circle cx="46" cy="43" r="6"/>`,
  clinic: `<path d="M10 56V18h44v38z"/><path d="M28 24h8v7h7v8h-7v7h-8v-7h-7v-8h7z"/>`,
  screen: `<rect x="6" y="12" width="52" height="34" rx="4"/><circle cx="32" cy="25" r="6"/><path d="M20 42q2-9 12-9t12 9M22 54h20"/>`,
  tools: `<path d="M12 14l8-4 6 6-4 8 26 26-6 6-26-26-8 4-6-6z"/><path d="M42 24l10-12 4 4-11 11"/><path d="M26 42L14 56l-5-5 13-13"/>`,
  people: `<circle cx="18" cy="22" r="8"/><circle cx="46" cy="22" r="8"/><path d="M4 52q0-18 14-18t14 18zM32 52q0-18 14-18t14 18z"/>`,
  table: `<circle cx="32" cy="13" r="6"/><circle cx="11" cy="25" r="6"/><circle cx="53" cy="25" r="6"/><path d="M8 38h48v7H8z"/><path d="M16 45v12M48 45v12" fill="none"/>`,
  tree: `<path d="M29 56V36h6v20z"/><circle cx="32" cy="25" r="17"/><path d="M8 56h48M32 36V24M32 30l7-7" fill="none"/>`,
  factory: `<path d="M6 54V32l14 8v-8l14 8v-8l14 8V12h10v42z"/><path d="M15 46h6M28 46h6M41 46h6"/>`,
  bolt: `<path d="M36 6L14 36h15l-4 22 24-32H33z"/>`,
  school: `<path d="M6 54V30h52v24z"/><path d="M18 30l14-12 14 12M32 18V6l10 4-10 4"/><path d="M27 54V42h10v12M13 38h6M45 38h6"/>`,
  child: `<circle cx="32" cy="18" r="10"/><path d="M18 56q0-24 14-24t14 24z"/><path d="M50 30v26" fill="none"/><path d="M44 12l6-6 6 6-6 18z"/>`,
  signal: `<path d="M29 58V30h6v28z"/><circle cx="32" cy="26" r="5"/><path d="M20 38q-9-12 0-24M44 38q9-12 0-24M12 45q-15-19 0-38M52 45q15-19 0-38" fill="none"/>`,
  paper: `<path d="M14 6h26l10 10v42H14z"/><path d="M40 6v10h10M21 26h22M21 35h22M21 44h14"/>`,
  wall: `<path d="M38 10h18v46H38z"/><path d="M38 25h18M38 40h18M47 10v15M47 40v16"/><path d="M4 32q8-10 16 0t14 0M4 44q8-10 16 0t14 0M4 56q8-10 16 0t14 0" fill="none"/>`,
  pipe: `<path d="M6 16h28a14 14 0 0114 14v12H34V32H6z"/><path d="M30 42h22v7H30zM6 12h7v24H6z"/><path d="M41 53q-4 6 0 6t0-6"/>`,
  cart: `<path d="M14 20h44l-6 22H20z"/><path d="M4 10h7l9 32M24 28h28M33 20v22M44 20v22" fill="none"/><circle cx="25" cy="51" r="5"/><circle cx="46" cy="51" r="5"/>`,
  key: `<circle cx="20" cy="24" r="13"/><circle cx="20" cy="24" r="4"/><path d="M29 33l25 21 4-8-5-4-5 2-2-7-8-4-4-5"/>`,
  clock: `<circle cx="32" cy="32" r="24"/><path d="M32 16v16l11 8" fill="none"/>`,
  shield: `<path d="M32 6l22 8v16q0 18-22 28Q10 48 10 30V14z"/><path d="M21 31l8 8 14-16" fill="none"/>`,
  road: `<path d="M20 8h24l14 48H6z"/><path d="M32 14v8M32 29v9M32 45v9"/>`,
  suitcase: `<rect x="8" y="20" width="48" height="34" rx="5"/><path d="M23 20v-9h18v9M8 35h48M28 31h8v8h-8z"/>`,
  idea: `<path d="M24 46q0-7-5-12-3-4-3-9a16 16 0 0132 0q0 5-3 9-5 5-5 12z"/><path d="M25 52h14M28 58h8M32 46V30M26 25l6 6 6-6"/>`,
};
export type Picture = keyof typeof DRAW;
export const picture = (name: Picture) =>
  `<svg class="qpic" viewBox="0 0 64 64" aria-hidden="true">${DRAW[name]}</svg>`;

const ROOM: Record<string, [Words, Words, Words]> = {
  "pa-1": [
    ["Put more state money into the districts that are furthest behind, sooner.", "school"],
    ["Close the gap a step at a time, on the schedule already set.", "clock"],
    ["Move some of the cost of schools from local property tax to state taxes.", "money"],
  ],
  "pa-2": [
    ["Clean up the land and open it for walking, cycling and wildlife.", "tree"],
    ["Clean up the land and build places to live.", "homes"],
    ["Bring new employers or solar panels to the old sites.", "factory"],
  ],
  "pa-3": [
    ["Pay what it takes to keep a full hospital in town.", "clinic"],
    ["Use small local clinics for everyday care, and video calls for the rest.", "screen"],
    ["Help people travel to larger hospitals farther away.", "bus"],
  ],
  "pa-4": [
    ["Change the rules so one lot can hold more than one home.", "homes"],
    ["Fix the homes that are already there before building new ones.", "tools"],
    ["Keep a set number of homes at prices lower-income households can pay.", "key"],
  ],
  "me-1": [
    ["Keep docks and wharves for the people who fish and land the catch.", "boat"],
    ["Give more of the waterfront to visitors, boating and shops.", "beach"],
    ["Plan the waterfront so fishing and visitors both have room.", "dock"],
  ],
  "me-2": [
    ["Ask the businesses that hire seasonal staff to house them.", "tower"],
    ["Cap how many homes can be rented out by the night.", "suitcase"],
    ["Use land the town owns for homes people live in all year.", "house"],
  ],
  "me-3": [
    ["Offer a ride when someone books one.", "car"],
    ["Send care workers and repair crews to people’s own homes.", "tools"],
    ["Open one place for meals, care and seeing other people.", "table"],
  ],
  "me-4": [
    ["Start with the homes that cannot get online today.", "house"],
    ["Start where each new line connects the most people.", "signal"],
    ["Connect the shared places first, where anyone can go online.", "school"],
  ],
  "ma-1": [
    ["Meet the state’s minimum and change nothing else.", "paper"],
    ["Allow larger buildings within walking distance of a station.", "tower"],
    ["Allow smaller, lower-cost homes in every neighborhood.", "homes"],
  ],
  "ma-2": [
    ["Fix the tracks, trains and buses people already ride.", "tools"],
    ["Make each trip cost less.", "money"],
    ["Run faster, more frequent trains between cities.", "train"],
  ],
  "ma-3": [
    ["Set what each family pays by what it earns.", "money"],
    ["Ask employers to cover part of their workers’ child care.", "suitcase"],
    ["Pay for child care with public money, as with public school.", "school"],
  ],
  "ma-4": [
    ["Plant shade and open up paved ground, starting on the hottest blocks.", "tree"],
    ["Build bigger drains and barriers that hold water back.", "wall"],
    ["Fix up homes so people can stay cool and dry inside.", "house"],
  ],
  "dc-1": [
    ["Bring a large supermarket to the neighborhood.", "cart"],
    ["Help small shops and member-owned stores sell fresh food.", "people"],
    ["Help people pay for delivery and for food at markets.", "money"],
  ],
  "dc-2": [
    ["Give teens places to go and ways to earn after school.", "people"],
    ["Have adults people know along the walk to school and on busy blocks.", "shield"],
    ["Set hours when teens must leave some areas, and send more police there.", "clock"],
  ],
  "dc-3": [
    ["Turn office floors into apartments.", "tower"],
    ["Draw in different kinds of employers to fill the space.", "suitcase"],
    ["Use the space for classes, arts and public services.", "table"],
  ],
  "dc-4": [
    ["Tighten the rules on rent rises and evictions.", "shield"],
    ["Ask new buildings to include more homes at lower prices.", "tower"],
    ["Give renters help to buy the building together.", "key"],
  ],
  "nj-1": [
    ["Build up dunes and walls between the town and the sea.", "wall"],
    ["Lift houses and make them stand up to floods.", "house"],
    ["Offer to buy flood-prone homes from owners who want to go.", "key"],
  ],
  "nj-2": [
    ["Raise fares a little each year, so the budget is steady.", "money"],
    ["Pay for more of the service with a tax on large employers.", "factory"],
    ["Spend first on the lines that carry the most people.", "train"],
  ],
  "nj-3": [
    ["Take money off people’s power bills this year.", "money"],
    ["Add more power plants or solar inside the state.", "bolt"],
    ["Help homes and businesses need less power.", "house"],
  ],
  "nj-4": [
    ["Replace pipes first where lead is most likely to hurt someone.", "child"],
    ["Replace every old pipe on one street, then move to the next.", "road"],
    ["Have the state pay where a town cannot.", "pipe"],
  ],
};
/** The made-up parking question from the guided example. */
const DEMO: Record<string, Words> = {
  "demo-a": ["Let people who live downtown park on the street at night for free.", "house"],
  "demo-b": ["Charge for street parking into the evening, after a free half hour.", "clock"],
  "demo-c": ["Pay for one large building full of new spaces.", "car"],
};
/* Local decisions already have a description, so they need only a picture. */
const BOARD: Record<string, Picture> = {
  "s-1": "key",
  "s-2": "car",
  "s-3": "house",
  "s-6": "boat",
  "s-7": "money",
  "s-8": "people",
  "s-10": "paper",
  "s-11": "clock",
  "s-12": "tree",
  "s-13": "tree",
  "s-14": "boat",
  "s-15": "house",
  "s-16": "suitcase",
  "s-17": "money",
  "s-18": "table",
  "s-19": "paper",
  "s-20": "people",
  "s-21": "bus",
  "s-us-wa": "school",
  "s-us-pa": "school",
  "s-us-co": "bolt",
  "s-us-dc1": "road",
  "s-us-dc2": "road",
  "s-us-ca": "suitcase",
  "s-us-mi": "suitcase",
  "s-us-il": "school",
  "s-us-or": "school",
  "s-us-ma1": "money",
  "s-us-ma2": "money",
  "s-us-nj1": "homes",
  "s-us-nj2": "bolt",
  "s-us-tx": "factory",
};

/** The sentence and picture for one option. Something a person wrote has no sentence here, so none is made up for it. */
export function optionWords(question: string, option: string): { s: string; p: Picture } {
  const at = ["a", "b", "c"].indexOf(option);
  const w = ROOM[question]?.[at as 0 | 1 | 2] ?? DEMO[option];
  return w ? { s: w[0], p: w[1] } : { s: "", p: "idea" };
}
/** The picture for a decision on a Rank board. A question from the books uses the picture of its first option. */
export const boardPicture = (id: string): Picture => BOARD[id] ?? ROOM[id]?.[0][1] ?? "idea";
