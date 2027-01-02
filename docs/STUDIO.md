# Decision Studio

The organizer's side: set up a decision, follow a round, read the result and keep a report. It is a prototype for trying out, at `/studio`. The menu on every page opens it.

> [!IMPORTANT]
> Real people can't answer here yet. There is no invitation, no account and no shared database behind it. Everything shown is either a made-up example or a test answer.

## Pages

| Path | What it does |
|---|---|
| `/studio` | Every decision, by status and organization, with search, participation and recent activity. A first visit starts with three ways to begin. |
| `/studio/new` | Four steps: context, three alternatives, people, review. Drafts save as you type. It can start from a [ready-made question](../src/studio/starters.ts), and shows what people will see beside the form. |
| `/dashboard/:id` | While a round is open: how many have finished, and nothing else about that round (`DR-03`). After it closes: the results, a map of what led to what, and the Morph Studio. |
| `/report/:id` | The same results as a document. Print it or save it as a PDF, or download totals as CSV or the report as a web page. |

## What is kept, and where

| | Where | How long |
|---|---|---|
| The three made-up examples | In the code, [`samples.ts`](../src/studio/samples.ts) | Always the same |
| Decisions an organizer writes, with replies and the recorded decision | This browser | Until deleted |
| Test answers, including the thoughts people write | The open page only | Until the page reloads |

Answers never go into browser storage. The page warns before a reload clears them.

## One decision, round by round

1. Each person writes one thing that matters to them, before reading anyone else's. This is optional.
2. They score other people's thoughts, and any statements the organizer started with, from 1 to 5. Nobody is asked to score their own words, or the same words twice.
3. They rank the three alternatives, then say whether they could live with each one.
4. The organizer closes the round and sees the results.
5. In the **Morph Studio**, the organizer combines parts into a revised alternative, says which concerns it is written to answer, and chooses which alternative it replaces. Parts can be dragged or added with a button. The words are the organizer's own, and no AI writes or rates them.
6. Everyone ranks and answers again (`DR-04`). Round 1 stays as it was and can still be read.

To look at the Morph Studio without writing a decision, open the food pantry example. It can be tried there but not saved.

## What it counts

- **Preference:** how many people put each alternative first, second and third.
- **Acceptance:** a separate question with the experiment's five answers. People who gave no answer are shown, and never counted as a yes (`DR-01`).
- **What would need to change:** the reasons given by people who haven't accepted an alternative, most common first.
- **Common ground:** statements scored 4 or 5 by at least 75% of every group, where a group is everyone with the same first choice in round 1. A gap of 30 points or more is listed as a difference. Groups with fewer than five scores aren't compared. Then only the count for everyone is shown, from three scores up. These cut-offs are our guesses.

The dashboard leads with the recorded decision. Before there is one, it leads with the alternative that most people said they could live with. On a tie it leads with none. That is a count of answers, not a winner.

## The group order is unavailable on purpose

VESSOUL's ranking method belongs to Joe (`DR-09`). [`ranking-adapter.ts`](../src/studio/ranking-adapter.ts) is the one place to connect it. Until then it answers "unavailable", with the reason, and the pages show counts only. No other method stands in for it, including the one the Decision room uses.

## For developers

| File in [`src/studio`](../src/studio/types.ts) | Job |
|---|---|
| [`types.ts`](../src/studio/types.ts) | Decisions, rounds and answers |
| [`source.ts`](../src/studio/source.ts) | Reading and saving, behind one interface (`StudioSource`) |
| [`analytics.ts`](../src/studio/analytics.ts) | Every count, as pure functions |
| [`Morph.tsx`](../src/studio/Morph.tsx), [`part-drag.ts`](../src/studio/part-drag.ts) | The Morph Studio, and dragging parts with the same library as Quick Rank |
| [`connections.ts`](../src/studio/connections.ts) | The links in the map and its list, drawn by the experiment's `MapCanvas` |
| [`report.ts`](../src/studio/report.ts) | The report's sentences and the CSV |
| [`checks.ts`](../src/studio/checks.ts) | What a decision needs before it opens |
| [`studio.css`](../src/studio/studio.css) | Styles. Its first block sets the green, ivory and amber. |

The five answers, the counting of places and the made-up town come from [`src/experiment`](../src/experiment/measure.ts).

## Before real people use it

1. **A shared database**, with the plan approved first (`WORK-01`). The Decision room already has invite links, hidden results and saving rules. Writing a second `StudioSource` on top of them is likely less work than a new system.
2. **Hiding results on the server.** Here the page hides an open round. With real answers the server must (`DR-03`, `ROLE-05`).
3. **Five answers or three.** The app saves three Live-With answers, and the Studio offers five.
4. **Checking thoughts.** A thought shows to the next person straight away. A real group may want someone to check for names and insults first.
