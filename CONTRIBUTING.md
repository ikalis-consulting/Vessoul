# Contributing

How to change the Atlas without breaking what makes it trustworthy.

## Before you start

1. Read the [product rules](docs/RULES.md). They win over any request that conflicts with a rule marked MUST, until the owner decides.
2. Look in [Conformance](docs/CONFORMANCE.md). Your problem may be a known difference or an open question.
3. Read [AGENTS.md](AGENTS.md). Lovable manages the database, secrets and generated files, and changes to `main` sync back to it. Never rewrite pushed history.

No license has been chosen yet, so talk to IK before you write code for this project.

## Working rules

| Rule | |
|---|---|
| `WORK-01` | Restate the request in one line. For a change to data, permissions, ranking or AI, show a short plan and wait for approval. |
| `WORK-02` | Make the smallest change that works. Don't redesign, rename or refactor anything outside the request. |
| `WORK-03` | Never delete or migrate saved answers without approval and a backup. |
| `WORK-04` | Test signed out, as a participant and as an organizer, at 390 and 1440 px, in both themes. Call the server directly to check permissions and limits. |
| `WORK-05` | Finish with what changed, files touched, each test marked passed, failed or untested, and open questions. Never report an untested check as passed. |
| `WORK-06` | Don't publish unless the request says to publish. |

## Does it need a plan first?

```mermaid
flowchart TD
    A[Your change] --> B{Conflicts with<br/>a MUST rule?}
    B -->|Yes| S[Stop and ask]
    B -->|No| C{Touches data, permissions,<br/>ranking or AI?}
    C -->|Yes| P[Short plan,<br/>then wait for approval]
    C -->|No| D[Make the smallest change]
    P --> D
    D --> T[Test, then report]
```

## How a change reaches the site

```mermaid
flowchart LR
    A[Ask Claude<br/>for a change] --> B[Pull request<br/>on GitHub]
    B --> C[Automatic checks]
    C --> D[You merge]
    D --> E[Lovable syncs<br/>and updates its preview]
    E --> F[You press Publish<br/>in Lovable]
    F --> G[ikalis.site changes]
```

Merging doesn't change the live site. Lovable [syncs the code but never publishes it](https://docs.lovable.dev/integrations/git-sync-overview), so you always get to look first.

Every pull request runs the unit tests, the browser tests, the type check and a full build. See [Testing](TESTING.md). A red mark means don't merge yet.

## Reporting a change

The pull request form asks for the `WORK-05` report. A good one looks like this:

> **Changed:** The Decision room keeps each person's option order after a reload (`DR-10`).
> **Files:** `src/atlas/engine.js`, `src/atlas/option-order.ts`
> **Passed:** Unit tests. Signed out at 390 and 1440 px, both themes.
> **Untested:** As an organizer. I had no organizer account.
> **Open question:** Should the Rank page shuffle too?

"Untested" is a useful answer. "Passed" with nothing behind it isn't.

## Writing docs

- **Put each fact in one place** and link to it. Rules go in `RULES.md`, reasons in `METHOD.md`, code status in `CONFORMANCE.md`, and outside facts in [`evidence/sources.md`](docs/evidence/sources.md).
- **Give a new rule the next number.** Never reuse or renumber an old one.
- **Label what isn't certain.** Use verified, reported, proposed or hypothesis.
- **Write for a reader of about 13.** Lead with the answer, and keep sentences short.
- **Label made-up examples.** Never write one that could pass for a real result.
- **Keep names out**, along with private answers, secrets and security details. This repository is public.

Run `node scripts/check-docs.mjs` before you push. It checks links, rule numbers, the conformance summary, and every worked ranking against the app's real function.
