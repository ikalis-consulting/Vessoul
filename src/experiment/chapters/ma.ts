import type { Scenario } from "../story";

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
      id: "portland-stadium",
      says: [
        "You just chose what comes first when there isn’t enough for everyone.",
        "On the Maine coast, the thing in short supply is the waterfront itself.",
      ],
    },
  },
};

export default [budget];
