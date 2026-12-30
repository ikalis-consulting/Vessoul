// Dates when people can still have a say, shown on the Map page. Checked by hand, so add only what an official or named source says.
// A date with no source doesn't belong here (CON-02). Show dates, never a countdown (DR-08).

type Source = { name: string; url: string };
type Place = {
  body: string;
  /** What is always true: when and where. */
  usual: string;
  /** Dates the source names, as YYYY-MM-DD in local time. */
  dates: { on: string; what: string }[];
  /** How to take part, if a source says. */
  join?: { text: string; url: string };
  source: Source;
};

export const CHECKED = "2026-12-29";

const stated = (month: string, ...days: number[]) =>
  days.map((d) => ({
    on: `2027-${month}-${String(d).padStart(2, "0")}`,
    what: "Council meeting",
  }));

export const PLACES: Record<string, Place> = {
  "42101": {
    body: "Philadelphia City Council",
    usual: "Meetings start at 10 AM in Room 400, City Hall.",
    dates: [
      ...stated("01", 14, 21, 28),
      ...stated("02", 4, 11, 18, 25),
      ...stated("03", 4, 11, 18),
      ...stated("04", 1, 8, 15, 22, 29),
      ...stated("05", 6, 13, 27),
      ...stated("06", 3, 10),
      ...stated("09", 16, 23, 30),
      ...stated("10", 7, 14, 21, 28),
      ...stated("11", 18),
      ...stated("12", 2, 9),
    ],
    join: {
      text: "How to speak at a meeting",
      url: "https://phlcouncil.com/offering-public-comment-at-council-sessions/",
    },
    source: { name: "Philadelphia City Council", url: "https://phlcouncil.com/stated-meetings" },
  },
  "23031": {
    body: "Biddeford City Council",
    usual:
      "It meets on the first and third Tuesday of each month at 6 PM, in the City Hall Council Chambers, 205 Main Street. Dates can move, so check the agenda first.",
    dates: [],
    join: { text: "Agendas", url: "https://biddefordme.portal.civicclerk.com/" },
    source: {
      name: "City of Biddeford",
      url: "https://www.biddefordmaine.org/2437/City-Council",
    },
  },
  "25009": {
    body: "Marblehead Town Meeting",
    usual:
      "Ten registered voters can put an article on the agenda. The January date is from the newspaper. The town’s page only says at least 60 days ahead, so confirm it with the Select Board.",
    dates: [
      { on: "2027-01-22", what: "Signed articles are due by noon" },
      { on: "2027-05-03", what: "Town Meeting, 7 PM" },
    ],
    join: { text: "Town Meeting page", url: "https://marbleheadma.gov/town-meeting" },
    source: {
      name: "Marblehead Independent, November 20, 2026",
      url: "https://www.marbleheadindependent.com/select-board-opens-warrant-for-2027-town-meeting/",
    },
  },
};

const day = (iso: string, weekday = true) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    ...(weekday && { weekday: "long" }),
    month: "long",
    day: "numeric",
    year: "numeric",
  });
/** Today where the map's places are, whatever the reader's own time zone. */
const today = (now: Date) => now.toLocaleDateString("en-CA", { timeZone: "America/New_York" });

/** The next few dates. A date stays up until its day is over. */
export const upcoming = (fips: string, now = new Date(), most = 3) =>
  (PLACES[fips]?.dates ?? []).filter((d) => d.on >= today(now)).slice(0, most);

export function meetingsPanel(fips: string, now = new Date()): string {
  const p = PLACES[fips];
  if (!p) return "";
  const next = upcoming(fips, now);
  return `<section class="lq lq-meet" aria-labelledby="lqm-h"><h3 id="lqm-h">Have your say: ${p.body}</h3>
${next.length ? `<ul>${next.map((d) => `<li><strong>${day(d.on)}</strong>: ${d.what}</li>`).join("")}</ul>` : p.dates.length ? "<p>No later dates are listed yet.</p>" : ""}
<p>${p.usual}${p.join ? ` <a href="${p.join.url}">${p.join.text}</a>` : ""}</p>
<p class="soft">Source: <a href="${p.source.url}">${p.source.name}</a>, last checked ${day(CHECKED, false)}.</p></section>`;
}
