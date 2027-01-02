import type { Scenario } from "../story";

// Maine. Facts are documented and sourced. Towns, people, words and numbers outside `real` are made up (CON-04).

const stadium: Scenario = {
  id: "portland-stadium",
  town: "Port Maren",
  title: "The last working waterfront",
  sub: "Who gets to shape a harbor when its work is changing?",
  tale: [
    "Your family has worked on this waterfront for three generations. Coalhouse Point is the last big piece of it that still belongs to ships.",
    "Now a soccer club wants to build a stadium there. It could bring visitors, jobs and money to an old pier. It could also crowd out the trade your family lives on.",
    "The city council will decide after it has heard from people like you. Say what you think first. Then find out what the others at the table need.",
  ],
  question: "What should happen at Coalhouse Point?",
  worry: "What worries you about changing the point?",
  room: { has: "The point has room for", on: "on the point" },
  lead: "A point with",
  backdrop: "harbor",
  before: ["crane", "coldstore", "boatyard"],
  needs: [
    { id: "work", name: "Steady work on the water" },
    { id: "pier", name: "A pier that boats can always reach" },
    { id: "visit", name: "A waterfront everyone can visit" },
    { id: "fix", name: "Money to fix what is falling apart" },
  ],
  plans: [
    {
      id: "a",
      letter: "A",
      name: "Protect industrial land",
      does: "Keep the whole point for cargo, tugboats and fishing gear.",
      helps: "Dock crews, tug crews and fishing boats",
      costs: "No stadium here, and empty sheds may stay empty",
      parts: [
        {
          id: "a1",
          name: "A repaired cargo pier",
          say: "a repaired cargo pier",
          art: "crane",
          needs: ["pier", "fix"],
        },
        {
          id: "a2",
          name: "Cold storage for the catch",
          say: "cold storage for the catch",
          art: "coldstore",
          needs: ["work"],
        },
        {
          id: "a3",
          name: "A road only for dock trucks",
          say: "a road only for dock trucks",
          art: "truck",
          needs: ["pier"],
        },
      ],
    },
    {
      id: "b",
      letter: "B",
      name: "Develop the stadium",
      does: "Build a big stadium with shops and a path to the water.",
      helps: "Fans, nearby shops and building crews",
      costs: "Dock land is gone for good, and game days jam the road",
      parts: [
        {
          id: "b1",
          name: "A full-size soccer stadium",
          say: "a full-size soccer stadium",
          art: "stadium",
          needs: ["visit"],
        },
        {
          id: "b2",
          name: "A public path to the water",
          say: "a public path to the water",
          art: "trail",
          needs: ["visit"],
        },
        {
          id: "b3",
          name: "A yearly payment to repair the pier",
          say: "a yearly payment to repair the pier",
          art: "fund",
          needs: ["fix"],
        },
      ],
    },
    {
      id: "c",
      letter: "C",
      name: "Permit shared use, with conditions",
      does: "Allow a smaller stadium, if the pier keeps working by set rules.",
      helps: "Boats and clubs that can share the space",
      costs: "Each side gets less room and has to trust the rules",
      parts: [
        {
          id: "c1",
          name: "Dock hours written into law",
          say: "dock hours written into law",
          art: "rules",
          needs: ["pier", "work"],
        },
        {
          id: "c2",
          name: "A small field away from the pier",
          say: "a small field away from the pier",
          art: "field",
          needs: ["visit"],
        },
        {
          id: "c3",
          name: "Paid training for dock jobs",
          say: "paid training for dock jobs",
          art: "training",
          needs: ["work"],
        },
      ],
    },
  ],
  people: [
    {
      id: "docker",
      name: "the dock worker",
      order: ["a", "c", "b"],
      says: "My father unloaded ships here, and so do I. Put seats on a pier and no ship comes back.",
      needs: ["work", "pier"],
      worry: {
        plan: "b",
        need: "pier",
        says: "By the second season, fans will complain about our noise. We’ll be the ones who move.",
      },
    },
    {
      id: "cafe",
      name: "the café owner",
      order: ["b", "c", "a"],
      says: "I open at five for the boats and close at two, because nobody else comes. A full stadium would keep my lights on.",
      needs: ["visit", "work"],
      worry: {
        plan: "a",
        need: "visit",
        says: "If nothing changes, I sell breakfast to fewer boats every year.",
      },
    },
    {
      id: "tug",
      name: "the tugboat captain",
      order: ["c", "a", "b"],
      says: "I love the team. I also need deep water, and a place to tie up at three in the morning.",
      needs: ["pier", "fix"],
      worry: {
        plan: "b",
        need: "fix",
        says: "Promises about the pier are easy until the first storm bill arrives.",
      },
    },
    {
      id: "coach",
      name: "the youth coach",
      order: ["b", "a", "c"],
      says: "My players take two buses to a borrowed field. Most of them have never touched this harbor.",
      needs: ["visit", "fix"],
      worry: {
        plan: "c",
        need: "visit",
        says: "A bit of everything could mean a field too small and a gate that is always locked.",
      },
    },
  ],
  thoughts: [
    {
      id: "t1",
      says: "Once a working pier is gone, it doesn’t come back.",
      need: "pier",
      ratings: { docker: 5, cafe: 4, tug: 5, coach: 3 },
    },
    {
      id: "t2",
      says: "Children from every part of town should get to the water.",
      need: "visit",
      ratings: { docker: 4, cafe: 4, tug: 4, coach: 5 },
    },
    {
      id: "t3",
      says: "Young people should be able to earn a living here.",
      need: "work",
      ratings: { docker: 5, cafe: 5, tug: 4, coach: 4 },
    },
    {
      id: "t4",
      says: "Somebody has to pay for the pier before it falls in.",
      need: "fix",
      ratings: { docker: 4, cafe: 3, tug: 5, coach: 4 },
    },
    {
      id: "t5",
      says: "Game-day traffic will block the road to the docks.",
      need: "pier",
      ratings: { docker: 5, cafe: 2, tug: 4, coach: 1 },
    },
    {
      id: "t6",
      says: "Only a stadium will bring new money here.",
      need: null,
      ratings: { docker: 1, cafe: 5, tug: 2, coach: 4 },
    },
    {
      id: "t7",
      says: "Leave the point exactly as it is.",
      need: null,
      ratings: { docker: 4, cafe: 1, tug: 2, coach: 1 },
    },
  ],
  chapter: {
    real: {
      place: "Cassidy Point in Portland, Maine",
      about:
        "A soccer club wants to build a stadium on the city’s industrial waterfront. The land is in a zone kept for port uses, so the city would have to change the zoning.",
      stands: {
        says: "Not decided. On December 8, 2026, the Planning Board voted 4 to 3 to recommend against the change. The City Council has the final say.",
        from: {
          title: "WGME, December 2026",
          url: "https://wgme.com/news/local/portland-planning-board-recommends-rejecting-50m-soccer-stadium-cassidy-point-maine-sports-maine",
        },
      },
      facts: [
        {
          says: "The Hearts of Pine club proposed a $50 million stadium for 9,000 to 11,000 people. A union for about 70 dock workers said losing the land could change the working waterfront for good. The Maine Port Authority’s board liked the idea of a stadium but wanted waterfront facilities kept for marine use.",
          from: {
            title: "Central Maine, August 2026",
            url: "https://www.centralmaine.com/2026/08/18/waterfront-workers-port-authority-question-zone-change-needed-for-hearts-of-pine-stadium/",
          },
        },
        {
          says: "The city’s own count found that space for marine uses on the central waterfront fell by 8% between 2012 and 2018. Fourteen of the piers there are privately owned.",
          from: {
            title: "Portland Press Herald, January 2019",
            url: "https://www.pressherald.com/2019/01/03/report-shows-8-percent-drop-in-space-for-marine-use-on-portland-waterfront/",
          },
        },
        {
          says: "The club says a tugboat company would buy the 600-foot pier and keep it working, and that the public would get trails to the water. It expects the council to vote in January or February 2027.",
          from: {
            title: "Hearts of Pine, the club’s own page",
            url: "https://www.heartsofpine.com/cassidypoint/",
          },
        },
      ],
      checked: "January 1, 2027",
    },
    chair: {
      who: "A young commercial fisherman",
      says: "They bought a first boat last year. They need a place to land a catch for the next forty years.",
    },
    split: {
      kind: "land",
      title: "Now draw the point",
      intro:
        "You ranked whole plans. Land can be shared, so try it. Coalhouse Point has 12 acres, and each plot is one.",
      pieces: 12,
      size: 1,
      asks: [
        { who: "the dock worker", plan: "a", pieces: 5 },
        { who: "the youth coach", plan: "b", pieces: 5 },
        { who: "the tugboat captain", plan: "c", pieces: 4 },
      ],
    },
    mix: "A stadium deal that protects the way to the docks, sets working hours in law and pays into pier repairs every year.",
    next: {
      id: "rfk-campus",
      says: [
        "You just weighed new development against the lives people already have beside a harbor.",
        "Washington, D.C. faces a related question, across 180 acres beside a river.",
      ],
    },
  },
};

export default [stadium];
