import type { Scenario } from "../story";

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

export default [campus];
