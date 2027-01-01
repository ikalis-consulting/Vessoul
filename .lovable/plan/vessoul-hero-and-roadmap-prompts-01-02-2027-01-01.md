# VESSOUL hero and roadmap prompts 01–02

## Goal
Make the homepage opening closer to the attached orbit-card design while preserving VESSOUL’s identity and content. Follow the roadmap in order: audit first, then responsive and consistency refinements. Leave the site unpublished.

The participant’s objective is to understand what VESSOUL offers, try the short experiment, or explore a community book.

## Agreed design direction
- Center the existing headline, description and two actions above the visual composition. Keep “What happens when nobody gets their first choice?”, “Try a 3-minute experiment” and “Explore the Atlas”.
- Put an illustrated open book in the middle, showing the existing waterfront question and its three options, including who each helps and what it costs. Use the existing wording; do not invent results or residents.
- Arrange the six existing illustrated covers around it, borrowing the attachment’s ring and tilted-card composition. Keep the separate six-book bookshelf and its current opening behavior.
- The ring rests until someone selects a book. It may turn briefly after that action, under 400 ms, with no motion for reduced-motion users (DES-06). Selection opens the corresponding existing book; it does not rank or favor an option.
- Keep Outfit, the official logo, current book colors, light/dark themes and semantic tokens (DES-01–03). Do not copy embedded fonts, glass effects, stock portraits, continuous spinning or the unsupported “Trusted by 50,000+” claim (DES-04, CON-03).
- On phones, place the actions before the illustration and reflow the six covers into an accessible compact arrangement. No overlapping text, hidden books or sideways page scrolling.

## 1. Prompt 01 — audit before application changes
Read the architecture, design, conformance and known-issue documents, then inspect the code and running preview. Compare relevant screens with the published site without changing either during the audit.

Review:
- Navigation, current-page state, first-time participation and sign-in/join explanations.
- Bookshelf and open-book layouts, Map, Rank, Decision room, Results, example, join and error screens; distinguish installed pages from documentation routes that need verification.
- Responsive typography, spacing, controls, contrast and content hierarchy.
- Ranking and Live-With workflows without changing their logic.
- Both Arti surfaces: suggested questions, typed submissions, waiting, retry and limit messages. Use authorized checks where access is available; label unavailable paths untested.
- Loading, saving, empty and error states, keyboard access, CSS conflicts and avoidable loading costs.

Produce a prioritized audit with severity, user impact, complexity, exact files, evidence and acceptance criteria. Separate verified defects, documented gaps and proposed improvements. Capture before screenshots.

The documents already list unresolved-objection handling and readable earlier rounds as incomplete. Report their current behavior during the audit, but do not implement those roadmap prompts here. Likewise, do not repair known data, ranking or permission differences as incidental design work.

## 2. Integrate the agreed hero
Implement the orbit-inspired composition within the existing Atlas rendering system rather than introducing a second homepage framework.

- Use semantic headings, real buttons and clear accessible names for each community cover.
- Maintain one primary action; keep the secondary action visually quieter (DES-05).
- Provide visible focus and a selected mark that does not rely on color alone. Every book works with keyboard and touch, without dragging (A11Y-01–04).
- Reserve illustration space so fonts, media, loading and shared-data refreshes do not shift or interrupt the composition (DES-07).
- Keep the waterfront illustration apart from the made-up people in sections 03–04 (CON-04). Show no acceptance totals or implied official proposal.
- Keep the existing shelf, numbered home sections and video intact.

## 3. Prompt 02 — responsive and consistency refinements
Apply the smallest presentation-only fixes confirmed by the audit:
- Fluid type with clamp(), Grid/Flex layouts and consistent spacing.
- Header/menu hierarchy and content alignment.
- Ranking-card and form-control sizing, wrapping and readability, without changing ranking or saving behavior.
- Visible focus, hover, selected and disabled states; explanations remain readable.
- Stable loading and error areas; panels must not cover inputs or actions.
- Logo and favicon consistency checks; preserve the existing assets unless a verified regression requires correction.

Scope fixes to confirmed layout and interaction-presentation problems. Report functional, AI, security, database and permission issues separately for a later approved task. Do not install libraries simply for visual novelty.

## Technical approach
- Primary hero sources: src/atlas/home-example.ts and src/atlas/home.ts, with the engine mounting the home section in src/atlas/engine.js. The current hero is a shared string renderer, not a React island.
- Keep the initial server-rendered opening lightweight; do not import the full book catalog into home-example.ts. Reuse existing cover drawing helpers and canonical waterfront wording through the existing engine/home boundary. Inspect the shared server fallback before deciding the smallest way to render matching artwork.
- Put scoped hero and responsive styles in src/styles.css using DESIGN.md variables; avoid a competing stylesheet or global overrides that alter unrelated pages.
- Adapt the supplied component’s composition, not its embedded font payload or autonomous animation lifecycle. Reuse existing event handling and selection state, ensuring redraws do not restart an action or duplicate controls.
- Add a focused engine test for any new selection or redraw rule. Reproduce any functional presentation bug with a failing test before fixing it.
- Update DESIGN.md component status/change log after implementation, and track the approved audit and refinements in roadmap.md in build mode.

## Verification and acceptance
- Before/after screenshots at 360, 390, 768, 1024 and 1440 px in both themes; additional 320 and 1920 px edge checks.
- At 390 px, headline and primary action are easy to reach. At every width, all six hero covers are available, the open-book text reads without collisions, and no page-level horizontal scrolling appears.
- Each cover opens the correct existing book by touch and keyboard. The ring is still before interaction, transitions finish under 400 ms, reduced motion disables turning, and a data refresh does not restart it or lose focus.
- Verify both calls to action, shelf/open-book controls, header/menu navigation and video playback remain intact.
- Check minimum 44 px controls, visible focus, zoom/reflow, readable contrast and screen-reader names. Do not claim a full WCAG certification from automated checks.
- Check signed out, participant and organizer views at 390 and 1440 px in both themes where authorized access is available. Report untested access paths explicitly.
- Run the relevant existing tests, new engine tests and documentation checks; read the fresh compilation result. Fix any errors caused by these changes.
- Final report: changes and files, before/after screenshots, passed/failed/untested checks, deferred audit findings. No publishing.

## Out of scope
Roadmap prompts 03–06, objection-response data or owner roles, decision-history restoration, new visualizations or Morph Studio, AI model/prompt/limit changes, access changes, security-finding status updates, saved-answer changes, package cleanup and deployment.
