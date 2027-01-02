import type { Person, Scenario } from "../story";
import { option, person, thoughts } from "./make";

// Washington, D.C. Facts are documented and sourced. Towns, people, words and numbers outside `real` are made up (CON-04).

const campus: Scenario = {
  id: "rfk-campus",
  town: "Kestrel Landing",
  title: "180 acres, one city",
  sub: "When a city remakes a whole riverside, who should it serve first?",
  tale: [
    "For years these 180 acres beside the river were mostly parking lots. Now a new stadium is coming. That part is settled.",
    "Everything around the stadium will take many years to build. What goes first gets the best land and the first money. What goes last may wait a long time.",
    "You live nearby. Say what you think first. Then find out what the others need, and try drawing the map yourself.",
  ],
  question: "What should be built first around the new stadium?",
  worry: "What worries you about building on this land?",
  room: { has: "The first stage has room for", on: "in the first stage" },
  lead: "A first stage with",
  backdrop: "river",
  before: ["parking", "stadium", "parking"],
  needs: [
    { id: "rent", name: "Rents that people can keep paying" },
    { id: "river", name: "A riverbank open to everyone" },
    { id: "jobs", name: "Jobs that last past opening day" },
    { id: "calm", name: "Streets that still work on event nights" },
  ],
  plans: [
    {
      id: "a",
      letter: "A",
      name: "Sports and entertainment",
      does: "Open a music hall, restaurants and hotels beside the stadium.",
      helps: "Visitors, hotel staff and the city’s budget",
      costs: "Loud nights, while homes and fields have to wait",
      parts: [
        {
          id: "a1",
          name: "A music hall open all year",
          say: "a music hall open all year",
          art: "stage",
          needs: ["jobs"],
        },
        {
          id: "a2",
          name: "Places to eat run by local owners",
          say: "places to eat run by local owners",
          art: "shops",
          needs: ["jobs"],
        },
        {
          id: "a3",
          name: "A bus lane for event nights",
          say: "a bus lane for event nights",
          art: "bus",
          needs: ["calm"],
        },
      ],
    },
    {
      id: "b",
      letter: "B",
      name: "Affordable housing",
      does: "Build homes first, many at rents that local workers can pay.",
      helps: "Renters, and families priced out nearby",
      costs: "Less room for venues, and less income early on",
      parts: [
        {
          id: "b1",
          name: "Homes with limits on rent",
          say: "homes with limits on rent",
          art: "homes",
          needs: ["rent"],
        },
        {
          id: "b2",
          name: "First pick of homes for nearby renters",
          say: "first pick of homes for nearby renters",
          art: "key",
          needs: ["rent"],
        },
        {
          id: "b3",
          name: "A clinic and a grocery store",
          say: "a clinic and a grocery store",
          art: "clinic",
          needs: ["jobs"],
        },
      ],
    },
    {
      id: "c",
      letter: "C",
      name: "Public recreation",
      does: "Open sports fields, a pool and a river trail before the rest.",
      helps: "Children, teams and people who walk by the river",
      costs: "Upkeep every year, and few new homes or jobs",
      parts: [
        {
          id: "c1",
          name: "A trail along the whole river",
          say: "a trail along the whole river",
          art: "trail",
          needs: ["river"],
        },
        {
          id: "c2",
          name: "Public fields, free to use",
          say: "public fields, free to use",
          art: "field",
          needs: ["river"],
        },
        {
          id: "c3",
          name: "Car-free streets beside the homes",
          say: "car-free streets beside the homes",
          art: "quiet",
          needs: ["calm"],
        },
      ],
    },
  ],
  people: [
    {
      id: "nurse",
      name: "the night nurse",
      order: ["b", "c", "a"],
      says: "I’ve rented four blocks from here for eleven years. Each time something new opens nearby, my rent goes up.",
      needs: ["rent", "calm"],
      worry: {
        plan: "a",
        need: "calm",
        says: "I work nights and sleep by day. Where will everyone park, and when will it be quiet?",
      },
    },
    {
      id: "usher",
      name: "the stadium usher",
      order: ["a", "b", "c"],
      says: "A handful of game days is not a job. A music hall would give me shifts in February.",
      needs: ["jobs", "rent"],
      worry: {
        plan: "c",
        need: "jobs",
        says: "Grass is lovely. It doesn’t give me any hours.",
      },
    },
    {
      id: "rower",
      name: "the rowing coach",
      order: ["c", "b", "a"],
      says: "My team carries its boats across a parking lot and through a gap in a fence. That is our way to the river.",
      needs: ["river", "calm"],
      worry: {
        plan: "a",
        need: "river",
        says: "A terrace for diners can turn into a fence for everyone else.",
      },
    },
    {
      id: "cook",
      name: "the food truck owner",
      order: ["a", "c", "b"],
      says: "On event nights I sell out by eight. Every other night I drive somewhere else.",
      needs: ["jobs", "river"],
      worry: {
        plan: "b",
        need: "jobs",
        says: "If it’s all homes, nobody stays out past dinner.",
      },
    },
  ],
  thoughts: [
    {
      id: "t1",
      says: "People who live here now should still be here in ten years.",
      need: "rent",
      ratings: { nurse: 5, usher: 5, rower: 4, cook: 3 },
    },
    {
      id: "t2",
      says: "The river belongs to everyone, not only to people with tickets.",
      need: "river",
      ratings: { nurse: 4, usher: 4, rower: 5, cook: 4 },
    },
    {
      id: "t3",
      says: "We need jobs that last all year.",
      need: "jobs",
      ratings: { nurse: 4, usher: 5, rower: 3, cook: 5 },
    },
    {
      id: "t4",
      says: "On event nights I can’t even get to my own street.",
      need: "calm",
      ratings: { nurse: 5, usher: 3, rower: 4, cook: 2 },
    },
    {
      id: "t5",
      says: "Build whatever pays for the rest.",
      need: null,
      ratings: { nurse: 2, usher: 4, rower: 1, cook: 5 },
    },
    {
      id: "t6",
      says: "No more buildings over six floors.",
      need: null,
      ratings: { nurse: 4, usher: 1, rower: 5, cook: 2 },
    },
    {
      id: "t7",
      says: "Put the promises about homes in writing, with dates.",
      need: "rent",
      ratings: { nurse: 5, usher: 4, rower: 4, cook: 4 },
    },
  ],
  chapter: {
    real: {
      place: "Washington’s RFK campus",
      about:
        "The city is rebuilding 180 acres between the Anacostia River and the Kingman Park and Hill East neighborhoods, around a new football stadium.",
      stands: {
        says: "Partly decided. In December 2026 the D.C. Council approved the master plan, which allows 5,500 to 6,500 homes, 30% of them affordable. Zoning and a review of each project come next. The plan sets no schedule for the homes.",
        from: {
          title: "UrbanTurf, December 2026",
          url: "https://dc.urbanturf.com/articles/blog/plans_approved_shovels_pending_where_rfk_and_hill_east_development_stands/25250",
        },
      },
      facts: [
        {
          says: "The stadium will seat 65,000 and is expected to open in 2030. A planned parking garage across from homes in Kingman Park is still disputed, and its design goes back to a federal commission in early 2027.",
          from: {
            title: "TANTV, December 2026",
            url: "https://www.tantvnews.com/commanders-stadium-plan-clears-council-design-review/",
          },
        },
        {
          says: "The city’s planning office received more than 3,000 comments on the draft plan, from more than 1,200 people.",
          from: {
            title: "D.C. Office of Planning",
            url: "https://planning.dc.gov/page/rfk-campus-master-plan-0",
          },
        },
      ],
      checked: "January 1, 2027",
    },
    chair: {
      who: "A renter who lives across the street",
      says: "Their lease ends next summer. They’ve heard about the plans only from posters on a fence.",
    },
    split: {
      kind: "land",
      title: "Now draw the map",
      intro:
        "You ranked what should come first. Land can be shared, so try it. Each plot is 10 acres, and the stadium already has its own land.",
      pieces: 15,
      size: 10,
      asks: [
        { who: "the stadium usher", plan: "a", pieces: 5 },
        { who: "the night nurse", plan: "b", pieces: 6 },
        { who: "the rowing coach", plan: "c", pieces: 6 },
      ],
    },
    mix: "Homes with limits on rent and a public river trail in the first stage, with part of the event income set aside for the streets nearby.",
    next: {
      id: "boston-budget",
      says: [
        "You just decided what comes first when a city can’t build everything at once.",
        "In Boston, residents make a choice like that with part of the city’s budget.",
      ],
    },
  },
};

const span: Person[] = [
  person(
    "barber",
    "the barber",
    "cba",
    "stay trade",
    "I’ve been in this chair since 1998. I’ve seen what happens to the rent when they start planting trees.",
    ["stay", "A splash pad won’t pay my lease when the lease doubles."],
  ),
  person(
    "coach",
    "the swimming coach",
    "abc",
    "play cross",
    "My kids live ten minutes from a river, and most of them have never touched it.",
    ["play", "Housing money is good. But children are only nine for one year."],
  ),
  person(
    "baker",
    "the woman who sells pies from home",
    "bca",
    "trade stay",
    "I sell forty pies a week from my kitchen. Give me a counter and watch.",
    ["trade", "People come for a view, buy a coffee from some company, and go home."],
  ),
  person(
    "aide",
    "the home care worker",
    "acb",
    "cross play",
    "My clients are on the other side. In the rain, that bridge is the longest mile in the city.",
    ["cross", "Shops are fine. I need a way over that isn’t beside a highway."],
  ),
];
const osprey: Scenario = {
  id: "bridge-park",
  town: "Osprey Crossing",
  title: "The park that could raise the rent",
  sub: "A beautiful thing is coming. Who will still be here to enjoy it?",
  tale: [
    "An old road bridge at Osprey Crossing is out of use, and its piers still stand in the river. The plan is to build a park on top of them.",
    "One side of the river has money. The other side has waited a long time for something good. People there have seen what comes after something good.",
    "There is money for one thing before the park opens. You live on the side that waited. Say what you think first. Then hear from your neighbors.",
  ],
  question: "What should the money pay for before the park opens?",
  worry: "What worries you about a new park?",
  room: { has: "The first stage has room for", on: "in the first stage" },
  lead: "A first stage with",
  backdrop: "river",
  before: ["trees", "homes"],
  needs: [
    { id: "stay", name: "A way to stay as rents rise" },
    { id: "trade", name: "A chance for local sellers" },
    { id: "play", name: "Somewhere for children to go" },
    { id: "cross", name: "An easy walk across" },
  ],
  plans: [
    option(
      "A",
      "Community amenities",
      {
        does: "Build the best park first, with play areas and a stage.",
        helps: "Children, walkers and families on both sides",
        costs: "Rents may rise before any help arrives",
      },
      [
        ["A playground over the water", "play", "play"],
        ["A wide, well-lit path across", "trail", "cross"],
        ["A dock for free canoe trips", "boat", "play cross"],
      ],
    ),
    option(
      "B",
      "Local economic development",
      {
        does: "Train neighbors and give local sellers the first stalls.",
        helps: "People who want to work in the park or sell there",
        costs: "A plainer park, and not every business lasts",
      },
      [
        ["Stalls for sellers from the neighborhood", "market", "trade"],
        ["Training for jobs building the park", "training", "trade"],
        ["Small loans for shops nearby", "fund", "trade stay"],
      ],
    ),
    option(
      "C",
      "Anti-displacement investments",
      {
        does: "Buy homes now and keep their rents low for good.",
        helps: "Renters and longtime owners near the bridge",
        costs: "The park opens later, with less in it",
      },
      [
        ["Homes owned by the neighborhood", "homes", "stay"],
        ["Help for renters who want to buy", "key", "stay"],
        ["A free lawyer for tenants", "rules", "stay"],
      ],
    ),
  ],
  people: span,
  thoughts: thoughts(span, [
    ["I want the park, and I want to be here when it opens.", "stay", "5455"],
    ["We always get asked last and told first.", null, "5344"],
    ["Children on this side deserve the good playground.", "play", "3545"],
    ["Spend all of it on housing. A park can wait.", "stay", "5132"],
    ["If the money is made here, it should stay here.", "trade", "5354"],
    ["You can’t stop rents from rising, so you may as well enjoy the park.", null, "1324"],
    ["Show me the rules in writing before you show me a drawing.", null, "5244"],
  ]),
  chapter: {
    real: {
      place: "Washington’s 11th Street Bridge Park",
      about:
        "A park is planned on the old piers of a bridge over the Anacostia River. It would link Navy Yard and Anacostia. The group behind it started investing in homes and jobs nearby before building the park.",
      stands: {
        says: "Close to being built. The city began looking for a builder on December 21, 2026. Work is expected to start in spring 2027, and the park to open in late 2029.",
        from: {
          title: "Hill Rag, December 2026",
          url: "https://www.hillrag.com/2026/12/22/ddot-seeks-builder-for-11th-street-bridge-park/",
        },
      },
      facts: [
        {
          says: "More than $150 million has gone into affordable homes, job training and small businesses nearby, before the park exists.",
          from: {
            title: "Hill Rag, December 2026",
            url: "https://www.hillrag.com/2026/12/22/ddot-seeks-builder-for-11th-street-bridge-park/",
          },
        },
        {
          says: "The plan came out of more than 1,000 meetings. It includes a café, an environmental center, an outdoor theater and a place to launch kayaks.",
          from: {
            title: "Hill Rag, December 2026",
            url: "https://www.hillrag.com/2026/12/22/ddot-seeks-builder-for-11th-street-bridge-park/",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "Someone who already moved away",
      says: "They grew up three streets from the bridge. Their rent went up when the first drawings came out.",
    },
    mix: "Homes bought before the work starts, a simple path across on the first day, and the best stalls kept for people from the neighborhood.",
    next: {
      id: "chinatown-stitch",
      says: [
        "You just asked who a beautiful new place is really for.",
        "In Philadelphia, people near a buried highway want the same thing in writing.",
      ],
    },
  },
};

const mer: Person[] = [
  person(
    "lunch",
    "the sandwich maker",
    "bac",
    "feet keep",
    "I used to make two hundred sandwiches by noon. On Fridays now, I make thirty.",
    ["feet", "Tourists come twice a year. I need the same faces every Tuesday."],
  ),
  person(
    "renter",
    "the law clerk",
    "acb",
    "home night",
    "I work downtown and live an hour out. I walk past eleven empty floors to catch my train.",
    ["home", "Filling offices again won’t give anyone a place to live."],
  ),
  person(
    "bass",
    "the bass player",
    "cab",
    "night home",
    "There’s one stage left downtown. After the show, there’s nowhere to go and nobody on the street.",
    ["night", "Offices close at five. That’s when a city should start."],
  ),
  person(
    "guard",
    "the security guard",
    "bca",
    "keep feet",
    "My building had nine hundred people in it. Now it’s me and the plants.",
    ["keep", "Turn it into apartments and you need one guard, not twelve."],
  ),
];
const offices: Scenario = {
  id: "downtown-dc",
  town: "Meridian",
  title: "Eleven empty floors",
  sub: "The offices emptied. What should fill them?",
  tale: [
    "Downtown Meridian was built for people who came at nine and left at five. Then they stopped coming every day.",
    "The lunch places closed first. Now whole floors are dark, and the city earns less tax from every one of them.",
    "The city can help with one kind of change this year. You pass through every day. Say what you think first. Then find out who is still there.",
  ],
  question: "What should bring downtown back?",
  worry: "What worries you about downtown?",
  room: { has: "Downtown has room for", on: "downtown" },
  lead: "A downtown with",
  backdrop: "street",
  before: ["office", "office", "shops"],
  needs: [
    { id: "home", name: "Somewhere to live near work" },
    { id: "feet", name: "People on the sidewalk by day" },
    { id: "night", name: "Something open after dark" },
    { id: "keep", name: "Jobs for people who work here now" },
  ],
  plans: [
    option(
      "A",
      "Convert offices into housing",
      {
        does: "Give a tax break to owners who turn offices into homes.",
        helps: "People who want to live near their work",
        costs: "Less tax for years, and most rents will be high",
      },
      [
        ["Homes on the empty floors", "tower", "home"],
        ["A grocery store on the ground floor", "shops", "feet home"],
        ["A share of homes at lower rents", "key", "home"],
      ],
    ),
    option(
      "B",
      "Attract employers",
      {
        does: "Help new companies move in, and fix up the offices.",
        helps: "Lunch places, guards, cleaners and shops",
        costs: "Companies may leave again, or stay home on Fridays",
      },
      [
        ["Cheap floors for new companies", "office", "feet keep"],
        ["Hiring that starts with local people", "training", "keep"],
        ["A bus that comes every five minutes", "bus", "feet"],
      ],
    ),
    option(
      "C",
      "Create cultural destinations",
      {
        does: "Open stages, studios and night markets in empty places.",
        helps: "Artists, visitors and people who stay out late",
        costs: "It needs public money, and quiet weeks are hard",
      },
      [
        ["A stage in an old bank", "stage", "night"],
        ["A night market every weekend", "market", "night feet"],
        ["Cheap studios on the upper floors", "workshops", "keep"],
      ],
    ),
  ],
  people: mer,
  thoughts: thoughts(mer, [
    ["A downtown nobody sleeps in is only half a place.", "home", "3553"],
    ["Don’t forget the people who clean the building.", "keep", "5445"],
    ["The offices aren’t coming back. Say it and move on.", null, "1542"],
    ["I want to hear music when I come out of the station.", "night", "3454"],
    ["Give the tax break only if the rents are low.", "home", "4443"],
    ["Make everyone come back five days a week.", "feet", "5115"],
    ["Try it in one building first.", null, "3434"],
  ]),
  chapter: {
    real: {
      place: "downtown Washington",
      about:
        "Many downtown offices emptied after 2020. The city gives a 20-year tax break to owners who turn offices into homes, and wants 15,000 more people to live downtown.",
      stands: {
        says: "Under way. In January 2026 the city counted 1,904 homes made from offices in 2024 and 2025, about 1,803 being built, and 4,258 more planned.",
        from: {
          title: "D.C. Deputy Mayor for Planning, January 2026",
          url: "https://dmped.dc.gov/node/1814426",
        },
      },
      facts: [
        {
          says: "The largest project so far turns two office buildings into 532 apartments. Sixty of them will stay affordable for good.",
          from: {
            title: "D.C. Deputy Mayor for Planning, January 2026",
            url: "https://dmped.dc.gov/node/1814426",
          },
        },
        {
          says: "The first building finished with help from the tax break opened in October 2026, with 157 apartments. Before the change, its offices were about half rented.",
          from: {
            title: "Smart Cities Dive, 2026",
            url: "https://www.smartcitiesdive.com/news/recent-office-to-residential-conversions-dc/833355/",
          },
        },
        {
          says: "In the middle of 2026, about 22% of the city’s office space was empty.",
          from: {
            title: "CBRE, Washington office figures",
            url: "https://www.cbre.co.uk/insights/figures/washington-dc-office-figures-q2-2026",
          },
        },
      ],
      checked: "January 2, 2027",
    },
    chair: {
      who: "The night cleaner of an empty building",
      says: "They had nine floors. Now they have two. Nobody has told them what the building will be next year.",
    },
    mix: "Homes on the upper floors, a stage and a grocery store at street level, and the jobs in the building offered first to people who already worked there.",
    next: {
      id: "berkeley-street",
      says: [
        "You just decided what empty offices should turn into.",
        "In Boston, the empty building was a school from 1908, and some people want it left alone.",
      ],
    },
  },
};

export default [campus, osprey, offices];
