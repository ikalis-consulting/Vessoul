# Architecture

How the Atlas is built, where each rule lives, and which files change together.

**On this page:** [Overview](#overview) · [Source map](#source-map) · [Who receives what](#who-receives-what) · [Saving an answer](#saving-an-answer) · [Asking Arti](#asking-arti) · [Data](#data) · [Limits](#limits) · [Secrets](#secrets) · [Recipes](#recipes)

## Overview

```mermaid
flowchart TB
    subgraph Browser
        E[Atlas engine<br/>src/atlas]
    end
    subgraph Server["Server (TanStack Start on Cloudflare)"]
        F[Server functions<br/>load, save, organize, join]
        V[buildView<br/>decides what each reader is sent]
        R[API routes<br/>Arti]
    end
    DB[(Postgres<br/>through Supabase)]
    C[Claude]
    E -->|asks to load| F --> V -->|filtered view| E
    E -->|asks to save| F
    E -->|question and place only| R
    F <--> DB
    R <--> DB
    R --> C
    F -.->|"changed" signal, no content| E
```

Three ideas shape the code:

1. **The browser is never trusted.** It says where the reader is. The server works out who they are, what they may see and what the facts are (`ROLE-05`, `SEC-03`).
2. **Hiding happens before sending.** A hidden result isn't sent and then covered up. It never leaves the server (`DR-03`).
3. **Saving rules are checked three times:** on the page for a fast message, on the server for safety, and in the database as the last word (`DR-05`).

## Source map

| Path | What it holds |
|---|---|
| [`src/atlas/ranking.js`](../src/atlas/ranking.js) | The ranking rule. One function. |
| [`src/atlas/accept.ts`](../src/atlas/accept.ts) | Counts Live-With answers for one exact order |
| [`src/atlas/ownership.ts`](../src/atlas/ownership.ts) | Who may save what, and when |
| [`src/atlas/view.ts`](../src/atlas/view.ts) | What each reader is sent |
| [`src/atlas/records.ts`](../src/atlas/records.ts) | The shape and size of saved entries |
| [`src/atlas/engine.js`](../src/atlas/engine.js) | Draws every page |
| [`src/atlas/assist.js`](../src/atlas/assist.js) | The Arti panel, common ground and Morphs |
| [`src/atlas/catalog.js`](../src/atlas/catalog.js) | Built-in books, questions, options and sources |
| [`src/atlas/quick-rank.js`](../src/atlas/quick-rank.js), [`quick-order.ts`](../src/atlas/quick-order.ts), [`quick-drag.ts`](../src/atlas/quick-drag.ts) | Quick Rank: the five steps, the sums for placing cards, and dragging, which loads only when needed |
| [`src/atlas/option-words.ts`](../src/atlas/option-words.ts) | One sentence and one picture for each built-in option |
| [`src/atlas/insights/`](../src/atlas/insights/index.ts) | The ranking and insights engine. See [Insights](INSIGHTS.md). |
| [`src/atlas/home-example.ts`](../src/atlas/home-example.ts), [`home.ts`](../src/atlas/home.ts) | The home page: its opening and made-up example, then sections 02 to 05 |
| [`src/atlas/demo.js`](../src/atlas/demo.js) | Draws the playable example at `/example` |
| [`src/atlas/demo-play.ts`](../src/atlas/demo-play.ts) | Works out the example's results with the real ranking and counting functions |
| [`src/atlas/demo-data.ts`](../src/atlas/demo-data.ts) | The example's made-up people and plans, kept apart from real data |
| [`src/atlas/option-order.ts`](../src/atlas/option-order.ts) | The random card order that stays the same for one person |
| [`src/atlas/arti-facts.ts`](../src/atlas/arti-facts.ts) | The facts Arti is given |
| [`src/atlas/arti-protocol.ts`](../src/atlas/arti-protocol.ts) | Arti's instructions |
| [`src/lib/atlas.functions.ts`](../src/lib/atlas.functions.ts) | Server functions the page can call |
| [`src/lib/atlas-join.server.ts`](../src/lib/atlas-join.server.ts) | Joining by link, without an account |
| [`src/routes`](../src/routes) | Page addresses, and the API routes under `api/` |
| [`src/local/meetings.ts`](../src/local/meetings.ts) | Council meetings and deadlines on the Map page, checked by hand, each with a source |
| [`src/garage`](../src/garage) | The garage prices decision at `/garage`: facts, counting rules, page and styles. Answers stay in the page. |
| [`src/experiment`](../src/experiment) | "The Option Nobody Chose" at `/experiment/common-ground`. `story.ts` holds the made-up town, `measure.ts` the counts, `state.ts` the steps, `graph.ts` the map and `record.ts` the history. Answers stay in the page. |
| [`src/experiment/chapters`](../src/experiment/chapters) | The chapters in the regional books, one file for each book, loaded when opened. `../shelf.ts` is the short list the bookshelf reads. See [Chapters](CHAPTERS.md). |
| [`src/living-atlas`](../src/living-atlas/data.ts) | "The Living Atlas" at `/living-atlas`. `data.ts` holds the plans, people and answer rules, `story.ts` the words, `scene.tsx` and `art.tsx` the drawings, and `flow.tsx` the maps. Every style sits under `.la`. Answers stay in the page. |
| [`src/studio`](../src/studio/types.ts) | Decision Studio at `/studio`, `/dashboard/:id` and `/report/:id`. See [Decision Studio](STUDIO.md). |
| [`src/local`](../src/local) | County figures, HUD rents and local question ideas. `scripts/hud-rents.mjs` refreshes the rents once a year. |
| [`drizzle/migrations`](../drizzle/migrations) | Database history. Lovable manages it, so don't edit it by hand. |

## Who receives what

Decided by `buildView`. Account ids are never sent to anyone.

| | Visitor | Participant | Organizer of that group |
|---|---|---|---|
| Number finished | Yes | Yes | Yes |
| Own entries | None | Always | Always |
| Group order and Live-With totals | Once shown | Once shown | Once shown |
| Other people's entries | Never | Once shown, in their own group, under an alias | Always, in their own group, under an alias |
| Other people's names | Never | Never | Never |
| Entries marked as a test | Never | Own only | Always |

An alias is "Person" and a number. `buildView` puts it in place of the name before anything is sent, along with the time the answer was saved, which could show who went first. Each person keeps one number per group. A number can change if someone deletes their answers. Aliases don't make a small group anonymous: a role or a sentence can still identify someone.

Nobody receives a group order made from fewer than three rankings.

## Saving an answer

```mermaid
sequenceDiagram
    participant P as Page
    participant S as Server
    participant D as Database
    P->>P: saveRefusal (fast message)
    P->>S: entry
    S->>S: Who is this? (sign-in or return link)
    S->>D: Current entry and group state
    S->>S: saveRefusal (the real check)
    S->>D: save_contributor_atlas
    D->>D: Checks the rules again, under a lock
    D-->>S: Saved or refused
    S-->>P: Result
    S--)P: "changed" signal, no content
```

What's allowed depends on the round:

| Round is… | Add or change a ranking | Give a Live-With answer |
|---|---|---|
| Open, result hidden | Yes | No, there's no result yet |
| Showing its result | No, it's locked | Yes |
| Closed | No | No |

A **round** is the exact set of options, written as sorted ids joined with `|`. Adding an option makes a new round. A Live-With answer also stores the order it was given for, so `acceptCounts` can skip it if the order changes.

## Asking Arti

```mermaid
sequenceDiagram
    participant P as Page
    participant S as /api/arti
    participant D as Database
    participant C as Claude
    P->>S: Question, and which page it's from
    S->>S: Signed in or invited? If not, stop
    S->>S: Earlier Arti replies carry a valid seal?
    S->>D: Take one question from today's allowance
    Note over S,D: No count, no answer
    S->>D: Read the asker's own view
    alt Asks about a hidden result
        S-->>P: Fixed sentence, Claude isn't called
    else
        S->>C: Instructions, plus facts marked as content
        C-->>S: Answer
        S-->>P: Answer and a new seal
    end
```

**Why a seal?** The browser holds the conversation, so a caller could invent an earlier reply and put words in Arti's mouth. The server signs each reply and refuses any it didn't sign. See [`src/lib/arti-seal.server.ts`](../src/lib/arti-seal.server.ts).

The app has three AI routes today:

| Route | Does | Who may use it | Reaches Claude by |
|---|---|---|---|
| `/api/arti` | Answers questions | Signed in or invited | `ARTI_AI` |
| `/api/arti-questions` | Drafts local questions | Signed in | AI Gateway (`LOVABLE_API_KEY`) |
| `/api/arti-insight` | Common ground, Morph drafts | Signed in, and an organizer, invited, or ranked that round of an open question | Lovable's AI gateway |

`SEC-01` names one secret. See [question 5](CONFORMANCE.md#questions-to-settle).

## Data

```mermaid
erDiagram
    GROUP ||--o{ ORGANIZER : "run by"
    GROUP ||--o{ INVITE : "opened by"
    INVITE ||--o{ PARTICIPANT : "joined through"
    GROUP ||--o{ SHOWN_ROUND : "has shown"
    GROUP ||--o{ RANKING : "collects"
    PARTICIPANT |o--o{ RANKING : "gives, one per round"
```

| Table | Holds |
|---|---|
| `atlas_responses`, `atlas_ranks` | Rankings and Live-With answers, from the Decision room and the Rank page |
| `atlas_options`, `atlas_questions`, `atlas_lists` | Added options, community questions and board settings |
| `atlas_groups`, `atlas_group_organizers`, `atlas_shown_rounds` | Closed state, who organizes, and which results are showing |
| `atlas_invites`, `atlas_participants` | Invite links, and people who joined by link, with or without an account |
| `atlas_rate`, `arti_usage` | Counters for limits |

Visitors and signed-in people have no direct access to these tables. Only the server reads and writes them. Invite and return links are stored as SHA-256 hashes, so a link can't be read back out.

A question someone wrote (`room:u-…`) is invite only. Built-in questions and boards are open to anyone signed in. See `inviteOnly` in [`ownership.ts`](../src/atlas/ownership.ts).

## Limits

| Limit | Value | Set in |
|---|---|---|
| Arti questions, per person per day | 30, resets at midnight Eastern | [`arti-limits.ts`](../src/atlas/arti-limits.ts) |
| Common ground and Morphs together, per person per day | 10, resets at midnight Eastern | [`arti-limits.ts`](../src/atlas/arti-limits.ts) |
| The same two tools, everyone per day | 200, resets at midnight Eastern | [`arti-limits.ts`](../src/atlas/arti-limits.ts) |
| Question length | 500 characters | [`arti-limits.ts`](../src/atlas/arti-limits.ts) |
| Answer length | 300 tokens | [`arti-limits.ts`](../src/atlas/arti-limits.ts) |
| Local question drafts, per account per day | 10, resets at midnight UTC | [`api/arti-questions.ts`](../src/routes/api/arti-questions.ts) |
| Saves per minute | 120 signed in, 40 joined by link | [`atlas.server.ts`](../src/lib/atlas.server.ts) |
| People per invite link | 200 | [`0006_atlas_join_without_email.sql`](../drizzle/migrations/0006_atlas_join_without_email.sql) |
| Smallest group result | 3 people | [`view.ts`](../src/atlas/view.ts) |
| Options in a Decision room | 6 | [`engine.js`](../src/atlas/engine.js) |

If a daily AI counter or the save counter can't be read, the request is refused.

`arti-limits.ts` also holds guest limits. They're unused, because guests can't ask Arti today.

## Secrets

Names only. Values belong in Lovable's Secrets, never in the repository or a chat (`SEC-01`, `SEC-02`).

| Name | Used for |
|---|---|
| `ARTI_AI` | Arti's answers |
| `ANTHROPIC_API_KEY` | Unused since local question drafts moved to the AI Gateway; kept in case the owner switches back |
| `ARTI_SEAL_KEY` | Signing Arti's replies |
| `ATLAS_VISITOR_KEY` | Hashing network addresses for limits |
| `SUPABASE_SERVICE_ROLE_KEY` | The server's database access |

The committed `.env` file holds the project's address and publishable key, which are meant to be public. Don't add anything else to it.

## Recipes

| To change… | Edit together | Then |
|---|---|---|
| **Who may save, and when** | `ownership.ts`, `atlas.functions.ts` and the database function `save_contributor_atlas` | Run `atlas-ownership.test.ts`. Ask Lovable for the database part. |
| **What a reader sees** | `view.ts` first, then the page | Add a test for a visitor, a participant and an organizer |
| **What Arti knows** | `arti-facts.ts`, never the page | Run `arti-facts.test.ts`, including the hidden-result cases |
| **How Arti behaves** | `arti-protocol.ts` | Try real questions, since unit tests can't check tone |
| **A built-in question** | `catalog.js` | Give all options who it helps, what it costs and a source |
| **The ranking rule** | Stop. Joe has to approve it first (`DR-09`). | |
