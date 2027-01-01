# Insights

How the Atlas works out what is worth talking about after people rank. For the method itself, see [How the method works](METHOD.md).

> [!IMPORTANT]
> This is an **experimental Community Atlas method**. It is separate from VESSOUL's own methodology. The cut-offs are our guesses, and no real group has tested them.

- It uses fixed rules, not AI. The same rankings always give the same insights.
- It changes nothing. The group's order still comes from the one ranking function (`DR-09`).
- It reads only rankings the reader was already sent, after the organizer shows the result (`DR-03`).
- It never treats a high place as a yes (`DR-01`).

## What counts

| What comes in | What happens |
|---|---|
| A whole ranking from the person themselves | Counted |
| Two rankings from one person | The later one counts. The earlier one is listed as replaced. |
| A ranking with an option missing, unknown or used twice | Left out, with the reason |
| A ranking made before the options changed | Left out, because it ranks other options |
| A proxy: a ranking filled in for someone | Kept in its own list and never counted. An answer on it is never counted either. |
| A Live-With answer given for an earlier result | Shown as not answered until the person answers again (`DR-04`) |

## What is worked out

| | Calculation | How |
|---|---|---|
| 1 | Normalized Borda | An option gets a point for every option below it. Points are shown as a share of the most possible, from 0 to 1. |
| 2 | Average place | The mean of the places people gave it |
| 3 | First choices | How many people put it first |
| 4 | Last choices | How many people put it last |
| 5 | Top two | How many people put it first or second |
| 6 | Two at a time | For each pair, how many people put one above the other. More than half wins. |
| 7 | Circles | Sets of options that beat each other in a loop, so no order satisfies every pair |
| 8 | Ties | Options that share a place are marked as tied |
| 9 | Spread | How far apart the places are: 0 when everyone agrees, 1 when half say first and half say last |
| 10 | Stability | The order is worked out again with each ranking left out in turn |
| 11 | Who has ranked | Who was expected, and who hasn't ranked yet |
| 12 | Who can live with it | Yes, yes with a concern, no, and not answered |

### Two ways to order the options

| Method | Rule | Used for |
|---|---|---|
| **Average place** (`legacy`) | The lowest average place leads. A tie goes to the option with more first choices. | Every real result |
| **Normalized Borda** (`borda`) | The most points lead. Options level on points share the place. | Comparing, under "See every count" |

When everyone ranks every option, both give the same order except in a tie.

## The seven insights

They need at least three counted rankings. Each has a title, an explanation, its numbers, how it was worked out, what it doesn't show, and a question to ask next.

| Insight | Rule | Setting |
|---|---|---|
| Unresolved objection | At least 1 person said no | `rejections` |
| Unstable result | Leaving out 1 ranking changes what leads at least once | `unstableChanges` |
| Ranking conflict | A leader loses at least 1 pair | `conflictLosses` |
| Hidden compromise | In the top two for 75% or more, first for 25% or fewer, and no option is the favorite of more than half | `compromiseTopTwo`, `compromiseFirst`, `compromiseMajority` |
| Divided preferences | First for 30% or more, and last for 30% or more | `dividedFirst`, `dividedLast` |
| Acceptance gap | Leads, people have been asked, and fewer than 50% said they can live with it | `gapPlace`, `gapAccept` |
| Missing perspectives | At least 1 expected person or seat hasn't ranked | `missing` |

In a Decision room, the seats listed with the question are the ones expected. A Rank board has no list, so this insight doesn't appear there.

## Limits

- In a group of three to five, one ranking carries a lot of weight, so "Unstable result" is common.
- With three options, "top two" only means "not last".
- An insight says where to look. It doesn't say why people answered as they did.

## For developers

The code is in [`src/atlas/insights`](../src/atlas/insights/index.ts), one file for each job:

| File | Job |
|---|---|
| [`rankingEngine.ts`](../src/atlas/insights/rankingEngine.ts) | Sorts rankings into counted, proxy and rejected. Orders the options. |
| [`pairwiseAnalysis.ts`](../src/atlas/insights/pairwiseAnalysis.ts) | Pairs and circles |
| [`agreementAnalysis.ts`](../src/atlas/insights/agreementAnalysis.ts) | First, last and top-two counts, and spread |
| [`stabilityAnalysis.ts`](../src/atlas/insights/stabilityAnalysis.ts) | Leaves out one ranking at a time |
| [`acceptanceAnalysis.ts`](../src/atlas/insights/acceptanceAnalysis.ts) | Counts explicit answers only |
| [`insightRules.ts`](../src/atlas/insights/insightRules.ts) | The seven rules and their settings |

```ts
const result = analyzeDecision(
  {
    options: ["meters", "overnight", "garage"],
    ballots: [{ participant: "p1", order: ["meters", "garage", "overnight"] }],
    expected: ["Renter", "Shop owner"],
  },
  (id) => LABELS[id],
  { dividedFirst: 0.4 }, // change any cut-off
);
```

It is made of pure functions: nothing is saved, sent or read from the page. The tests are in [`atlas-insights.test.ts`](../src/test/atlas-insights.test.ts).
