# Playbook prompt 08 review

January 1, 2027

## Scope

Focused presentation and accessibility polish only, plus the separately chosen home headline. No ranking, saved-answer, permission, AI or database behavior was changed. Nothing was published.

## Before findings

- The six opening-cover buttons and six shelf buttons did not include all visible cover words in their spoken names. The community book also used a different spoken title from its visible cover.
- At 768px the top-left logo link was 34px wide when the wordmark was hidden, below the 44px target.
- No page errors or sideways page scrolling were found in the baseline 90 scans. Small inline text links were left alone; they are inline text, not standalone controls.

## Changes

- `src/atlas/book-art.js` and `book-art.d.ts`: one shared cover-title source; whitespace between SVG title lines.
- `src/atlas/home-hero.ts` and `src/atlas/engine.js`: book-button spoken names now contain the visible title and place and identify the open action. Artwork and visible wording are unchanged.
- `src/styles.css`: the brand link has a 44px minimum width.
- `src/atlas/home-example.ts`: home headline changed to “Rank independently. Deliberate collectively. Decide together.”
- `src/routes/index.tsx`, `README.md` and `DESIGN.md`: matching headline references and change log.
- `src/test/atlas-engine.test.ts` and `e2e/app.spec.ts`: regression checks for spoken names and the tablet target.

## Passed checks

- Full unit suite: 261 tests in 25 files.
- Documentation consistency: 21 files, 246 links, 64 rules, 5 rankings.
- Full browser scan: 90 combinations (9 routes × 5 widths × 2 themes); no page errors, no page overflow and no automated accessibility violations.
- Phone interaction checks in light and dark: Menu/Escape focus return, book selection, signed-out Arti panel and suggested question, panel close/focus return, visible keyboard focus, fictional ranking flow and map “Edit and use” draft filling.
- Reduced-motion check: selection remains available and the orbit animation is `none`.
- Tablet breakpoint checks at 700, 768, 860, 939, 940, 1024 and 1041px: brand target at least 44×44px and no sideways page scrolling.
- New headline and server-rendered share metadata checked at 360, 390, 768 and 1440px in both themes.

## Limitations / unresolved

- The existing phone limitation remains: the separate bookshelf starts below the first screen. It was not redesigned in this pass.
- The Playwright e2e runner could not launch because its configured Chromium executable is missing in the sandbox. Equivalent checks were run with the preinstalled Python Playwright browser; the e2e suite itself is not reported as passed.
- Real-device Safari, physical touch keyboards and real screen readers were not tested. Live invited/organizer sessions were not changed or retested in this presentation-only pass.

## Screenshots

The accompanying `VESSOUL-Prompt08-Before-After.zip` contains selected before/after home screenshots, after screenshots for the other public pages and the 404 page, and this review.
