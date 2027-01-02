import type { Person, Scenario } from "../story";
import { option, person, thoughts } from "./make";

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

const mill: Person[] = [
  person(
    "tenant",
    "the night baker",
    "acb",
    "home fair",
    "I get home at four in the morning. If I can’t park, I walk nine blocks in the snow.",
    ["home", "Two-hour limits don’t help someone who has to sleep eight hours."],
  ),
  person(
    "shop",
    "the bookshop owner",
    "bca",
    "shop simple",
    "If the spaces out front stay full all day, people drive past my window and keep going.",
    ["shop", "If residents hold every space, where does a customer stop for ten minutes?"],
  ),
  person(
    "cook",
    "the line cook",
    "cab",
    "fair home",
    "My shift starts at two and ends at eleven. Every two hours I run out to move my car.",
    ["fair", "A two-hour limit was not written by someone who works a nine-hour shift."],
  ),
  person(
    "clerk",
    "the parking clerk",
    "bca",
    "simple shop",
    "I spend my day explaining signs. People aren’t breaking the rules. They can’t read them.",
    ["simple", "Permits mean zones, and zones mean more signs. I’ve seen how that goes."],
  ),
];
const parking: Scenario = {
  id: "biddeford-parking",
  town: "Spindle Falls",
  title: "Two hours on Main Street",
  sub: "Who should the nearest parking space be for?",
  tale: [
    "The old mills in Spindle Falls are full again. People live upstairs, cook downstairs and come in from three towns for dinner.",
    "Everyone arrives by car, and the cars don’t arrive at the same time. The town has 200 spaces downtown and can’t build more this year.",
    "The council has three ideas. You live here too. Say what you think first. Then find out who is circling the block at six o’clock.",
  ],
  question: "How should downtown parking be shared?",
  worry: "What worries you about parking downtown?",
  room: { has: "The rules have room for", on: "in the rules" },
  lead: "Parking with",
  backdrop: "street",
  before: ["shops", "parking", "homes"],
  needs: [
    { id: "home", name: "A space near home at night" },
    { id: "shop", name: "Room for a quick stop" },
    { id: "fair", name: "Something workers can afford" },
    { id: "simple", name: "Rules people can understand" },
  ],
  plans: [
    option(
      "A",
      "Residential permits",
      {
        does: "Keep some streets for people who live there, with one permit each.",
        helps: "Renters with no driveway of their own",
        costs: "Visitors and workers lose those spaces",
      },
      [
        ["One permit for each home", "key", "home"],
        ["A few streets for residents after 6 PM", "homes", "home"],
        ["A guest pass for family", "rules", "home simple"],
      ],
    ),
    option(
      "B",
      "Short-term parking",
      {
        does: "Keep the two-hour limit on the main streets, and check it.",
        helps: "Shops, and people on a quick errand",
        costs: "Workers and residents have to move",
      },
      [
        ["Two-hour spaces by the shops", "shops", "shop"],
        ["Ten-minute spots for pickups", "hours", "shop"],
        ["One clear sign on every block", "parking", "simple"],
      ],
    ),
    option(
      "C",
      "Flexible pricing and sharing",
      {
        does: "Change the price by the hour, and open private lots at night.",
        helps: "Anyone who can come at a quieter time",
        costs: "Prices change, and lot owners must agree",
      },
      [
        ["Cheap garage passes for shift workers", "workshops", "fair"],
        ["A bank lot that opens to everyone at night", "parking", "home fair"],
        ["Lower prices in quiet hours", "fund", "fair shop"],
      ],
    ),
  ],
  people: mill,
  thoughts: thoughts(mill, [
    ["Nobody should lose sleep over a parking space.", "home", "5454"],
    ["A customer who can’t stop is a customer who doesn’t come back.", "shop", "2525"],
    ["People who work downtown should be able to park downtown.", "fair", "4354"],
    ["I want to know the rule without getting out of the car.", "simple", "4545"],
    ["Parking should be free, always.", null, "4142"],
    ["If you live here, you should come first.", "home", "5121"],
    ["Ask people to walk five more minutes.", null, "1324"],
  ]),
  chapter: {
    real: {
      place: "downtown Biddeford, Maine",
      about:
        "Biddeford’s old mill district has filled with homes, shops and restaurants. Residents, workers and visitors share free street parking, city lots and one large garage.",
      stands: {
        says: "Not settled when last reported, on December 3, 2026. The city proposed raising the monthly garage price from $65 to $95, and a reserved space from $135 to $250. The City Council has to approve it.",
        from: {
          title: "Saco Bay News, December 2026",
          url: "https://sacobaynews.com/monthly-rates-at-biddeford-parking-garage-could-increase.htm",
        },
      },
      facts: [
        {
          says: "The garage has 644 spaces. Most street parking downtown is free, with a two-hour limit from 8 AM to 6 PM.",
          from: {
            title: "City of Biddeford, parking questions",
            url: "https://www.biddefordmaine.org/m/faq?cat=59",
          },
        },
        {
          says: "In the city’s lots, a permit for any time costs $65 a month. Nights and weekends cost $35. Without a permit, parking there is $2 an hour.",
          from: {
            title: "City of Biddeford, mill district parking",
            url: "https://www.biddefordmaine.org/2265/Downtown-Mill-District-Parking",
          },
        },
        {
          says: "The city has paid between $130,000 and $217,000 toward the garage every six months since July 2021. One councilor said a higher price would be hard on renters.",
          from: {
            title: "Saco Bay News, December 2026",
            url: "https://sacobaynews.com/monthly-rates-at-biddeford-parking-garage-could-increase.htm",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A caregiver who visits at all hours",
      says: "They look after three people downtown. No permit covers them, and two hours is never enough.",
    },
    look: {
      kind: "day",
      title: "Watch one day go by",
      intro:
        "Move through the hours in Spindle Falls. The same spaces are wanted by different people at different times.",
      room: 200,
      who: ["Residents", "Workers", "Visitors"],
      hours: [
        { at: "6 AM", cars: [120, 10, 5] },
        { at: "9 AM", cars: [60, 95, 25] },
        { at: "Noon", cars: [45, 100, 75] },
        { at: "3 PM", cars: [50, 95, 45] },
        { at: "6 PM", cars: [105, 25, 95] },
        { at: "9 PM", cars: [130, 15, 70] },
        { at: "Midnight", cars: [140, 5, 10] },
      ],
    },
    mix: "Two-hour spaces by day, resident streets at night, and cheap passes for shift workers in a garage that is half empty.",
    next: {
      id: "pittsburgh-strip",
      says: [
        "You just decided who the curb is for, hour by hour.",
        "In Pittsburgh, the same strip of street was wanted for parking, for deliveries and for bikes.",
      ],
    },
  },
};

const wren: Person[] = [
  person(
    "driver",
    "the ambulance driver",
    "acb",
    "quick safe",
    "I have four minutes to get across town. I need to know this road won’t be stuck when it matters.",
    ["quick", "Fewer lanes look lovely on a drawing. I’m the one behind the traffic."],
  ),
  person(
    "elder",
    "the retired teacher",
    "bca",
    "home green",
    "My street used to cross here. They took the houses in the sixties, and my aunt’s was one of them.",
    ["home", "We’ve kept this road wide for fifty years. What did this side get for it?"],
  ),
  person(
    "student",
    "the high school student",
    "cba",
    "safe home",
    "I cross six lanes to get to class. The light gives me eleven seconds.",
    ["safe", "More room for cars means they go faster. I’m the one on foot."],
  ),
  person(
    "gardener",
    "the tree warden",
    "bca",
    "green quick",
    "The middle of that road has the biggest trees downtown. You can’t plant a fifty-year-old tree.",
    ["green", "Keep the road as it is and nothing new ever grows beside it."],
  ),
];
const franklin: Scenario = {
  id: "franklin-street",
  town: "Wren Harbor",
  title: "The road through the middle",
  sub: "A wide road cut a town in half. What should it become?",
  tale: [
    "In the 1960s, Wren Harbor knocked down a neighborhood to build a fast road to the water. It still works as a road.",
    "It also splits the town. Now the road needs rebuilding anyway, so the town can choose its shape again.",
    "Whatever is built will stand for fifty years. You live here too. Say what you think first. Then hear who crosses it.",
  ],
  question: "What should the road become?",
  worry: "What worries you about changing the road?",
  room: { has: "The street has room for", on: "on the street" },
  lead: "A street with",
  backdrop: "street",
  before: ["trees", "crossing", "truck"],
  needs: [
    { id: "quick", name: "A road that keeps moving" },
    { id: "home", name: "New homes and mended streets" },
    { id: "safe", name: "A safe way across" },
    { id: "green", name: "Big trees and shade" },
  ],
  plans: [
    option(
      "A",
      "Preserve vehicle capacity",
      {
        does: "Keep the lanes and fix the signals, the surface and the drains.",
        helps: "Drivers, bus riders and emergency crews",
        costs: "The two halves of town stay apart",
      },
      [
        ["Signals timed to keep traffic moving", "signal", "quick"],
        ["A lane kept clear for ambulances", "clinic", "quick safe"],
        ["The old trees left where they are", "trees", "green"],
      ],
    ),
    option(
      "B",
      "Reconnect neighborhoods",
      {
        does: "Narrow the road, join the old streets up and build homes beside it.",
        helps: "Neighbors on both sides, and people who need a home",
        costs: "Slower drives, and some old trees are lost",
      },
      [
        ["New homes on the land set free", "homes", "home"],
        ["Two old streets joined up again", "quiet", "home safe"],
        ["A small park where the houses stood", "square", "green"],
      ],
    ),
    option(
      "C",
      "Multimodal boulevard",
      {
        does: "Share the width between cars, buses, bikes and wide sidewalks.",
        helps: "People who walk, ride a bike or take the bus",
        costs: "Nobody gets as much room as they asked for",
      },
      [
        ["A bike path with its own curb", "bike", "safe"],
        ["Short crossings with longer lights", "crossing", "safe"],
        ["A row of new trees on each side", "trees", "green"],
      ],
    ),
  ],
  people: wren,
  thoughts: thoughts(wren, [
    ["A child should be able to cross without running.", "safe", "4554"],
    ["The town owes something to the families who were moved out.", "home", "2542"],
    ["Ambulances can’t wait for a nicer street.", "quick", "5434"],
    ["Cut down a big tree and you wait fifty years for another.", "green", "3445"],
    ["Build as many homes as will fit.", "home", "2441"],
    ["Leave it alone. It works.", "quick", "4112"],
    ["Design it for the people who will be here in 2077.", null, "3454"],
  ]),
  chapter: {
    real: {
      place: "Franklin Street in Portland, Maine",
      about:
        "Franklin Street is a wide road across downtown Portland. The city has planned for years to rebuild it as a narrower street with room for homes, walking and cycling.",
      stands: {
        says: "Approved, but not paid for. On November 16, 2026, the City Council passed the plan without a vote against. Design has $2.5 million. Building it would cost about $44.4 million, which hasn’t been found. Work could run from 2031 to 2033.",
        from: {
          title: "WMTW, November 2026",
          url: "https://www.wmtw.com/article/portland-city-council-approves-franklin-street-redesign-plan/74446172",
        },
      },
      facts: [
        {
          says: "North of Congress Street, the plan keeps two lanes each way. South of it, there would be one each way.",
          from: {
            title: "WMTW, November 2026",
            url: "https://www.wmtw.com/article/portland-city-council-approves-franklin-street-redesign-plan/74446172",
          },
        },
        {
          says: "It would free more than 3.5 acres, enough for 530 to 720 homes. Residents raised concerns about losing trees, about the cost, and about traffic moving to the next street.",
          from: {
            title: "WMTW, November 2026",
            url: "https://www.wmtw.com/article/portland-city-council-approves-franklin-street-redesign-plan/74446172",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "Someone whose family was moved out in the 1960s",
      says: "Their grandparents’ kitchen was where the third lane is now. Nobody has ever asked what they would put there.",
    },
    mix: "A narrower street with a lane that clears for ambulances, the oldest trees kept where they can be, and homes set aside for families who were moved.",
    next: {
      id: "allentown-streets",
      says: [
        "You just planned one street for the next fifty years.",
        "In Allentown, Pennsylvania, the question is which streets to fix first, because people are being hurt on them now.",
      ],
    },
  },
};

export default [parking, stadium, franklin];
