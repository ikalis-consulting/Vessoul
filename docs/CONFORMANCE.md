# Conformance

How the code compares with the [product rules](RULES.md), and what's still undecided.

**Updated January 1, 2027 for Decision Review (DR-02/DR-04).** Other entries retain the December audit scope. **Checked December 29, 2026**, by reading the code at commit `c0454b7`. Later that day an audit fixed some differences and updated the rows for `DR-06`, `DR-10`, `A11Y-03`, `ARTI-03`, `CON-04` and `PAGE-01`. See [Known issues](KNOWN_ISSUES.md).

**On this page:** [Summary](#summary) · [Where the code differs](#where-the-code-differs) · [Every required rule](#every-required-rule) · [Questions to settle](#questions-to-settle)

| Status | Meaning |
|---|---|
| ✅ **Met** | The code does this |
| 🟡 **Partly** | Some of it is there |
| ❌ **Differs** | The code does something else |
| ⬜ **Not built** | There's no code for it yet |
| ❔ **Not checked** | Needs a live test, a device or a person |

"Met" describes the code. It isn't a claim that the method works.

## Summary

<!-- check:summary -->
| Required rules | ✅ Met | 🟡 Partly | ❌ Differs | ⬜ Not built | ❔ Not checked |
|---|---|---|---|---|---|
| 34 | 18 | 9 | 2 | 0 | 5 |

The strongest part is protecting answers: who can change one, and when a result can be seen. Decision Review now gives the organizer a written-response workflow after a “No”; the other open differences below remain.

## Where the code differs

These are the ones to look at first.

| Rule | The rule says | The code does |
|---|---|---|
| `DR-10` | A random order that stays the same for each person | The Decision room now does this. The Rank page still shows everyone the same order. |
| `DR-04` | An answer belongs to an exact version | The Decision room ties an answer to the full order. The Rank page ties it only to the first choice, so an answer stands when the places below change. |
| `ROLE-01` | Guests can ask Arti | Guests are asked to sign in. This was a deliberate security fix. See [question 1](#questions-to-settle). |
| `ROLE-03` | Participants can propose a plan | People who joined by link without an account can't add options. Signed-in people taking part can. |
| `CON-02` | A "last checked" date on every public fact | Facts have source links. One date in the footer covers all of them. |

Details that could help someone misuse the site aren't written here. They go to the owner directly.

## Every required rule

<details open>
<summary><strong>Decisions</strong></summary>

| Rule | Status | What the code does | Where |
|---|---|---|---|
| `DR-01` | ✅ Met | Counts only an explicit answer. Missing answers have their own count. Tested. | [`accept.ts`](../src/atlas/accept.ts) |
| `DR-02` | ✅ Met | In Decision rooms, the organizer is decision owner. A revealed current group result cannot close with an unanswered current concern or “No”; replies are written and retained by exact condition/version. Small/unrevealed rounds can still close. | [`review.ts`](../src/atlas/review.ts), [`atlas.functions.ts`](../src/lib/atlas.functions.ts) |
| `DR-03` | 🟡 Partly | Nobody is sent the order before it's shown. Tested. Organizers can read each entry earlier. See [question 3](#questions-to-settle). | [`view.ts`](../src/atlas/view.ts) |
| `DR-04` | 🟡 Partly | Works in the Decision room, but not fully on the Rank page. Once someone else has ranked an option, its words can't change. Tested. Decision Review preserves recorded earlier wording, orders and replies; older rounds without recorded wording are labeled explicitly. | [`ownership.ts`](../src/atlas/ownership.ts) |
| `DR-05` | ✅ Met | Refused on the page, the server and the database. Tested. An organizer can mark an entry as a test, which leaves it out of the counts. | [`ownership.ts`](../src/atlas/ownership.ts) |
| `DR-06` | ✅ Met | Everyone in a group sees other people under an alias, organizers included. The page warns that wording can give someone away. Tested. | [`view.ts`](../src/atlas/view.ts) |
| `DR-07` | 🟡 Partly | Counts people who ranked but haven't answered. Can't show people who were invited and never came, because no invite list is kept. | [`accept.ts`](../src/atlas/accept.ts) |
| `DR-08` | ✅ Met | The three answers look the same. A reason is optional. There are no streaks or countdowns. | [`engine.js`](../src/atlas/engine.js) |
| `DR-09` | ✅ Met | One function, used by the page and the server. Tested. | [`ranking.js`](../src/atlas/ranking.js) |
| `DR-10` | 🟡 Partly | Random and kept after a reload in the Decision room. Tested. The Rank page shows one order to everyone. | [`option-order.ts`](../src/atlas/option-order.ts) |

</details>

<details>
<summary><strong>Roles</strong></summary>

| Rule | Status | What the code does | Where |
|---|---|---|---|
| `ROLE-01` | ❌ Differs | Guests can browse and try ranking. They can't ask Arti. | [`api/arti.ts`](../src/routes/api/arti.ts) |
| `ROLE-02` | ✅ Met | Saving needs a sign-in or an invite link. A question someone wrote needs its invite link. Tested. | [`ownership.ts`](../src/atlas/ownership.ts) |
| `ROLE-03` | 🟡 Partly | Signed-in people taking part can add options. People who joined by link without an account can't. | [`ownership.ts`](../src/atlas/ownership.ts) |
| `ROLE-04` | ✅ Met | The database checks that the person organizes the group. | [`atlas.functions.ts`](../src/lib/atlas.functions.ts) |
| `ROLE-05` | ✅ Met | The server works out who is asking. The page's word is never used. | [`atlas.server.ts`](../src/lib/atlas.server.ts) |

</details>

<details>
<summary><strong>Arti</strong></summary>

| Rule | Status | What the code does | Where |
|---|---|---|---|
| `ARTI-01` | ❔ Not checked | It's in Arti's instructions. Real answers weren't tested here. | [`arti-protocol.ts`](../src/atlas/arti-protocol.ts) |
| `ARTI-02` | 🟡 Partly | The server builds the facts for questions. For common ground and Morphs, the page still supplies the question and option wording. | [`arti-insight.server.ts`](../src/lib/arti-insight.server.ts) |
| `ARTI-03` | ✅ Met | Drafts are labeled "Draft by Arti", can be edited, and are never saved automatically. | [`assist.js`](../src/atlas/assist.js) |
| `ARTI-04` | ✅ Met | Hidden results aren't in the facts, and direct questions about them get the fixed sentence. Tested. | [`arti-facts.ts`](../src/atlas/arti-facts.ts) |
| `ARTI-05` | ✅ Met | What people wrote is sent as marked content, apart from the instructions. Invented Arti replies are refused. The seal is tested, but trick questions weren't tried. | [`arti-seal.server.ts`](../src/lib/arti-seal.server.ts) |
| `ARTI-06` | ❔ Not checked | Replies are labeled "Arti · AI". Tone needs real answers to judge. | [`engine.js`](../src/atlas/engine.js) |
| `ARTI-07` | ✅ Met | Arti runs separately, so a failure shows a message and leaves ranking alone. | [`api/arti.ts`](../src/routes/api/arti.ts) |

</details>

<details>
<summary><strong>AI, privacy and security</strong></summary>

| Rule | Status | What the code does | Where |
|---|---|---|---|
| `SEC-01` | ❌ Differs | All calls are on the server, but the app uses three routes to Claude, not one secret. See [question 5](#questions-to-settle). | [Architecture](ARCHITECTURE.md#asking-arti) |
| `SEC-02` | ❔ Not checked | This happens in Lovable, outside the code. | |
| `SEC-03` | 🟡 Partly | Same gap as `ARTI-02`. | [`arti-insight.server.ts`](../src/lib/arti-insight.server.ts) |
| `SEC-04` | ✅ Met | Guest questions are refused before anything is loaded. | [`api/arti.ts`](../src/routes/api/arti.ts) |
| `SEC-05` | 🟡 Partly | Every AI tool has a daily limit. AI and save counters refuse when they can't be read. Limits are still set in several files. | [Limits](ARCHITECTURE.md#limits) |
| `SEC-06` | ✅ Met | Logs hold error types only. Chats aren't saved. | [`api/arti.ts`](../src/routes/api/arti.ts) |
| `SEC-07` | ✅ Met | Joining by link asks for a name or initials and an optional role. No email. | [`join.js`](../src/atlas/join.js) |
| `SEC-08` | ✅ Met | The example has its own data and is never saved. Tested. | [`demo-data.ts`](../src/atlas/demo-data.ts) |

</details>

<details>
<summary><strong>Accessibility and mobile</strong></summary>

| Rule | Status | What the code does | Where |
|---|---|---|---|
| `A11Y-01` | ❔ Not checked | An automated scan of every page finds nothing. It still needs a person with a keyboard and a screen reader. | [`axe.ts`](../e2e/axe.ts) |
| `A11Y-02` | ✅ Met | Ranking cards, the shelf, and zooming and moving the map all have buttons. Tested with a keyboard. | [`engine.js`](../src/atlas/engine.js), [`app.spec.ts`](../e2e/app.spec.ts) |
| `A11Y-03` | 🟡 Partly | No sideways page scrolling at 360 px, and Decision room buttons are at least 44 px tall. Tested. The Rank page still shows a grid on phones. | [`app.spec.ts`](../e2e/app.spec.ts) |
| `A11Y-04` | ❔ Not checked | Moving a card is announced as text. It needs a screen reader to confirm. | [`engine.js`](../src/atlas/engine.js) |

</details>

## Questions to settle

Each open question has a suggested answer.

| | Question | Suggestion | Who decides |
|---|---|---|---|
| **1** | May guests ask Arti? The rules say yes. The code says no, to protect the owner's AI costs. | Keep it closed and change `ROLE-01`. Guests can still try the example. | IK |
| **2** | Should people in a group see whose answer is whose? | **Decided December 29, 2026:** no. They see an alias. **January 1, 2027:** the same goes for organizers. | IK |
| **3** | Should an organizer see single answers before the reveal? They could work out the result early. | Show organizers only who has finished. | IK |
| **4** | What does "the first choice lost" mean when the final plan is new? | Record which original option it follows. If none fits, the measure is "Not available". | IK |
| **5** | Which key and route should every AI call use? `SEC-01` names one secret, and [AGENTS.md](../AGENTS.md) asks for Lovable's gateway. | Pick one route, then correct the other document. | IK |
| **6** | Does "Morph" mean one person's version of something, or a plan that combines several people's ideas? | Say "combined plan" in new text until it's settled. | Joe |
| **7** | Could a stand-in ranking fill in for someone who is absent? It would sit against `DR-01` and `DR-05`. | If it's ever built, label it, let the person replace it, and never count it as acceptance. | Joe and IK |
| **8** | Which license should the repository have? | Decide before inviting outside contributors. | IK and Joe |

## Keeping this page right

When a change affects a rule, update its row in the same pull request. `node scripts/check-docs.mjs` fails if a required rule is missing or the summary doesn't add up.
