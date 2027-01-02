# Research and ideas

What is known, what is only believed, and what to try next. Everything ranked here is a **proposal**. Scores are the auditor's judgment, not user data.

For outside evidence, hypotheses and measures, start with [the problem](research/problem-statement.md).

**On this page:** [What we know](#what-we-know) · [Assumptions to challenge](#assumptions-to-challenge) · [Top ten](#top-ten-across-every-list) · [Three small experiments](#three-small-experiments) · [All ideas](#all-ideas)

## What we know

| Label | Claim |
|---|---|
| Verified | An average can hide that a majority's first choice lost. [Method](METHOD.md#four-things-an-average-can-hide) has worked cases. |
| Verified | In a small group, one ranking can decide who leads. In the 3-minute challenge, four people are tied and the visitor's ranking breaks the tie. |
| Hypothesis | People can tell "I prefer it" from "I can live with it" without help |
| Hypothesis | Seeing an objection changes what the decision owner does |
| Hypothesis | People accept a result more when they can see how they shaped it |

No real participant results exist yet.

## Assumptions to challenge

1. **"More features will make it convincing."** One finished decision by a real group would do more than any feature below.
2. **"Ranking is the main event."** With two or three options, ranking adds little. The second question does the work, so test asking it first.
3. **"Arti should do more."** Arti is most useful after a "No". Elsewhere it competes with people talking to each other.
4. **"A 'No' is a problem to solve."** Sometimes it is the right answer. The app should be able to end with "we don't agree, and here is why".
5. **"Statewide questions attract people."** Nobody in the app can decide Maine's waterfront policy. A committee's meeting time is small, but it is really theirs to decide.

## Top ten, across every list

Each score is 1 to 5, and 5 is best. For effort, 5 means least work.

| | Idea | Impact | Feasible | Original | Effort | Fits VESSOUL | Total |
|---|---|---|---|---|---|---|---|
| 1 | Answer every "No" in writing (C1) | 5 | 4 | 4 | 3 | 5 | 21 |
| 2 | "What changed because of you" (P1) | 5 | 4 | 5 | 3 | 4 | 21 |
| 3 | Owner's sealed guess (X1) | 4 | 4 | 5 | 4 | 4 | 21 |
| 4 | One-page decision record (P2) | 4 | 5 | 3 | 4 | 5 | 21 |
| 5 | Show first choices beside the average (U1) | 3 | 5 | 2 | 5 | 5 | 20 |
| 6 | Arti checks the options for slant before ranking (A1) | 4 | 4 | 4 | 3 | 5 | 20 |
| 7 | Organizer's checklist (U2) | 4 | 5 | 2 | 4 | 4 | 19 |
| 8 | Ask Live-With on every option (C2) | 4 | 4 | 3 | 3 | 5 | 19 |
| 9 | The smallest change (I1) | 4 | 3 | 5 | 2 | 5 | 19 |
| 10 | Agree to disagree (C3) | 3 | 4 | 4 | 4 | 4 | 19 |

**If you do only one thing, do number 1.** It closes the biggest gap between what VESSOUL promises and what the app does.

## Three small experiments

Each needs little or no code.

| | Try | Learn | Stop if |
|---|---|---|---|
| **X1** | Before the reveal, the owner writes their own first choice and a guess at how many will say "No", and seals it in an envelope | Whether the result told the owner anything new | Their guesses are right three times in a row |
| **X2** | Five people who have never seen the site take the challenge, then say in their own words what the second question is for | Whether the idea lands in three minutes | Four of five explain it. Move on to a real decision. |
| **X3** | Two groups get the same real, low-stakes choice. One ranks and then answers. The other only answers Live-With for each option. | Whether ranking adds anything at this size | There's no difference. Drop ranking for small groups. |

Two groups can suggest an answer. They can't prove one.

## All ideas

### Overlooked product opportunities

| | Idea | Why |
|---|---|---|
| P1 | **"What changed because of you."** Each person privately sees which plan change came from their condition | The strongest reason to come back |
| P2 | **One-page decision record** to print or paste into minutes, with counts, conditions and answers | Committees already need this |
| P3 | **Check back.** Ask the same people 60 days later whether they can still live with it | Acceptance on the day isn't the whole story |
| P4 | **Who is missing?** Compare the roles invited with the roles affected before starting | No count can reveal someone who was never asked |
| P5 | **Paper kit.** A printable card and tally sheet | Reaches rooms without phones |
| P6 | **Templates** for decisions people can really make: meeting times, shared rooms, small budgets | A quicker start than a blank form |
| P7 | **Tell me when it's ready.** An opt-in message when a result shows | People now have to remember to return |
| P8 | **Facilitator view** for a projector, with counts only | Suits a live meeting |
| P9 | **Practice room** where a new organizer runs a made-up group | Builds confidence before real people arrive |
| P10 | **Languages.** Spanish first | Local decisions include people who don't read English easily |

### Usability

| | Improvement |
|---|---|
| U1 | Show first choices beside each average, so a surprise is visible at once |
| U2 | Give organizers a checklist: options, invite, three finished, reveal, ask, answer |
| U3 | Let people change a ranking before the reveal without removing it first |
| U4 | On phones, rank one person at a time on the Rank page (`A11Y-03`) |
| U5 | Say "2 of 6 people still to answer" where the organizer will see it |
| U6 | Show what an earlier round decided, not only how many ranked |
| U7 | Suggest softer wording for a condition that could identify someone (`DR-06`) |
| U8 | Done: real questions link to the challenge instead of showing made-up people (`CON-04`) |
| U9 | Explain "Morph" where it first appears, or say "combined plan" |
| U10 | Add a "last checked" date to each fact (`CON-02`) |

### Architecture

| | Improvement |
|---|---|
| R1 | Load and refresh one group at a time |
| R2 | Run one list of permission cases against the page, the server and a test database |
| R3 | Move pages out of `engine.js` one at a time, when each needs a real change |
| R4 | Load sign-in code after the first view |
| R5 | Record errors and failed saves without personal content, so problems surface before people report them |

### Original interactive experiences

| | Experience |
|---|---|
| I1 | **The smallest change.** Adjust one term of a plan and watch which stated conditions it meets. People still answer for themselves. |
| I2 | **Two doors.** See the same result as a vote and then as a Live-With count, side by side |
| I3 | **The empty chair.** Before ranking, the group names someone affected who isn't in the room and writes down what they'd need to ask that person |
| I4 | **Margins of the book.** Conditions appear as notes in the margin beside the exact line they object to |
| I5 | **How the plan grew.** Turn the pages of a decision's versions, each showing the condition that caused the change |

### Ask Arti

| | Improvement |
|---|---|
| A1 | Check the options for uneven wording before anyone ranks. A person decides. |
| A2 | Show which facts each answer used |
| A3 | After a "No", offer one question that helps the person say what would change it, and let them skip it |
| A4 | Keep a set of test questions, including attempts to make Arti pick a winner, and run them before each change to its instructions |
| A5 | Say "nobody has told me that" as a clear, separate kind of answer |

### Collective decision-making

| | Improvement |
|---|---|
| C1 | A decision owner answers each condition in writing: met, partly met or not met, and why |
| C2 | Ask Live-With about every option, not only the leader. The most accepted plan may not be the favorite. |
| C3 | Let a group end honestly with "we don't agree", and record why |
| C4 | Count everyone invited, not only those who ranked (`MEAS-01`) |
| C5 | Say how sensitive the result is: "one more ranking could change who leads" |

C2 and C5 sit beside the ranking and don't change it. Joe should still see them first (`DR-09`).
