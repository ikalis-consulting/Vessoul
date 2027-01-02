import type { Person, Scenario } from "../story";
import { option, person, thoughts } from "./make";

// Massachusetts. Facts are documented and sourced. Towns, people, words and numbers outside `real` are made up (CON-04).

const budget: Scenario = {
  id: "boston-budget",
  town: "Larch Hill",
  title: "You have $1 million",
  sub: "How should neighbors share money that won’t stretch to everything?",
  tale: [
    "Your neighborhood has been given $1 million to improve life on Larch Hill. The people who live here decide how to spend it.",
    "Three projects made the list. Each one could use all of the money, and each leaves something undone.",
    "You live here too. Say what you think first. Then find out what your neighbors need, and try sharing out the money yourself.",
  ],
  question: "Which project should the money pay for first?",
  worry: "What worries you about how the money gets spent?",
  room: { has: "The budget has room for", on: "in the budget" },
  lead: "A budget for",
  backdrop: "street",
  before: ["square", "shops", "crossing"],
  needs: [
    { id: "teens", name: "Something good for teenagers to do" },
    { id: "stay", name: "Help to stay in your home" },
    { id: "safe", name: "Streets that feel safe after dark" },
    { id: "job", name: "A way into a better job" },
  ],
  plans: [
    {
      id: "a",
      letter: "A",
      name: "Youth opportunities",
      does: "Pay teenagers to learn trades, art and music after school.",
      helps: "Teenagers, and families who work late",
      costs: "The classes stop when the money runs out",
      parts: [
        {
          id: "a1",
          name: "Paid summer jobs for teenagers",
          say: "paid summer jobs for teenagers",
          art: "training",
          needs: ["teens", "job"],
        },
        {
          id: "a2",
          name: "A music and art room",
          say: "a music and art room",
          art: "stage",
          needs: ["teens"],
        },
        {
          id: "a3",
          name: "A late bus home",
          say: "a late bus home",
          art: "bus",
          needs: ["safe"],
        },
      ],
    },
    {
      id: "b",
      letter: "B",
      name: "Housing stability",
      does: "Give one-time help to renters who are about to lose their homes.",
      helps: "Renters who are one bad month from moving",
      costs: "It reaches fewer people, and rents stay high",
      parts: [
        {
          id: "b1",
          name: "Emergency rent grants",
          say: "emergency rent grants",
          art: "key",
          needs: ["stay"],
        },
        {
          id: "b2",
          name: "A free housing lawyer",
          say: "a free housing lawyer",
          art: "rules",
          needs: ["stay"],
        },
        {
          id: "b3",
          name: "Evening job classes for adults",
          say: "evening job classes for adults",
          art: "workshops",
          needs: ["job"],
        },
      ],
    },
    {
      id: "c",
      letter: "C",
      name: "Neighborhood improvements",
      does: "Fix the lights, the crossings and the worn-out square.",
      helps: "Everyone who walks here, at any age",
      costs: "It takes a year, and nobody’s rent gets easier",
      parts: [
        {
          id: "c1",
          name: "Brighter lights and safer crossings",
          say: "brighter lights and safer crossings",
          art: "crossing",
          needs: ["safe"],
        },
        {
          id: "c2",
          name: "A square with trees and benches",
          say: "a square with trees and benches",
          art: "square",
          needs: ["safe"],
        },
        {
          id: "c3",
          name: "A shared room open every evening",
          say: "a shared room open every evening",
          art: "hall",
          needs: ["teens"],
        },
      ],
    },
  ],
  people: [
    {
      id: "organizer",
      name: "the tenant organizer",
      order: ["b", "a", "c"],
      says: "Three families on my stairs left this year. New benches don’t help someone who no longer lives here.",
      needs: ["stay", "job"],
      worry: {
        plan: "c",
        need: "stay",
        says: "When a street gets prettier, the rent goes up. Who is still here to enjoy it?",
      },
    },
    {
      id: "guard",
      name: "the crossing guard",
      order: ["c", "a", "b"],
      says: "I’ve stood on that corner for nineteen years. In December I can’t see the children until they are in the road.",
      needs: ["safe", "teens"],
      worry: {
        plan: "b",
        need: "safe",
        says: "Grants help the people who get them. Everybody has to cross this street.",
      },
    },
    {
      id: "barber",
      name: "the barber",
      order: ["a", "c", "b"],
      says: "Boys sit in my shop until closing because it’s warm. I’d love to send them somewhere better.",
      needs: ["teens", "job"],
      worry: {
        plan: "b",
        need: "job",
        says: "A grant pays for one month. A trade pays for the next thirty years.",
      },
    },
    {
      id: "grandmother",
      name: "the grandmother",
      order: ["b", "c", "a"],
      says: "I raised four children in this apartment. My rent takes most of my check, and I don’t go out after dark.",
      needs: ["stay", "safe"],
      worry: {
        plan: "a",
        need: "stay",
        says: "I love those children. But a class won’t matter to them if their family has to move.",
      },
    },
  ],
  thoughts: [
    {
      id: "t1",
      says: "Nobody should lose a home over one bad month.",
      need: "stay",
      ratings: { organizer: 5, guard: 4, barber: 4, grandmother: 5 },
    },
    {
      id: "t2",
      says: "Teenagers need a place to go that isn’t the street corner.",
      need: "teens",
      ratings: { organizer: 4, guard: 5, barber: 5, grandmother: 4 },
    },
    {
      id: "t3",
      says: "I want to walk home at night without rushing.",
      need: "safe",
      ratings: { organizer: 3, guard: 5, barber: 4, grandmother: 5 },
    },
    {
      id: "t4",
      says: "Help people earn more, and the rest gets easier.",
      need: "job",
      ratings: { organizer: 4, guard: 3, barber: 5, grandmother: 3 },
    },
    {
      id: "t5",
      says: "Spend it on something everyone can see.",
      need: null,
      ratings: { organizer: 1, guard: 5, barber: 4, grandmother: 2 },
    },
    {
      id: "t6",
      says: "Give it all to the people who need it most, even if that is only a few.",
      need: "stay",
      ratings: { organizer: 5, guard: 2, barber: 1, grandmother: 4 },
    },
    {
      id: "t7",
      says: "Split it evenly, so nobody can complain.",
      need: null,
      ratings: { organizer: 1, guard: 4, barber: 2, grandmother: 3 },
    },
  ],
  chapter: {
    real: {
      place: "Boston’s Ideas in Action",
      about:
        "Each year, Boston lets residents decide how to spend a small part of the city’s budget. People send in ideas, help turn them into proposals, and vote.",
      stands: {
        says: "Open. The city page lists $2 million for this round and 12 proposals on the ballot. Voting is set to begin on January 15, 2027, and each resident can pick five.",
        from: {
          title: "City of Boston, Ideas in Action",
          url: "https://www.boston.gov/departments/participatory-budgeting/ideas-action",
        },
      },
      facts: [
        {
          says: "In the last round, residents aged 11 and over could vote, whatever their citizenship. The city counted 4,841 votes. Eight projects shared $2.2 million, including help with housing stability, trades training and money workshops for young people.",
          from: {
            title: "City of Boston, February 2026",
            url: "https://www.boston.gov/news/mayor-wu-announces-winning-proposals-2026-participatory-budgeting-initiative",
          },
        },
        {
          says: "Ideas must be one-time costs. They can’t create permanent city jobs, and building work has to be on city property.",
          from: {
            title: "City of Boston, guide to this round",
            url: "https://www.boston.gov/sites/default/files/file/2026/06/PB%20ESummary%20FY27%20Cycle%20Eng.pdf",
          },
        },
      ],
      checked: "January 1, 2027",
    },
    chair: {
      who: "A teenager who is too young to vote",
      says: "They will live with this choice longer than anyone at the table, and no election has ever asked them.",
    },
    split: {
      kind: "money",
      title: "Now share out the $1 million",
      intro:
        "You ranked the projects. Money is a different question, because you can split it. Each note is $100,000.",
      pieces: 10,
      size: 100000,
      asks: [
        { who: "the barber", plan: "a", pieces: 4 },
        { who: "the tenant organizer", plan: "b", pieces: 5 },
        { who: "the crossing guard", plan: "c", pieces: 3 },
      ],
    },
    mix: "One shared building with youth programs by day, job classes in the evening and a housing lawyer twice a week.",
    next: {
      id: "newark-green",
      says: [
        "You just chose what comes first when there isn’t enough for everyone.",
        "In Newark, New Jersey, the budget is smaller, and only people aged 23 and under decide.",
      ],
    },
  },
};

const lark: Person[] = [
  person(
    "shoe",
    "the shoe repairer",
    "bca",
    "door last",
    "I have eleven regulars who can’t carry boots from the bus. They stop at the door for two minutes.",
    ["door", "First the parking, then the digging. I can’t lose both in one year."],
  ),
  person(
    "student",
    "the graduate student",
    "acb",
    "ride quick",
    "I ride this road twice a day. I wear a helmet, and I still write my blood type on my bag.",
    ["ride", "“Customers need parking” is what they said the year my friend was hit."],
  ),
  person(
    "nurse",
    "the night nurse",
    "cab",
    "quick last",
    "My bus sits behind parked cars. I’ve been late to people who were waiting for their medicine.",
    ["quick", "Forty people on my bus wait so that one car can park."],
  ),
  person(
    "florist",
    "the florist",
    "bac",
    "door ride",
    "My daughter rides to school on this road, and my van unloads on it. I want both to be fine.",
    ["door", "A bus lane at my curb means the van never stops. Flowers don’t walk in."],
  ),
];
const avenue: Scenario = {
  id: "cambridge-mass-ave",
  town: "Larkfield",
  title: "Which way will you get there?",
  sub: "A bike, a bus and a shop door all need the same side of the road.",
  tale: [
    "Larkfield Avenue is the long street that everyone uses. It’s where the bus runs, where the bikes go and where the shops are.",
    "The city will dig it up this spring. When it’s put back together, one thing can have the space beside the curb.",
    "You use the avenue too. Say what you think first. Then find out how your neighbors get where they’re going.",
  ],
  question: "What should the curb side of the avenue be for?",
  worry: "What worries you about rebuilding the avenue?",
  room: { has: "The avenue has room for", on: "on the avenue" },
  lead: "An avenue with",
  backdrop: "street",
  before: ["shops", "bus", "parking"],
  needs: [
    { id: "ride", name: "A bike ride without fear" },
    { id: "door", name: "A way to reach the shop door" },
    { id: "quick", name: "A bus that isn’t stuck" },
    { id: "last", name: "Shops that survive the work" },
  ],
  plans: [
    option(
      "A",
      "Protected cycling",
      {
        does: "Put a bike lane behind a curb for the whole avenue.",
        helps: "People who ride, and those who would if it felt safe",
        costs: "Most street parking goes, and vans stop farther away",
      },
      [
        ["A bike lane behind a curb", "bike", "ride"],
        ["Bike signals at the big corners", "signal", "ride"],
        ["Racks outside the shops", "bike", "ride door"],
      ],
    ),
    option(
      "B",
      "Business access",
      {
        does: "Keep short stops and loading at the curb, block by block.",
        helps: "Small shops, and customers who can’t walk far",
        costs: "Riders and buses stay mixed in with the cars",
      },
      [
        ["Twenty-minute stops on every block", "parking", "door"],
        ["Loading bays for vans", "truck", "door"],
        ["Help with rent while the street is dug up", "fund", "last"],
      ],
    ),
    option(
      "C",
      "Transit priority",
      {
        does: "Give buses their own lane and a green light when they arrive.",
        helps: "Bus riders, who are most of the people on the road",
        costs: "Less room to stop, and bikes share the bus lane",
      },
      [
        ["A lane only buses can use", "bus", "quick"],
        ["Lights that turn green for the bus", "signal", "quick"],
        ["Work done one block at a time", "rules", "last"],
      ],
    ),
  ],
  people: lark,
  thoughts: thoughts(lark, [
    ["Nobody should be afraid on the way to work.", "ride", "4545"],
    ["A shop that closes during the work won’t come back after it.", "last", "5345"],
    ["Move the most people, not the most cars.", "quick", "2553"],
    ["I need to stop right outside, even if it’s only for two minutes.", "door", "5135"],
    ["Do one block well before you touch the next.", "last", "5343"],
    ["If you can’t ride or take the bus, this isn’t your street.", null, "1311"],
    ["A street can’t be everything to everyone.", null, "3452"],
  ]),
  chapter: {
    real: {
      place: "Massachusetts Avenue in Cambridge",
      about:
        "Cambridge is rebuilding part of Massachusetts Avenue with separated bike lanes and bus lanes. A city law calls for 25 miles of separated bike lanes. Some shop owners worry about parking and the building work.",
      stands: {
        says: "Decided, and about to be built. The city expects to ask for bids early in 2027 and to start work from spring.",
        from: {
          title: "Cambridge Day, October 2026",
          url: "https://www.cambridgeday.com/2026/10/15/mass-ave-businesses-brace-for-construction-as-bike-lane-work-approaches/",
        },
      },
      facts: [
        {
          says: "Business owners told a local paper they were worried about losing customers during the work.",
          from: {
            title: "Cambridge Day, October 2026",
            url: "https://www.cambridgeday.com/2026/10/15/mass-ave-businesses-brace-for-construction-as-bike-lane-work-approaches/",
          },
        },
        {
          says: "The law covers 25 miles of separated bike lanes. Work on them had to be under way by November 30, 2026.",
          from: {
            title: "The Harvard Crimson, November 2026",
            url: "https://www.thecrimson.com/article/2026/11/13/cambridge-bike-lanes-status-update/",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A customer who can’t walk two blocks",
      says: "They don’t ride, and the bus step is too high. They’ve bought their bread here for thirty years.",
    },
    mix: "A bike lane behind a curb, loading bays on the side streets, and help with rent for shops while the work is outside their door.",
    next: {
      id: "biddeford-parking",
      says: [
        "You just decided what matters most at the curb.",
        "In Biddeford, Maine, the same few feet are wanted by different people at different hours of the day.",
      ],
    },
  },
};

const bend: Person[] = [
  person(
    "plumber",
    "the plumber",
    "acb",
    "drive home",
    "I drive this road with a water heater in the back. I can’t take that on a train.",
    ["drive", "A train station is ten years away. My next job is at two o’clock."],
  ),
  person(
    "cleaner",
    "the office cleaner",
    "bac",
    "ride drive",
    "It takes me two buses and a walk to cross one river. I can see the building from my window.",
    ["ride", "A river path is for people with time. I’d like to get some back."],
  ),
  person(
    "rower",
    "the rowing teacher",
    "cba",
    "river ride",
    "There’s a spot where the path is as wide as my shoulders. On the other side of the fence are six lanes.",
    ["river", "They’ll rebuild the road, and the river will get what’s left."],
  ),
  person(
    "elder",
    "the retired printer",
    "bca",
    "home river",
    "They cut this corner off for a train yard, and then for a highway. I’d like to walk to the water once.",
    ["home", "We’ve been the place other people drive through for sixty years."],
  ),
];
const switchyard: Scenario = {
  id: "allston-highway",
  town: "Switchyard Bend",
  title: "A highway, a river and a bend",
  sub: "The old road has to come down. What gets the space first?",
  tale: [
    "At Switchyard Bend, a highway runs on old stilts between a train yard and a river. The stilts are wearing out.",
    "Taking them down frees land the town hasn’t touched in sixty years. But at the narrowest point, the road, the tracks and the river path don’t all fit.",
    "You live on the bend. Say what you think first. Then hear who drives through it and who can’t get out of it.",
  ],
  question: "What should the new space serve first?",
  worry: "What worries you about such a big project?",
  room: { has: "The bend has room for", on: "on the bend" },
  lead: "A bend with",
  backdrop: "river",
  before: ["train", "truck"],
  needs: [
    { id: "drive", name: "A road that works during the work" },
    { id: "ride", name: "A faster way without a car" },
    { id: "river", name: "A way down to the river" },
    { id: "home", name: "A neighborhood joined up again" },
  ],
  plans: [
    option(
      "A",
      "Highway mobility",
      {
        does: "Rebuild the road on the ground and keep every lane open.",
        helps: "People who drive for work, and deliveries",
        costs: "The widest option, right beside the water",
      },
      [
        ["Every lane open while they build", "truck", "drive"],
        ["A straighter, safer road", "signal", "drive"],
        ["A wall that keeps the noise in", "floodwall", "home"],
      ],
    ),
    option(
      "B",
      "Public transportation",
      {
        does: "Build a new station, with trains and buses that meet there.",
        helps: "People who cross town without a car",
        costs: "It takes the longest, and uses land for tracks",
      },
      [
        ["A new station on the bend", "train", "ride"],
        ["Buses that meet every train", "bus", "ride"],
        ["Homes beside the station", "homes", "home"],
      ],
    ),
    option(
      "C",
      "Riverfront and pedestrian access",
      {
        does: "Widen the river path and build a bridge for people on foot.",
        helps: "Walkers, riders and families on the bend",
        costs: "Tighter lanes for cars, and a slower build",
      },
      [
        ["A river path wide enough for two", "trail", "river ride"],
        ["A footbridge over the road", "crossing", "home river"],
        ["New grass where the stilts stood", "trees", "river"],
      ],
    ),
  ],
  people: bend,
  thoughts: thoughts(bend, [
    ["Whatever they build, I’ll still live beside it when they’ve gone.", "home", "4455"],
    ["Ten years of roadworks is a long time in a small business.", "drive", "5423"],
    ["You should be able to reach the river without crossing a highway.", "river", "3455"],
    ["If the train is good, people will leave the car at home.", "ride", "2544"],
    ["Fewer lanes. People will manage.", null, "1254"],
    ["Don’t let perfect plans stop a safe road.", "drive", "5212"],
    ["Build the small things first, so we can see that it’s real.", null, "3445"],
  ]),
  chapter: {
    real: {
      place: "The Allston highway project in Boston",
      about:
        "The state plans to replace an aging stretch of the Massachusetts Turnpike in Allston. The project could also add a train station, called West Station, and change the land between the neighborhood and the Charles River.",
      stands: {
        says: "Under review. The state hired outside experts to look at the plan again, after losing most of a large federal grant. The review was due by the end of 2026, and we couldn’t find its result.",
        from: {
          title: "A Better City, January 2026",
          url: "https://www.abettercity.org/news-and-events/blog/i-90-allston-multimodal-project-update-january-2026",
        },
      },
      facts: [
        {
          says: "The federal government had granted $335 million to the project. It took back $327 million of that.",
          from: {
            title: "Commonwealth of Massachusetts, project updates",
            url: "https://www.mass.gov/info-details/allston-multimodal-transportation-project-latest-updates",
          },
        },
        {
          says: "That grant was about 17% of the expected cost. People still disagree about how much land the train yard should take.",
          from: {
            title: "A Better City, January 2026",
            url: "https://www.abettercity.org/news-and-events/blog/i-90-allston-multimodal-project-update-january-2026",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "A child who will be grown up when it opens",
      says: "They’re seven. If the work starts soon, they could be driving on it, or walking over it, at twenty.",
    },
    mix: "Fewer lanes at the narrowest point, a wider river path there, and room kept for a station even if it comes later.",
    next: {
      id: "franklin-street",
      says: [
        "You just decided what comes back when a big road comes down.",
        "Portland, Maine has made that choice about a street, and now needs the money.",
      ],
    },
  },
};

const fen: Person[] = [
  person(
    "mason",
    "the stonemason",
    "acb",
    "keep light",
    "Somebody cut every one of those arches by hand. We don’t have people who can do that anymore. I’m nearly the last.",
    ["keep", "Once it’s rubble, you can’t vote to put it back."],
  ),
  person(
    "waiter",
    "the waiter",
    "bca",
    "home street",
    "I serve dinner on this street five nights a week. I live an hour and ten minutes away.",
    [
      "home",
      "It’s a beautiful building. It’s been empty for three years, and nobody sleeps in it.",
    ],
  ),
  person(
    "neighbor",
    "the neighbor across the street",
    "cab",
    "light keep",
    "I’m not against homes. I have one window that gets the sun, and it faces that roof.",
    ["light", "Fourteen floors would put my kitchen in the dark by two o’clock."],
  ),
  person(
    "owner",
    "the café owner",
    "bca",
    "street home",
    "An empty building is a dead block. People cross to the other side of the street to avoid it.",
    ["street", "A museum piece with the lights off doesn’t buy coffee."],
  ),
];
const fennick: Scenario = {
  id: "berkeley-street",
  town: "Fennick Square",
  title: "The building from 1908",
  sub: "An old school, an empty block, and a city short of homes.",
  tale: [
    "The trade school on Fennick Square taught electricians for a century. It moved out, and its tall brick building has stood empty since.",
    "The square is a historic district. It’s also a place where hardly anyone who works there can afford to live.",
    "The owner will build something. You live around the corner. Say what you think first. Then look at the same block three ways.",
  ],
  question: "What should happen to the old school?",
  worry: "What worries you about changing this block?",
  room: { has: "The block has room for", on: "on the block" },
  lead: "A block with",
  backdrop: "street",
  before: ["school", "gate", "parking"],
  needs: [
    { id: "home", name: "Homes people here can afford" },
    { id: "keep", name: "The old building kept standing" },
    { id: "light", name: "Daylight on the street" },
    { id: "street", name: "Life at street level" },
  ],
  plans: [
    option(
      "A",
      "Preserve the building",
      {
        does: "Repair the school as it is, and open it for classes again.",
        helps: "People who love the square, and students",
        costs: "No more than a few homes, and it costs a lot",
      },
      [
        ["The old school, repaired by hand", "school", "keep"],
        ["Evening classes in the old workshops", "training", "street"],
        ["A quiet courtyard", "quiet", "light"],
      ],
    ),
    option(
      "B",
      "Redevelop with more homes",
      {
        does: "Take the school down and build fourteen floors of homes.",
        helps: "People who work nearby and can’t live there",
        costs: "The old building is gone, and so is some light",
      },
      [
        ["Four hundred homes, some at lower rents", "tower", "home"],
        ["Shops on the ground floor", "shops", "street"],
        ["A wide, sunny plaza", "square", "light street"],
      ],
    ),
    option(
      "C",
      "Adapt and expand",
      {
        does: "Keep the school’s front and put ten new floors behind it.",
        helps: "Some new neighbors, and some of the old building",
        costs: "Fewer homes than B, and less history than A",
      },
      [
        ["The old front with homes behind it", "school", "keep home"],
        ["A walkway through the block", "crossing", "street"],
        ["Upper floors set back from the street", "tower", "home light"],
      ],
    ),
  ],
  people: fen,
  thoughts: thoughts(fen, [
    ["People who keep a neighborhood running should be able to live in it.", "home", "4545"],
    ["Old buildings are how a place remembers.", "keep", "5243"],
    ["An empty building helps nobody.", "street", "4545"],
    ["Keeping only the front is keeping a mask.", "keep", "5232"],
    ["Ten floors is not a skyscraper.", null, "2415"],
    ["I’d give up some sun for a neighbor.", "light", "3514"],
    ["Say out loud how many of the homes will be affordable.", "home", "3544"],
  ]),
  chapter: {
    real: {
      place: "41 Berkeley Street in Boston’s South End",
      about:
        "A former technical college stands on this block in a protected historic district. The plan keeps and repairs its 1908 main building, and adds new homes, shops and a public passage.",
      stands: {
        says: "Approved, with conditions. On November 3, 2026, the South End Landmark District Commission voted 5 to 0 for a plan with 312 apartments. A smaller group still has to approve details such as materials and balconies.",
        from: {
          title: "South End Landmark District Commission, minutes",
          url: "https://www.boston.gov/sites/default/files/file/2026/12/%2811_3_26%29%20South%20End%20-%20APPROVED%20Meeting%20Minutes_0.pdf",
        },
      },
      facts: [
        {
          says: "The plan repairs the Franklin Union Building, from 1908. It adds 312 apartments, shops, an open plaza, a courtyard and a passage for people on foot.",
          from: {
            title: "City of Boston, November 2026",
            url: "https://www.boston.gov/news/new-life-historic-buildings-41-berkeley-street",
          },
        },
        {
          says: "The new part is 10 stories tall. Another old building on the site, on Appleton Street, would be partly taken down. Nobody spoke for or against the plan at that hearing.",
          from: {
            title: "South End Landmark District Commission, minutes",
            url: "https://www.boston.gov/sites/default/files/file/2026/12/%2811_3_26%29%20South%20End%20-%20APPROVED%20Meeting%20Minutes_0.pdf",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "Someone who will live there one day",
      says: "They don’t know it yet. They can’t come to the meeting, because they don’t live here.",
    },
    look: {
      kind: "before",
      title: "Slide between now and later",
      intro:
        "Pick an option, then move the slider. The drawing is a sketch for this exercise, not the real building or the real plan.",
    },
    mix: "The whole old school kept, homes on the empty ground behind it, and a third of them set at rents that people who work on the square can pay.",
    next: {
      id: "bethlehem-steel",
      says: [
        "You just weighed an old building against what people need now.",
        "In Bethlehem, Pennsylvania, the old building was a steelworks as big as a town.",
      ],
    },
  },
};

export default [budget, avenue, switchyard, fennick];
