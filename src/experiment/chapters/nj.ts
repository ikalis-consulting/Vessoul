import type { Person, Scenario } from "../story";
import { option, person, thoughts } from "./make";

// New Jersey. Facts are documented and sourced. Towns, people, words and numbers outside `real` are made up (CON-04).

const young: Person[] = [
  person(
    "runner",
    "the track runner",
    "acb",
    "shade water",
    "There isn’t one tree between my house and school. In June I can feel the street through my shoes.",
    ["shade", "A garden is one lot. I need shade on the whole way home."],
  ),
  person(
    "cook",
    "the girl who cooks for her brothers",
    "bac",
    "food own",
    "The nearest fresh vegetables are two buses away. I’m fifteen. I’ve timed it.",
    ["food", "Cold water is nice. It isn’t dinner."],
  ),
  person(
    "guard",
    "the pool lifeguard",
    "cba",
    "water shade",
    "Two kids passed out at the court last July. The closest tap was locked.",
    ["water", "Those trees will be tall when I’m thirty. It’s hot now."],
  ),
  person(
    "artist",
    "the boy who paints murals",
    "bca",
    "own food",
    "Everything in the park has a sign saying who gave it to us. I want one thing that we made.",
    ["own", "Someone else plants a tree, and someone else looks after it. Where are we in that?"],
  ),
];
const green: Scenario = {
  id: "newark-green",
  town: "Copper Hill",
  title: "$50,000, and nobody over 23",
  sub: "The adults have left the room. What will you do with the money?",
  tale: [
    "Every year, Copper Hill gives $50,000 to its young people to make the city greener. Nobody over 23 gets a say.",
    "Three ideas reached the final round. Together they cost more than there is.",
    "For the next ten minutes, you’re under 23. Say what you think first. Then sit down with four others and see if the money can stretch.",
  ],
  question: "What should the green money pay for?",
  worry: "What worries you about how it gets spent?",
  room: { has: "The budget has room for", on: "in the budget" },
  lead: "A greener Copper Hill with",
  backdrop: "street",
  before: ["homes", "play"],
  needs: [
    { id: "shade", name: "Shade on hot streets" },
    { id: "food", name: "Fresh food nearby" },
    { id: "water", name: "Somewhere to cool down" },
    { id: "own", name: "Something we look after ourselves" },
  ],
  plans: [
    option(
      "A",
      "Tree planting and shade",
      {
        does: "Plant trees along the hottest walk to school.",
        helps: "Everyone who walks there, for decades",
        costs: "Real shade takes ten years to grow",
      },
      [
        ["Trees along the walk to school", "trees", "shade"],
        ["Shade sails at two bus stops", "bus", "shade"],
        ["A paid tree team of teenagers", "training", "own"],
      ],
    ),
    option(
      "B",
      "Community gardens",
      {
        does: "Turn two empty lots into gardens run by young people.",
        helps: "Families who live far from fresh food",
        costs: "It needs hands all summer, every summer",
      },
      [
        ["Raised beds on two lots", "garden", "food own"],
        ["A free vegetable stand on Fridays", "market", "food"],
        ["A garden wall we paint ourselves", "stage", "own"],
      ],
    ),
    option(
      "C",
      "Cooling and water stations",
      {
        does: "Put cold water and mist where people wait and play.",
        helps: "Anyone outside on the hottest days",
        costs: "Pipes need repair, and winter shuts them off",
      },
      [
        ["Cold water taps by the courts", "cool", "water"],
        ["A mist arch at the playground", "play", "water"],
        ["A cool room open until nine", "hall", "water shade"],
      ],
    ),
  ],
  people: young,
  thoughts: thoughts(young, [
    ["It gets hotter every year. Start with that.", "shade", "5354"],
    ["Pick something that still works in five years.", null, "4534"],
    ["If we build it, we should get to run it.", "own", "3545"],
    ["Food comes before everything else.", "food", "2524"],
    ["Help now beats shade in ten years.", "water", "1453"],
    ["Ask the kids who never come to these meetings.", null, "4445"],
    ["Put it all in one place, so that people notice.", null, "1245"],
  ]),
  chapter: {
    real: {
      place: "Newark’s Gen Green",
      about:
        "Newark sets aside $50,000 a year for its young people to spend on making the city greener. Residents aged 23 and under send in ideas and vote.",
      stands: {
        says: "One round is done. Young people sent in more than 315 ideas, and 14 projects went to a vote in spring 2026. Winners were due on April 22, 2026. We couldn’t find a list of them.",
        from: {
          title: "City of Newark, Gen Green",
          url: "https://www.newarknj.gov/610/Gen-Green",
        },
      },
      facts: [
        {
          says: "More than 3,000 young people voted, from 24 schools and several after-school programs.",
          from: {
            title: "The Newark Times, 2026",
            url: "https://thenewarktimes.com/gen-green-newark-youth-make-history-with-nations-first-sustainability-budget-vote/",
          },
        },
        {
          says: "The city gives eco-art, new plants and community gardens as examples of what the money can pay for.",
          from: {
            title: "City of Newark, Gen Green card",
            url: "https://www.newarknj.gov/card/gen-green",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A nine-year-old who wasn’t asked",
      says: "They walk the same hot streets. The grown-ups said they were too young, and then so did the teenagers.",
    },
    split: {
      kind: "money",
      title: "Now share out the $50,000",
      intro:
        "You ranked whole ideas. Money can be split, so try it. Each note is $5,000. The amounts people ask for are made up.",
      pieces: 10,
      size: 5000,
      asks: [
        { who: "the track runner", plan: "a", pieces: 4 },
        { who: "the girl who cooks for her brothers", plan: "b", pieces: 4 },
        { who: "the pool lifeguard", plan: "c", pieces: 4 },
      ],
    },
    mix: "Trees on the hottest block, a water tap beside them this summer, and one garden run by the people who asked for it.",
    next: {
      id: "philly-lots",
      says: [
        "You just planned a garden on land that someone else may want.",
        "Philadelphia has nearly 40,000 empty lots, and most of them have private owners.",
      ],
    },
  },
};

const quay: Person[] = [
  person(
    "super",
    "the building manager",
    "acb",
    "surge calm",
    "The river came in through the front door. I carried Mrs. Ortega’s cat down five floors in the dark.",
    ["surge", "A park that holds rain is clever. It won’t stop a river."],
  ),
  person(
    "father",
    "the stay-at-home father",
    "bca",
    "play rain",
    "We have one playground for four hundred kids. If it has to be a flood tank too, that’s fine with me.",
    ["play", "You want to put a wall where my children can see the water."],
  ),
  person(
    "deli",
    "the deli owner",
    "cba",
    "rain calm",
    "Everybody talks about the big storm. I get a foot of water in my cellar from a Tuesday.",
    ["rain", "The wall keeps the river out. It also keeps my water in."],
  ),
  person(
    "walker",
    "the man who walks at dawn",
    "bac",
    "play surge",
    "I walk by the river every morning. It’s the only place in town where I can see far.",
    ["play", "Pipes are useful. Nobody ever took a walk beside one."],
  ),
];
const ferry: Scenario = {
  id: "hoboken-water",
  town: "Ferrygate",
  title: "Water from both sides",
  sub: "The river comes over the edge. The rain comes up through the drains.",
  tale: [
    "Ferrygate is a mile square and shaped like a bowl. A big storm pushes the river in over the edge. A small one fills the streets from below.",
    "There is money to do one thing well, now. The other two would have to wait for the next grant.",
    "You live on the second floor. Say what you think first. Then hear from people who have carried things up the stairs.",
  ],
  question: "What should protect the town first?",
  worry: "What worries you about the next flood?",
  room: { has: "The first stage has room for", on: "in the first stage" },
  lead: "A drier town with",
  backdrop: "river",
  before: ["homes", "shops"],
  needs: [
    { id: "surge", name: "The river kept out" },
    { id: "rain", name: "Dry cellars after heavy rain" },
    { id: "play", name: "Open space by the water" },
    { id: "calm", name: "Something that works every time" },
  ],
  plans: [
    option(
      "A",
      "Flood barriers",
      {
        does: "Build walls and gates along the river’s edge.",
        helps: "Homes near the river, in the worst storms",
        costs: "Walls block the view, and don’t stop rain",
      },
      [
        ["A flood wall along the river", "floodwall", "surge"],
        ["Gates that close before a storm", "gate", "surge calm"],
        ["A raised walk on top of the wall", "trail", "play"],
      ],
    ),
    option(
      "B",
      "Water-storing public parks",
      {
        does: "Build parks with huge tanks for rain underneath.",
        helps: "Families on dry days, and cellars on wet ones",
        costs: "It can’t stop the river, and land is hard to find",
      },
      [
        ["A playground over a rain tank", "play", "play rain"],
        ["Gardens that soak up rain", "garden", "rain"],
        ["A square that is allowed to flood", "square", "rain play"],
      ],
    ),
    option(
      "C",
      "Drainage infrastructure",
      {
        does: "Put in bigger pipes and stronger pumps under the streets.",
        helps: "Shops and cellars that flood in ordinary rain",
        costs: "Streets dug up for years, and nothing to see after",
      },
      [
        ["Pumps with their own power", "pump", "rain calm"],
        ["Wider pipes under the main street", "drain", "rain"],
        ["Valves that stop the river coming back up", "gate", "surge"],
      ],
    ),
  ],
  people: quay,
  thoughts: thoughts(quay, [
    ["Small floods, ten times a year, wear a person out.", "rain", "4454"],
    ["I want to know it will work at three in the morning.", "calm", "5354"],
    ["Don’t wall us off from our own river.", "play", "1525"],
    ["Plan for the worst storm, not the last one.", "surge", "5344"],
    ["Everything we build should be good for something on a dry day.", "play", "2545"],
    ["Dig the streets up once, and do it all.", null, "4152"],
    ["Some streets should be allowed to flood.", null, "1313"],
  ]),
  chapter: {
    real: {
      place: "Hoboken’s Rebuild by Design project",
      about:
        "Much of Hoboken flooded in Hurricane Sandy in 2012. A large project is adding flood walls and gates in Hoboken and its neighbors. The city also has parks that store rain, and new pumps.",
      stands: {
        says: "Decided, and being built. Floodgates were being put in during July 2026, and the system is expected to be in use in 2027. This chapter asks what you would have done first.",
        from: {
          title: "News 12 New Jersey, July 2026",
          url: "https://newjersey.news12.com/2026/07/20/flood-gates-to-be-installed-to-beat-back-storm-surge-from-hudson-river/28Jxx8oTE2yxhWsrOYsJ7E",
        },
      },
      facts: [
        {
          says: "The plan has more than 9,000 feet of flood walls and 28 gates. Work on the sewers came first and was finished in July 2022.",
          from: {
            title: "New Jersey Department of Environmental Protection",
            url: "https://dep.nj.gov/floodresilience/rebuild-by-design-hudson-river/",
          },
        },
        {
          says: "The project received $230 million in federal money. In one recent storm, two inches of rain fell in 45 minutes, and pumps moved 14 million gallons of water in four hours.",
          from: {
            title: "News 12 New Jersey, July 2026",
            url: "https://newjersey.news12.com/2026/07/20/flood-gates-to-be-installed-to-beat-back-storm-surge-from-hudson-river/28Jxx8oTE2yxhWsrOYsJ7E",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A tenant in a basement apartment",
      says: "They keep their papers in a bag by the door. Their name isn’t on the lease, so they’re not on the mailing list.",
    },
    mix: "New pumps this year, a playground over a rain tank next, and a flood wall that is also a walk by the river.",
    next: {
      id: "allston-highway",
      says: [
        "You just planned one big project that had to do several jobs at once.",
        "In Boston, a highway project has the same problem, beside another river.",
      ],
    },
  },
};

const alder: Person[] = [
  person(
    "widow",
    "the woman at number 14",
    "acb",
    "stay fair",
    "My husband built those steps. I’ve washed the mud off them four times.",
    ["stay", "You say buyout. I hear that my street is already over."],
  ),
  person(
    "parents",
    "the couple with a new baby",
    "bca",
    "out fair",
    "We bought it at a price we could finally afford. Now we know why it was the price.",
    ["out", "A pump doesn’t help me sleep. We need to go while she’s small."],
  ),
  person(
    "marsh",
    "the birdwatcher",
    "bca",
    "river out",
    "That street was a marsh before it was a street. Every spring, the water remembers.",
    ["river", "You can raise every house on the road and still be standing in a river."],
  ),
  person(
    "clerk",
    "the town clerk",
    "cab",
    "fair river stay",
    "Each house we lose is tax the school doesn’t get. Each house we keep, I send a boat to.",
    ["stay", "If everyone goes at once, we lose a street, a bus and half a class."],
  ),
];
const last: Scenario = {
  id: "blue-acres",
  town: "Alder Bend",
  title: "The last house on the street",
  sub: "Some want to stay. Some want to go. There isn’t enough money for both.",
  tale: [
    "The river has come up Alder Bend four times in twelve years. Each time, fewer porch lights come back on.",
    "Some neighbors want help to stay. Others want help to leave. The state has offered money, and it won’t cover everyone.",
    "Your house is the last one on the street. Say what you think first. Then knock on some doors.",
  ],
  question: "Whose needs should come first?",
  worry: "What worries you about the next ten years here?",
  room: { has: "The money has room for", on: "in the first round" },
  lead: "A future for Alder Bend with",
  backdrop: "river",
  before: ["raised", "homes"],
  needs: [
    { id: "stay", name: "A way to stay home safely" },
    { id: "out", name: "A fair way to leave" },
    { id: "fair", name: "The same offer for every neighbor" },
    { id: "river", name: "Room for the river" },
  ],
  plans: [
    option(
      "A",
      "Protect existing homes",
      {
        does: "Raise the houses, add a pump and build a low wall.",
        helps: "Longtime owners who want to stay",
        costs: "The river still rises, and help runs out quickly",
      },
      [
        ["Houses raised on tall posts", "raised", "stay"],
        ["A pump and a low wall", "pump", "stay"],
        ["Free flood checks for every home", "rules", "fair"],
      ],
    ),
    option(
      "B",
      "Fund voluntary relocation",
      {
        does: "Buy homes from people who want to sell, at a fair price.",
        helps: "Families who want to go and can’t afford to",
        costs: "The street empties, and those who stay feel it",
      },
      [
        ["A fair price for anyone who sells", "fund", "out fair"],
        ["Help finding a home nearby", "van", "out"],
        ["Empty land given back to the river", "marsh", "river"],
      ],
    ),
    option(
      "C",
      "Combine protection and relocation",
      {
        does: "Buy the lowest houses first and protect the highest ones.",
        helps: "Some who stay, and some who leave",
        costs: "A line is drawn, and your side of it matters",
      },
      [
        ["The lowest houses bought first", "van", "out"],
        ["A wall around the higher end", "floodwall", "stay"],
        ["A marsh where the low houses stood", "marsh", "river fair"],
      ],
    ),
  ],
  people: alder,
  thoughts: thoughts(alder, [
    ["Nobody should be forced out of a home they love.", "stay", "5445"],
    ["Nobody should be stuck in a house they can’t sell.", "out", "3554"],
    ["The river was here first.", "river", "1352"],
    ["Whatever you offer one house, offer it to the next.", "fair", "4545"],
    ["Stop spending money on streets that will flood again.", "river", "1552"],
    ["If half of us go, who shovels for the half who stay?", "stay", "5235"],
    ["Tell us the truth about the next flood, even if it’s bad.", null, "4554"],
  ]),
  chapter: {
    real: {
      place: "New Jersey’s Blue Acres program",
      about:
        "Blue Acres is a state program that buys homes that flood again and again, from owners who choose to sell. The houses come down, and the land stays open for good.",
      stands: {
        says: "Running since 1995, one street at a time. In December 2025 it had bought about 1,200 properties for more than $234 million.",
        from: {
          title: "Inside Climate News, December 2025",
          url: "https://insideclimatenews.org/news/25122025/new-jersey-flood-prone-homes-buyout-program/",
        },
      },
      facts: [
        {
          says: "In the town of Manville, the program bought about 120 homes for about $22 million between 2015 and 2024. Another 53 were under way. Each home that goes also takes tax income from the town.",
          from: {
            title: "Inside Climate News, December 2025",
            url: "https://insideclimatenews.org/news/25122025/new-jersey-flood-prone-homes-buyout-program/",
          },
        },
        {
          says: "After Hurricane Ida flooded Manville in 2021, the state asked the federal government for $10 million to buy 31 homes there.",
          from: {
            title: "New Jersey Department of Environmental Protection",
            url: "https://dep.nj.gov/blueacres/",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A homeowner who has lived here for 45 years",
      says: "They haven’t answered the letters. Their neighbors think that means no. Nobody has gone to ask.",
    },
    split: {
      kind: "money",
      title: "Now share out the $10 million",
      intro:
        "You ranked whole options. Alder Bend has $10 million, and each note is $1 million. The amounts people ask for are made up.",
      pieces: 10,
      size: 1000000,
      asks: [
        { who: "the woman at number 14", plan: "a", pieces: 4 },
        { who: "the couple with a new baby", plan: "b", pieces: 5 },
        { who: "the town clerk", plan: "c", pieces: 4 },
      ],
    },
    mix: "Buy homes in stages, only from people who want to sell. Protect the higher end for those who stay, and turn the lowest lots back into marsh.",
    next: {
      id: "chinatown-stitch",
      says: [
        "You just asked who has to move so that a place can change.",
        "In Philadelphia, a neighborhood was cut in two by a highway, and people are asking how not to be moved again.",
      ],
    },
  },
};

const heron: Person[] = [
  person(
    "dock",
    "the crab fisher",
    "acb",
    "road work",
    "One road goes to my boat. Last winter it was under water on nineteen mornings.",
    ["road", "Oysters grow when they feel like it. I need the road in January."],
  ),
  person(
    "biologist",
    "the marsh biologist",
    "bca",
    "wild calm",
    "Horseshoe crabs come up this beach in May, as they did before there were people. A wall would stop them.",
    ["wild", "Put rocks here and the sand leaves. Then you need more rocks."],
  ),
  person(
    "cottage",
    "the owner of the blue cottage",
    "cab",
    "calm road",
    "I lost forty feet of yard in twenty years. I measure it every spring with the same rope.",
    ["calm", "“Let nature do it” is what people say when they live somewhere else."],
  ),
  person(
    "oyster",
    "the oyster grower",
    "bca",
    "work wild",
    "We put bags of old shell out there, and new oysters found them in a month. It’s the best thing I’ve ever built.",
    ["work", "Nobody ever grew a living on a concrete wall."],
  ),
];
const beach: Scenario = {
  id: "gandys-beach",
  town: "Heron Neck",
  title: "The shore that keeps moving",
  sub: "You can hold the line, or you can help the line hold itself.",
  tale: [
    "Heron Neck is a row of cottages, a dock and one road, with a bay on one side and a marsh on the other. Every year, the bay takes a little more.",
    "A wall would hold it for a while. So might oysters. Nobody can promise either one.",
    "You have a cottage here. Say what you think first. Then hear from people who watch the same water.",
  ],
  question: "How should the shore be protected?",
  worry: "What worries you about the shore?",
  room: { has: "The shore has room for", on: "along the shore" },
  lead: "A shore with",
  backdrop: "coast",
  before: ["raised", "marsh"],
  needs: [
    { id: "road", name: "The road kept open" },
    { id: "work", name: "A living from the bay" },
    { id: "wild", name: "Room for crabs and birds" },
    { id: "calm", name: "Smaller waves in a storm" },
  ],
  plans: [
    option(
      "A",
      "Engineered coastal barriers",
      {
        does: "Build a rock wall along the road and the cottages.",
        helps: "Homes, the dock and the only road",
        costs: "The beach in front may wash away",
      },
      [
        ["A rock wall beside the road", "floodwall", "road"],
        ["A higher road with new drains", "drain", "road"],
        ["A stronger dock for working boats", "pier", "work"],
      ],
    ),
    option(
      "B",
      "Natural restoration",
      {
        does: "Grow oyster reefs and plant marsh to slow the waves.",
        helps: "Crabs, birds, fish and oyster growers",
        costs: "It takes years, and big storms pass over it",
      },
      [
        ["Oyster reefs just off the beach", "reef", "wild calm work"],
        ["New marsh grass along the edge", "marsh", "wild"],
        ["Young people paid to plant and count", "training", "work"],
      ],
    ),
    option(
      "C",
      "Hybrid protection",
      {
        does: "Put low rocks at the worst spots and reefs in between.",
        helps: "A little of everything along the shore",
        costs: "More to look after, and less of each kind",
      },
      [
        ["Low rocks where the road is closest", "floodwall", "road calm"],
        ["Gaps where crabs can reach the sand", "reef", "wild"],
        ["A yearly check, with money to fix it", "fund", "calm"],
      ],
    ),
  ],
  people: heron,
  thoughts: thoughts(heron, [
    ["If the road goes, the rest doesn’t matter.", "road", "5253"],
    ["Try the gentle thing before the hard thing.", "wild", "2535"],
    ["Whatever we build, somebody has to look after it.", null, "4454"],
    ["The bay feeds people here. Don’t forget that.", "work", "5435"],
    ["Be honest that some houses won’t be saved.", null, "3514"],
    ["A wall is the only thing I trust in January.", "calm", "5142"],
    ["Measure it every year, and change it if it isn’t working.", null, "4545"],
  ]),
  chapter: {
    real: {
      place: "Gandy’s Beach, New Jersey",
      about:
        "Gandy’s Beach is on Delaware Bay, beside a large nature preserve. After Hurricane Sandy, people there built a “living shoreline”: low oyster reefs that slow the waves and let crabs pass.",
      stands: {
        says: "Built, studied and still changing. Volunteers put the reefs in during 2015 and 2016. Some near a small point made the erosion worse, so they were replaced with smaller ones.",
        from: {
          title: "U.S. Fish and Wildlife Service, 2021",
          url: "https://www.fws.gov/story/2021-06/learning-living-shoreline",
        },
      },
      facts: [
        {
          says: "The shoreline at the preserve has moved back nearly 500 feet since 1930.",
          from: {
            title: "The Nature Conservancy, Gandy’s Beach Preserve",
            url: "https://www.nature.org/en-us/get-involved/how-to-help/places-we-protect/gandys-beach-preserve/",
          },
        },
        {
          says: "The project protects about 2,750 feet of shore and used $880,000 in federal money. More than 75% of new oysters survived in the first three years.",
          from: {
            title: "U.S. Fish and Wildlife Service, 2021",
            url: "https://www.fws.gov/story/2021-06/learning-living-shoreline",
          },
        },
        {
          says: "Scientists found less erosion behind the reefs than on a stretch without them. The reefs slow waves made by local wind, but long ocean swells pass through almost unchanged.",
          from: {
            title: "U.S. Geological Survey, 2021",
            url: "https://pubs.usgs.gov/publication/ofr20211040",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "Whoever owns the cottage in 2060",
      says: "They’ll live with whatever is built here now. They may not have a beach, or they may not have a house.",
    },
    mix: "Low rocks beside the road, oyster reefs with gaps in front of the beach, and money kept back to check and fix it every year.",
    next: {
      id: "portland-stadium",
      says: [
        "You just tried to hold on to a shore that people live from.",
        "In Portland, Maine, it isn’t the sea that could take the working waterfront. It’s a stadium.",
      ],
    },
  },
};

export default [green, ferry, last, beach];
