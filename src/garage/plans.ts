// The one real decision on this page. Figures were last checked on the date below (CON-02).
export const CHECKED = "December 29, 2026";
export const SOURCES = {
  herald:
    "https://www.pressherald.com/2026/12/11/biddeford-parking-garage-subscription-rates-could-increase-next-year/",
  bay: "https://sacobaynews.com/monthly-rates-at-biddeford-parking-garage-could-increase.htm",
  city: "https://www.biddefordmaine.org/2913/Pearl-Street-Parking-Garage",
};

export type Plan = {
  id: string;
  name: string;
  does: string;
  helps?: string;
  costs?: string;
  tag: string;
  /** Monthly price for each pass in PASSES, now and, if there is a second step, later. */
  prices?: number[][];
};

export const PASSES = [
  { name: "Nights and weekends", now: 35, proposed: 45 },
  { name: "Weekdays", now: 50, proposed: 65 },
  { name: "24/7, any space", now: 65, proposed: 95 },
  { name: "24/7, reserved space", now: 135, proposed: 250 },
];

export const PLANS: Plan[] = [
  {
    id: "proposed",
    name: "The proposed prices",
    does: "A 24/7 pass goes from $65 to $95. A reserved space goes from $135 to $250.",
    helps: "The city, which pays when the garage earns too little",
    costs: "Pass holders pay more each month",
    tag: "Real proposal",
    prices: PASSES.map((p) => [p.proposed]),
  },
  {
    id: "keep",
    name: "Keep today’s prices",
    does: "A 24/7 pass stays $65. A reserved space stays $135.",
    helps: "Pass holders, whose bill stays the same",
    costs: "The city keeps making payments",
    tag: "What happens without a change",
    prices: PASSES.map((p) => [p.now]),
  },
  {
    id: "steps",
    name: "Raise prices in two steps",
    does: "A 24/7 pass goes to $80, then $95 a year later. A reserved space goes to $190, then $250.",
    helps: "Pass holders, who get a year to plan",
    costs: "The city waits longer to save",
    tag: "Draft for discussion, not a city plan",
    prices: [
      [40, 45],
      [58, 65],
      [80, 95],
      [190, 250],
    ],
  },
];

export const ROLES = [
  { id: "rent", name: "Downtown renter", says: "I rent downtown" },
  { id: "pass", name: "Pass holder", says: "I hold a garage pass" },
  { id: "shop", name: "Business owner", says: "I run a business downtown" },
  { id: "work", name: "Downtown worker", says: "I work downtown" },
  { id: "tax", name: "Taxpayer", says: "I pay Biddeford taxes" },
];
