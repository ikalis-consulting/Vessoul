# Testing

What is checked automatically, how to run it, and what still needs a person.

## Run it

| Command | Checks |
|---|---|
| `bun run typecheck` | Types |
| `bun run test` | Ranking, the insights engine, Quick Rank, saving rules, who is sent what, Arti's facts and seals, and the real page engine in a simulated browser |
| `bun run test:e2e` | The real app and a full group session in Chromium |
| `node scripts/check-docs.mjs` | Links, rule numbers and worked rankings in the docs |

All four run on every pull request, in [`.github/workflows/test.yml`](.github/workflows/test.yml) and [`docs.yml`](.github/workflows/docs.yml).

On your own computer, run `bunx playwright install chromium` once before the browser tests.

## How tests stay away from real people

No test reaches the real database. People in tests are made up.

- **[`memory-atlas.ts`](src/test/support/memory-atlas.ts)** is a shared atlas held in memory. It calls the same `buildView` and `saveRefusal` functions as the server, so permissions are real even though storage isn't.
- **[`e2e/harness`](e2e/harness/main.ts)** shows the real engine and styles on top of it, so five people can rank in one browser test.
- **[`e2e/app.spec.ts`](e2e/app.spec.ts)** opens the real app without a database key and blocks every outside address.
- **[`src/test/chapters.test.ts`](src/test/chapters.test.ts)** checks every chapter for balance, sources and missing pieces, so a new one is tested as soon as it is listed. **[`e2e/chapters.spec.ts`](e2e/chapters.spec.ts)** plays one from start to finish.

## What the browser tests cover

- Every public page at 360, 390 and 1440 px, light and dark: no script errors, no sideways scrolling, and no WCAG 2.2 AA problem that axe can find.
- The 3-minute challenge, using only the keyboard.
- Quick Rank from step 1 to 4 at 360, 390 and 1440 px, light and dark, and a card dragged with a mouse and then put back with Undo.
- The home page example: both ways of counting, asking everyone again, and buttons pressed before the page has loaded.
- Menu and Ask Arti tapped before the page has loaded, and no sideways sliding when a tablet user chooses a book.
- "The Option Nobody Chose" from step 1 to 10 at 360, 375, 768 and 1440 px: dragging, keyboard, the map and its list, and nothing left in browser storage. Back and Forward move between steps, and every menu and the map page lead there.
- "The Living Atlas" from step 1 to 8 at 360, 390, 768 and 1440 px, light and dark: dragging, buttons, a second version that clears the answers, and nothing left in browser storage.
- Decision Studio at 375, 768, 1024 and 1440 px, light and dark: every page, a decision taken from a blank form to a report, a reopened draft that starts its round, results hidden while a round is open, and the downloads.
- One Ask Arti button per screen that never covers the page, and "Join to save" opening the sign-in choices.
- The map on a phone: no blank band, no place name hidden by a pin, and a page that still scrolls.
- A group of five: rank, stay hidden, reveal, answer, then start a new round with a new option.
- Ranking by touch at 360 px, with every button at least 44 px tall.

## What they can't tell you

| Not covered | Why |
|---|---|
| The database's own copy of the saving rules | Needs a test database |
| Sign-in, invite links and return links | Need Lovable Cloud |
| Arti's real answers | Need a live key, and a person to judge tone |
| Screen readers and real phones | axe finds only some problems |
| Whether people understand the page | Needs people. See the [pilot guide](docs/PILOT.md). |

## Adding a test

Write it so it fails on the old code first. For a page bug, start from [`atlas-engine.test.ts`](src/test/atlas-engine.test.ts).
