import type { Person, Scenario } from "../story";
import { option, person, thoughts } from "./make";

// Pennsylvania. Facts are documented and sourced. Towns, people, words and numbers outside `real` are made up (CON-04).

const row: Person[] = [
  person(
    "fish",
    "the fishmonger",
    "acb",
    "load stop",
    "My truck comes at five with ice on it. If it can’t stop at my door, the fish sits in the sun.",
    ["load", "A bike lane along my curb means the truck parks in the next street."],
  ),
  person(
    "rider",
    "the bike courier",
    "bca",
    "safe walk",
    "I’ve been hit by a car door twice on this street. I still ride it, because that’s where the work is.",
    ["safe", "You’re asking me to keep riding between parked cars and trucks."],
  ),
  person(
    "cheese",
    "the cheese seller",
    "cab",
    "stop load",
    "Saturday pays for the rest of my week. People come from an hour away, and they come by car.",
    ["stop", "Take the parking and the drivers won’t switch to bikes. They’ll go to the mall."],
  ),
  person(
    "parent",
    "the father with a stroller",
    "bca",
    "walk safe",
    "We love it here. But there’s one spot where I hold my breath and push.",
    ["walk", "If nothing changes, we’ll keep coming, and I’ll keep holding my breath."],
  ),
];
const strip: Scenario = {
  id: "pittsburgh-strip",
  town: "Produce Row",
  title: "Everybody wants the curb",
  sub: "One market street, and three ways to use the same few feet.",
  tale: [
    "Produce Row wakes up at five. First come the trucks, then the cooks, then the shoppers. By noon it’s full of strollers.",
    "The street has two lanes, parking on both sides and no room left over. Last year, people were hurt there.",
    "The city will repaint the street in spring. You come here every week. Say what you think first. Then hear from people who need the same curb.",
  ],
  question: "What should the edge of the street be for?",
  worry: "What worries you about changing the market street?",
  room: { has: "The curb has room for", on: "along the curb" },
  lead: "A market street with",
  backdrop: "street",
  before: ["market", "truck", "parking"],
  needs: [
    { id: "load", name: "Room for deliveries" },
    { id: "safe", name: "A safe way to ride" },
    { id: "stop", name: "A place for shoppers to stop" },
    { id: "walk", name: "Room to walk and cross" },
  ],
  plans: [
    option(
      "A",
      "Preserve parking and loading",
      {
        does: "Keep both lanes and the parking, and mark the loading bays.",
        helps: "Market sellers and people who drive in",
        costs: "Riders stay in traffic with the trucks",
      },
      [
        ["Loading bays from 5 to 10 AM", "truck", "load"],
        ["Parking on both sides", "parking", "stop"],
        ["Fresh paint on the crossings", "crossing", "walk"],
      ],
    ),
    option(
      "B",
      "Protected bike lanes",
      {
        does: "Take one traffic lane and give it to bikes, behind a curb.",
        helps: "People on bikes, and people who cross on foot",
        costs: "One lane of traffic, and less room to unload",
      },
      [
        ["A bike lane behind a curb", "bike", "safe"],
        ["A shorter way across the street", "crossing", "walk"],
        ["Bike racks at every corner", "bike", "safe stop"],
      ],
    ),
    option(
      "C",
      "Flexible street uses",
      {
        does: "Trucks early, shoppers by day, and no cars on Saturdays.",
        helps: "Weekend shoppers and early deliveries",
        costs: "Rules change by the hour, and someone must enforce them",
      },
      [
        ["Curb space that changes by the hour", "hours", "load stop"],
        ["A car-free market every Saturday", "market", "walk"],
        ["A shared lot two streets away", "parking", "stop"],
      ],
    ),
  ],
  people: row,
  thoughts: thoughts(row, [
    ["Nobody should get hurt buying bread.", "safe", "4555"],
    ["A market with no deliveries is just a street.", "load", "5243"],
    ["Slow cars are good for shops.", null, "2535"],
    ["Parking is what keeps small sellers alive.", "stop", "5151"],
    ["I want to stand still without being in someone’s way.", "walk", "3445"],
    ["Try it with cones for a month before you build it.", null, "4444"],
    ["Get the cars off this street for good.", "walk", "1424"],
  ]),
  chapter: {
    real: {
      place: "Penn Avenue in Pittsburgh’s Strip District",
      about:
        "The Strip District is a market neighborhood. The city planned to turn one of Penn Avenue’s two traffic lanes into a bike lane. Some businesses went to court to stop it.",
      stands: {
        says: "Decided and built. A judge let the work go ahead in October 2025, and it was finished late that year. This chapter looks back at the choice.",
        from: {
          title: "BikePGH, infrastructure updates",
          url: "https://bikepgh.org/sites/advocacy/news/infrastructure-updates/",
        },
      },
      facts: [
        {
          says: "The court order allowed one traffic lane and a bike lane. It kept parking on both sides, 20 clear feet for emergency vehicles, and a say for businesses on loading zones.",
          from: {
            title: "WESA, October 2025",
            url: "https://www.wesanews.org/development-transportation/2025-10-17/court-order-clears-the-way-for-penn-ave-rightsizing-project-in-strip-district",
          },
        },
        {
          says: "The city counted 87 crashes on that stretch, from 31st to 16th Street, between 2020 and 2024.",
          from: {
            title: "WESA, October 2025",
            url: "https://www.wesanews.org/development-transportation/2025-10-17/court-order-clears-the-way-for-penn-ave-rightsizing-project-in-strip-district",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A delivery driver who is never home for the meeting",
      says: "They stop on this street eleven times a day. Every meeting about it happens while they are driving.",
    },
    mix: "Loading until ten in the morning, a bike lane all day, and a shared lot for shoppers two streets away.",
    next: {
      id: "cambridge-mass-ave",
      says: [
        "You just divided one street between people who all need its edge.",
        "In Cambridge, Massachusetts, shop owners and riders disagree about a street too, and the work starts soon.",
      ],
    },
  },
};

const toll: Person[] = [
  person(
    "guard",
    "the school crossing guard",
    "acb",
    "walk turn",
    "Two hundred children cross with me each morning. I hold up a sign. That’s all there is between them and the cars.",
    ["walk", "Children don’t need a bike lane first. They need to get across."],
  ),
  person(
    "cyclist",
    "the hospital cleaner",
    "bac",
    "ride slow",
    "My shift starts before the first bus, so I ride. I have lights, a vest and no lane.",
    ["ride", "A nicer crossroads doesn’t help me on the two miles in between."],
  ),
  person(
    "bus",
    "the bus driver",
    "cab",
    "turn walk",
    "I know which corners scare me. It’s the same five. Everybody who drives here could name them.",
    ["turn", "A bike lane takes the space I use to swing a forty-foot bus."],
  ),
  person(
    "father",
    "the man whose brother was hit",
    "cba",
    "slow ride",
    "He was on his bike, and the car was turning left. Nobody was drunk. The corner is just bad.",
    ["slow", "A painted crossing won’t stop someone driving at fifty."],
  ),
];
const safer: Scenario = {
  id: "allentown-streets",
  town: "Tollgate",
  title: "The same five corners",
  sub: "Three ways to keep people alive. Money for one of them this year.",
  tale: [
    "In Tollgate, most crashes happen on a few streets. People who live there can tell you which.",
    "The city has enough money to start one kind of fix this year. Each would save some people from harm, and each leaves others waiting.",
    "You use these streets too. Say what you think first. Then look at the same road through someone else’s eyes.",
  ],
  question: "Which fix should come first?",
  worry: "What worries you about these streets?",
  room: { has: "This year’s work has room for", on: "in this year’s work" },
  lead: "A safer street with",
  backdrop: "street",
  before: ["signal", "crossing", "bus"],
  needs: [
    { id: "walk", name: "A safe way across on foot" },
    { id: "ride", name: "A safe way to ride" },
    { id: "turn", name: "Corners that are easy to read" },
    { id: "slow", name: "Slower cars" },
  ],
  plans: [
    option(
      "A",
      "Safer pedestrian crossings",
      {
        does: "Add lights, islands and longer signals where people cross.",
        helps: "Children, older people and anyone on foot",
        costs: "Riders and bad corners wait another year",
      },
      [
        ["A safe island halfway across", "crossing", "walk"],
        ["Longer signals near schools", "signal", "walk"],
        ["Bright lights at each crossing", "hours", "walk turn"],
      ],
    ),
    option(
      "B",
      "Protected bike infrastructure",
      {
        does: "Build two miles of bike lane behind a curb, in one piece.",
        helps: "People who ride to work, school or the bus",
        costs: "Some parking goes, and corners stay as they are",
      },
      [
        ["Two miles of lane behind a curb", "bike", "ride"],
        ["A narrower road that slows cars down", "hump", "slow"],
        ["Safe racks beside the bus stops", "bus", "ride"],
      ],
    ),
    option(
      "C",
      "Redesigned intersections",
      {
        does: "Rebuild the worst corners so that cars have to slow down.",
        helps: "Everyone who passes through the five corners",
        costs: "Only five corners get fixed, and the rest wait",
      },
      [
        ["A small roundabout at the worst corner", "square", "turn slow"],
        ["Turning lanes with their own signal", "signal", "turn"],
        ["Raised crossings that slow cars", "hump", "slow walk"],
      ],
    ),
  ],
  people: toll,
  thoughts: thoughts(toll, [
    ["Start where people have already died.", null, "4455"],
    ["If a street feels safe at 30, people drive 45.", "slow", "4435"],
    ["Protect the children first.", "walk", "5344"],
    ["Most of us drive. Don’t make driving harder.", null, "2141"],
    ["People who ride to work have no other way to get there.", "ride", "2525"],
    ["Fix one street properly instead of ten streets halfway.", "turn", "3454"],
    ["More police would do more than more concrete.", "slow", "4251"],
  ]),
  chapter: {
    real: {
      place: "Allentown’s street safety plan",
      about:
        "Allentown studied where people are killed or badly hurt in crashes, and wrote a plan to bring that number to zero by 2030. The open question is what to fix first.",
      stands: {
        says: "A plan is in place, and projects depend on grants. The city launched it on April 2, 2025, and was awarded $384,000 in federal money to try out traffic calming.",
        from: {
          title: "City of Allentown, April 2025",
          url: "https://allentownpa.gov/News/News-Archive/Archive/allentown-unveils-safe-streets-for-all-ss4a-action-plan-to-improve-roadway-safety_130893",
        },
      },
      facts: [
        {
          says: "The city counted 8,600 crashes between 2019 and 2023. In that time, 284 people were in crashes that killed or seriously injured someone.",
          from: {
            title: "City of Allentown, April 2025",
            url: "https://allentownpa.gov/News/News-Archive/Archive/allentown-unveils-safe-streets-for-all-ss4a-action-plan-to-improve-roadway-safety_130893",
          },
        },
        {
          says: "About half of the worst crashes happened on 6% of the city’s roads. In May 2025 the council voted to apply for $12 million in grants for safer streets and red-light cameras.",
          from: {
            title: "Lehigh Valley Public Media, May 2025",
            url: "https://www.lehighvalleypublicmedia.org/news/local/allentown-seeking-12m-in-grants-for-red-light-cameras-street-safety-upgrades/",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A wheelchair user who avoids this street",
      says: "You won’t find them in a crash count. They take the long way around, every day.",
    },
    look: {
      kind: "eyes",
      title: "One corner, four people",
      intro: "It’s 7:45 on a dark morning in Tollgate. Choose who you are.",
      eyes: [
        {
          who: "A driver",
          says: "I’m turning left. I’m watching for a gap in the traffic.",
          sees: [
            "Headlights coming toward me",
            "A green light that is about to change",
            "No sign of anyone in the crossing",
          ],
        },
        {
          who: "Someone on a bike",
          says: "I’m going straight on. I think that driver has seen me.",
          sees: [
            "A car that hasn’t moved yet",
            "A drain cover that pushes me out into the lane",
            "No other way to get to work",
          ],
        },
        {
          who: "Someone on foot",
          says: "The sign says walk, so I walk.",
          sees: [
            "Four lanes, and eleven seconds to cross them",
            "A parked van that hides me from the corner",
            "A light that turned green for the cars too",
          ],
        },
        {
          who: "A parent",
          says: "I’m holding one hand. The other child is already running.",
          sees: [
            "The school door, straight ahead",
            "A curb too high for the stroller",
            "Nowhere to stop in the middle",
          ],
        },
      ],
    },
    mix: "Raised crossings at the five worst corners, longer signals by the schools, and a bike lane that joins them together next year.",
    next: {
      id: "cambridge-mass-ave",
      says: [
        "You just chose who gets protected first.",
        "In Cambridge, Massachusetts, the lanes are coming, and the argument is about what the street loses.",
      ],
    },
  },
};

const cut: Person[] = [
  person(
    "elder",
    "the herbalist",
    "bac",
    "stay memory",
    "I was nine when they dug the trench. They told my father we’d hardly notice it.",
    ["stay", "New paths bring new money. New money asks for my shop’s rent."],
  ),
  person(
    "nurse",
    "the school nurse",
    "acb",
    "air join",
    "I keep more inhalers in my drawer than bandages. The road is right behind the playground.",
    ["air", "A museum is a fine thing. It doesn’t clean what these children breathe."],
  ),
  person(
    "cart",
    "the dumpling seller",
    "cba",
    "join stay",
    "My customers live on the other side. It’s two hundred steps if you’re a bird, and ten minutes if you’re not.",
    ["join", "A park is lovely. If you can’t walk through it to my cart, it’s only a view."],
  ),
  person(
    "drummer",
    "the lion dance teacher",
    "bca",
    "memory air",
    "We practice in a parking garage. Forty kids, and the drums shake the cars.",
    ["memory", "Grass is grass. Any city could put it there. What would say this is ours?"],
  ),
];
const stitch: Scenario = {
  id: "chinatown-stitch",
  town: "Cutler Hill",
  title: "The neighborhood a highway divided",
  sub: "A new roof over an old road. What should it hold, and who should benefit?",
  tale: [
    "A highway split Cutler Hill decades ago. It runs in a trench, and the two halves of the neighborhood look at each other across it.",
    "Now the city can build a roof over three blocks of the road. What goes on top is open.",
    "New ground is rare here, and so is trust. You live nearby. Say what you think first. Then hear from people who remember the street that was there.",
  ],
  question: "What should be built above the highway?",
  worry: "What worries you about building here?",
  room: { has: "The new ground has room for", on: "on the new ground" },
  lead: "New ground with",
  backdrop: "highway",
  before: ["fence", "fence", "fence"],
  needs: [
    { id: "stay", name: "A way to stay as prices rise" },
    { id: "memory", name: "A place that is clearly ours" },
    { id: "air", name: "Clean air and somewhere to breathe" },
    { id: "join", name: "An easy walk to the other side" },
  ],
  plans: [
    option(
      "A",
      "Green space",
      {
        does: "Cover the road with trees, grass and a playground.",
        helps: "Children, older people and everyone who breathes here",
        costs: "No rooms or stalls, and homes nearby may cost more",
      },
      [
        ["Trees thick enough to quiet the road", "trees", "air"],
        ["A playground away from the traffic", "play", "air"],
        ["Benches in the shade for older people", "square", "memory"],
      ],
    ),
    option(
      "B",
      "Cultural preservation",
      {
        does: "Build a hall, a practice stage and low-rent stalls for local sellers.",
        helps: "Families and businesses who have been here longest",
        costs: "Less open ground, and a hall that needs money every year",
      },
      [
        ["A hall with a practice stage", "stage", "memory"],
        ["Low-rent stalls for local sellers", "market", "stay"],
        ["A fund that helps old shops stay", "fund", "stay"],
      ],
    ),
    option(
      "C",
      "Neighborhood connections",
      {
        does: "Bring back the old streets, with crossings and a bus stop.",
        helps: "People who live on one side and work on the other",
        costs: "Traffic comes along too, and there is less quiet",
      },
      [
        ["An old street brought back for walking", "crossing", "join"],
        ["A bus stop in the middle", "bus", "join"],
        ["Small homes along the new edge", "homes", "stay"],
      ],
    ),
  ],
  people: cut,
  thoughts: thoughts(cut, [
    ["The people who lost the most should be asked first.", "stay", "5454"],
    ["I don’t want to win a park and lose my neighbors.", "stay", "5345"],
    ["Our children should play somewhere that doesn’t smell of trucks.", "air", "3545"],
    ["Build something visitors will pay to see.", null, "1142"],
    ["Two hundred steps is all I’m asking for.", "join", "3454"],
    ["It should look like us, not like everywhere else.", "memory", "5245"],
    ["Take whatever the city offers before it changes its mind.", null, "1521"],
  ]),
  chapter: {
    real: {
      place: "Philadelphia’s Chinatown Stitch",
      about:
        "The Vine Street Expressway cut Philadelphia’s Chinatown in two. The Chinatown Stitch would cover part of the road, from 10th to 12th Street, and put public space on top.",
      stands: {
        says: "Being designed, but not paid for. The city expects the design to be ready in 2029 and the new ground to open in the mid-2030s. Money to build it hasn’t been found.",
        from: {
          title: "City of Philadelphia, October 2026",
          url: "https://www.phila.gov/2026-10-23-chinatown-stitch-makes-progress-on-engagement-design/",
        },
      },
      facts: [
        {
          says: "The expressway opened through Chinatown in 1991 and carries more than 100,000 vehicles a day. In 2025, more than $160 million in federal grants for the project was taken back.",
          from: {
            title: "City & State Pennsylvania, August 2026",
            url: "https://www.cityandstatepa.com/policy/2026/08/philadelphias-chinatown-community-celebrates-highway-cap-project-despite-funding-uncertainty/415273/",
          },
        },
        {
          says: "In a survey with 421 answers, people asked for seating, places to gather and space for vendors. The city is also writing an Equity Plan for the project.",
          from: {
            title: "City of Philadelphia, October 2026",
            url: "https://www.phila.gov/2026-10-23-chinatown-stitch-makes-progress-on-engagement-design/",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A longtime resident afraid of being pushed out",
      says: "They want the road covered more than anyone. They’re also the person most likely to be gone when it opens.",
    },
    look: {
      kind: "before",
      title: "Slide between now and later",
      intro: "Pick an option, then move the slider. The drawing is a sketch, not a design.",
    },
    mix: "A park with a small cultural hall and stalls for local sellers, and a fund that helps people nearby keep their homes.",
    next: {
      id: "allston-highway",
      says: [
        "You just decided what to build on top of an old mistake.",
        "In Boston, another highway is about to be moved, and the space it leaves is just as hard to share.",
      ],
    },
  },
};

const lots: Person[] = [
  person(
    "gardener",
    "the gardener",
    "bac",
    "food safe",
    "Eleven years of compost went into that lot. I never owned it. I only kept it alive.",
    ["food", "A shop sells tomatoes. We give them away."],
  ),
  person(
    "renter",
    "the home health aide",
    "abc",
    "home food",
    "I share one bedroom with two kids. There are six empty lots on my block, and no place to live.",
    ["home", "We have empty stores already. What we don’t have is homes."],
  ),
  person(
    "mechanic",
    "the mechanic",
    "cab",
    "work safe",
    "I fix cars at the curb because I can’t rent a garage. Give me a roof and I’ll hire two people.",
    ["work", "A garden is pretty for six months. I need work for twelve."],
  ),
  person(
    "captain",
    "the block captain",
    "cba",
    "safe home work",
    "I call about the same lot every week. Mattresses, tires, once a boat.",
    ["safe", "New homes take five years to build. That lot is a problem tonight."],
  ),
];
const vacant: Scenario = {
  id: "philly-lots",
  town: "Marigold Hill",
  title: "Twelve empty lots",
  sub: "The land is empty. That doesn’t mean nobody wants it.",
  tale: [
    "On one block of Marigold Hill, twelve houses are gone. Grass and tires took their place, and in one corner, a garden.",
    "The city can now help decide what happens to the lots. Some belong to the city, and others to owners nobody can find.",
    "You live across the street. Say what you think first. Then find out what the block needs, and try sharing out the lots yourself.",
  ],
  question: "What should happen to the empty lots?",
  worry: "What worries you about what gets built?",
  room: { has: "The block has room for", on: "on the block" },
  lead: "A block with",
  backdrop: "street",
  before: ["homes", "garden"],
  needs: [
    { id: "home", name: "Homes for people on this block" },
    { id: "food", name: "Food and green space" },
    { id: "work", name: "Work close to home" },
    { id: "safe", name: "No more dumping" },
  ],
  plans: [
    option(
      "A",
      "Affordable housing",
      {
        does: "Build small homes with rents that local families can pay.",
        helps: "Families who share rooms or might have to move",
        costs: "The garden goes, and building takes years",
      },
      [
        ["Small homes at a fair rent", "homes", "home"],
        ["First choice for families from the block", "key", "home"],
        ["Porch lights along the street", "quiet", "safe"],
      ],
    ),
    option(
      "B",
      "Community garden",
      {
        does: "Keep the garden for good, and let it grow across the block.",
        helps: "Gardeners, and neighbors who eat what they grow",
        costs: "No new homes or jobs on the land",
      },
      [
        ["A garden nobody can sell", "garden", "food"],
        ["A fence, a gate and a water tap", "gate", "safe food"],
        ["Fruit trees along the sidewalk", "trees", "food"],
      ],
    ),
    option(
      "C",
      "Local business development",
      {
        does: "Put up simple workshops and stalls that neighbors can rent.",
        helps: "People with a trade and no place to work",
        costs: "More noise, and some businesses will fail",
      },
      [
        ["Workshops a neighbor can rent", "workshops", "work"],
        ["A weekend market on the corner", "market", "work food"],
        ["Someone there every day to look after the land", "shops", "safe"],
      ],
    ),
  ],
  people: lots,
  thoughts: thoughts(lots, [
    ["Whoever looked after the land should have a say in it.", "food", "5445"],
    ["Nobody from here should have to leave so that here can get nicer.", "home", "4545"],
    ["An empty lot is the most expensive thing on the block.", "safe", "3345"],
    ["Sell it to whoever pays the most, and use the money well.", null, "1252"],
    ["A garden is a luxury when people need homes.", "home", "1542"],
    ["Work is what keeps a block together.", "work", "3354"],
    ["Do something small this year instead of something big in ten.", "safe", "4245"],
  ]),
  chapter: {
    real: {
      place: "Philadelphia’s vacant lots",
      about:
        "Philadelphia has tens of thousands of empty lots. Some belong to the city and its Land Bank. Most belong to private owners, and neighbors have turned some of them into gardens.",
      stands: {
        says: "Decided lot by lot, so the question stays open. In August 2025 the Land Bank bought 35 garden parcels, part of a plan to protect 91 that had old tax debts.",
        from: {
          title: "WHYY, October 2025",
          url: "https://whyy.org/articles/philadelphia-land-bank-garden-lots-purchase-preservation",
        },
      },
      facts: [
        {
          says: "The city counts nearly 40,000 vacant lots. Private owners hold 74% of them, so the city can’t simply decide what goes there.",
          from: {
            title: "City of Philadelphia, December 2026",
            url: "https://www.phila.gov/2026-12-29-two-costs-philly-vacant-lot-owners-should-know/",
          },
        },
        {
          says: "At one community farm in the city, close to half of the lots still belonged to private owners in October 2025.",
          from: {
            title: "WHYY, October 2025",
            url: "https://whyy.org/articles/philadelphia-land-bank-garden-lots-purchase-preservation",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "Someone who inherited a lot and can’t pay the tax",
      says: "The house was their grandmother’s. They live two states away, and the letters go to the old address.",
    },
    split: {
      kind: "land",
      unit: "lot",
      title: "Now share out the block",
      intro: "You ranked whole options. The block has 12 lots, so try mixing them.",
      pieces: 12,
      size: 1,
      asks: [
        { who: "the home health aide", plan: "a", pieces: 6 },
        { who: "the gardener", plan: "b", pieces: 4 },
        { who: "the mechanic", plan: "c", pieces: 4 },
      ],
    },
    mix: "Homes on the lots that face the avenue, the old garden protected where it is, and one workshop that also keeps an eye on the corner.",
    next: {
      id: "bridge-park",
      says: [
        "You just asked who gets to stay when empty land finds a use.",
        "In Washington, D.C., people asked that question about a park, years before the builders arrived.",
      ],
    },
  },
};

const steel: Person[] = [
  person(
    "welder",
    "the retired welder",
    "acb",
    "work past",
    "Thirty-one years on the floor. I can still tell you which door stuck in the winter.",
    ["work", "They want my old shop for a slot machine. Who learns a trade from that?"],
  ),
  person(
    "waiter",
    "the hotel worker",
    "bac",
    "steady work",
    "I like my job. It’s indoors, it’s all year, and nobody in my family had that before.",
    ["steady", "Galleries are open four days a week. I need five."],
  ),
  person(
    "mayor",
    "the town accountant",
    "bca",
    "steady open",
    "When the works closed, a fifth of our tax money went with it. I still see the hole in the sheets.",
    ["steady", "A factory can leave. We learned that once, and it cost us twenty years."],
  ),
  person(
    "teacher",
    "the ceramics teacher",
    "cab",
    "open past",
    "My students draw the furnaces every spring. None of them has ever been allowed inside.",
    ["open", "A casino has no windows. This place is finally letting people look in."],
  ),
];
const works: Scenario = {
  id: "bethlehem-steel",
  town: "Hearthgate",
  title: "After the furnaces went cold",
  sub: "The work that built the town is gone. What should stand in its place?",
  tale: [
    "For a hundred years, Hearthgate made steel. Then one November the last furnace went cold, and the town went quiet.",
    "The land is clean enough to build on now. The furnaces still stand at one end, taller than the church.",
    "Some want the work back. Some want visitors. Some want the doors open to everyone. Say what you think first. Then hear who is still here.",
  ],
  question: "What should the old steelworks become?",
  worry: "What worries you about building on the old works?",
  room: { has: "The site has room for", on: "on the site" },
  lead: "A steelworks with",
  backdrop: "river",
  before: ["furnace", "factory"],
  needs: [
    { id: "work", name: "Work you can learn and live on" },
    { id: "steady", name: "Steady money for the town" },
    { id: "open", name: "A place everyone can enter" },
    { id: "past", name: "The story kept where it happened" },
  ],
  plans: [
    option(
      "A",
      "Restore manufacturing",
      {
        does: "Bring in small factories, and train people to work in them.",
        helps: "People who want a trade, and their families",
        costs: "Trucks all day, and most of the site stays closed",
      },
      [
        ["Small factories in the old sheds", "factory", "work steady"],
        ["A school for welding and machines", "training", "work"],
        ["Former steelworkers paid to teach", "hall", "past work"],
      ],
    ),
    option(
      "B",
      "Expand entertainment",
      {
        does: "Add a hotel, an arena and a casino beside the river.",
        helps: "People who need a job soon, and the town’s budget",
        costs: "Jobs that pay less, and gambling next door",
      },
      [
        ["A hotel that hires locally", "tower", "steady work"],
        ["A share of the income for town services", "fund", "steady"],
        ["Concerts beside the furnaces", "stage", "open"],
      ],
    ),
    option(
      "C",
      "Arts and education",
      {
        does: "Open studios, a museum and classrooms around the furnaces.",
        helps: "Students, artists and anyone who is curious",
        costs: "It needs public money, and brings fewer jobs",
      },
      [
        ["A walkway up to the furnaces", "furnace", "past open"],
        ["Free studios and classrooms", "workshops", "open work"],
        ["A museum run by people who worked here", "hall", "past"],
      ],
    ),
  ],
  people: steel,
  thoughts: thoughts(steel, [
    ["A town that forgets what it made forgets who it is.", "past", "5345"],
    ["Don’t lean on one big employer again.", "steady", "4354"],
    ["A job is a job. Don’t be snobbish about it.", "work", "2552"],
    ["My grandchildren should be able to walk in without paying.", "open", "4445"],
    ["If nobody here can make anything, we’ve lost something.", "work", "5234"],
    ["Knock it down. It’s a hard thing to look at every day.", null, "1421"],
    ["Keep some of the land empty until we know what we need.", null, "3244"],
  ]),
  chapter: {
    real: {
      place: "The former Bethlehem Steel plant",
      about:
        "Bethlehem Steel’s home plant closed in 1995. Since then, the land has been split between warehouses and factories, a casino and hotel, and an arts campus beside the old blast furnaces.",
      stands: {
        says: "Mostly decided, in pieces, over thirty years. Parts are still open. In July 2024 the mayor said he wanted “more concrete plans” from the casino’s owner for the rest of its site.",
        from: {
          title: "Lehigh Valley Public Media, July 2024",
          url: "https://www.lehighvalleypublicmedia.org/news/local/an-ultimatum-on-the-blast-furnaceskeeping-the-lights-on-bethlehem-wants-its-landmark-blast-furnaces-and-downtown-to-keep-shining/",
        },
      },
      facts: [
        {
          says: "The site covered 1,600 acres. An industrial park bought 1,000 of them, and a group planning a casino, shops and homes bought 163.",
          from: {
            title: "Carnegie Mellon University, brownfields case study",
            url: "https://www.cmu.edu/steinbrenner/brownfields/case-studies/pdf/bethlehem%20steel%20case%20study.pdf",
          },
        },
        {
          says: "In 2015 the casino was paying the city at least $10 million a year. About a mile away, the SteelStacks arts campus has stages, galleries, a public television station and an outdoor history museum under the furnaces.",
          from: {
            title: "WHYY, November 2015",
            url: "https://whyy.org/articles/how-bethlehem-played-industrial-redevelopments-waiting-game",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A seventeen-year-old who plans to leave",
      says: "They’ve never seen the furnaces lit. They would stay if there were a reason to.",
    },
    mix: "Small factories with a training school, paid for in part by a hotel, and a free walkway up to the furnaces.",
    next: {
      id: "downtown-dc",
      says: [
        "You just asked what a town does when the work it was built for goes away.",
        "Washington, D.C. is asking it too, about office buildings.",
      ],
    },
  },
};

export default [strip, safer, stitch, vacant, works];
