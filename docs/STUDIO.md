# Decision Studio

The organizer's side: set up a decision, follow a round, read the result and keep a report. It is a prototype for trying out, at `/studio`. The menu on every page opens it.

> [!IMPORTANT]
> Real people can't answer here yet. There is no invitation, no account and no shared database behind it. Everything shown is either a made-up example or a test answer.

## Pages

| Path | What it does |
|---|---|
| `/studio` | Every decision, by status and organization, with search, participation and recent activity |
| `/studio/new` | Four steps: context, three alternatives, people, review. Drafts save as you type. |
| `/dashboard/:id` | While a round is open: how many have finished, and nothing else (`DR-03`). After it closes: the results. |
| `/report/:id` | The same results as a document. Print it or save it as a PDF, or download totals as CSV or the report as a web page. |

## What is kept, and where

| | Where | How long |
|---|---|---|
| The three made-up examples | In the code, [`samples.ts`](../src/studio/samples.ts) | Always the same |
| Decisions an organizer writes, with replies and the recorded decision | This browser | Until deleted |
| Test answers | The open page only | Until the page reloads |

Answers never go into browser storage. The page warns before a reload clears them.

## What it counts

- **Preference:** how many people put each alternative first, second and third.
- **Acceptance:** a separate question with the experiment's five answers. People who gave no answer are shown, and never counted as a yes (`DR-01`).
- **What would need to change:** the reasons given by people who haven't accepted an alternative, most common first.
- **Common ground:** statements scored 4 or 5 by at least 75% of every group, where a group is everyone with the same first choice in round 1. A gap of 30 points or more is listed as a difference. Groups with fewer than five scores aren't compared. These cut-offs are our guesses.

The dashboard leads with the recorded decision. Before there is one, it leads with the alternative that most people said they could live with. On a tie it leads with none. That is a count of answers, not a winner.

## The group order is unavailable on purpose

VESSOUL's ranking method belongs to Joe (`DR-09`). [`ranking-adapter.ts`](../src/studio/ranking-adapter.ts) is the one place to connect it. Until then it answers "unavailable", with the reason, and the pages show counts only. No other method stands in for it, including the one the Decision room uses.

## For developers

| File in [`src/studio`](../src/studio/types.ts) | Job |
|---|---|
| [`types.ts`](../src/studio/types.ts) | Decisions, rounds and answers |
| [`source.ts`](../src/studio/source.ts) | Reading and saving, behind one interface (`StudioSource`) |
| [`analytics.ts`](../src/studio/analytics.ts) | Every count, as pure functions |
| [`report.ts`](../src/studio/report.ts) | The report's sentences and the CSV |
| [`checks.ts`](../src/studio/checks.ts) | What a decision needs before it opens |
| [`studio.css`](../src/studio/studio.css) | Styles. Its first block sets the green, ivory and amber. |

The five answers, the counting of places and the made-up town come from [`src/experiment`](../src/experiment/measure.ts).

## Before real people use it

1. **A shared database**, with the plan approved first (`WORK-01`). The Decision room already has invite links, hidden results and saving rules. Writing a second `StudioSource` on top of them is likely less work than a new system.
2. **Hiding results on the server.** Here the page hides an open round. With real answers the server must (`DR-03`, `ROLE-05`).
3. **Five answers or three.** The app saves three Live-With answers, and the Studio offers five.
4. **A second round.** The examples show one, but an organizer can't start one yet. It needs the Morph step.
