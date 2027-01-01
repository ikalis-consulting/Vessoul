# Prompt 01 audit — VESSOUL

Baseline checked January 1, 2027 before application edits.

## Evidence and scope
Browser-checked the preview and ikalis.site at 390 and 1440 px: home, Map, Rank, Decision room, Results, example, join and an unknown URL. Waited for interactive page content, not just the initial loading screen. No page script errors, page-level sideways scrolling or visible button/input heights below 44 px were found. Before screenshots are under /tmp/browser/vessoul-audit. These checks do not certify every state or WCAG compliance.

## Prioritized findings
| Priority | Evidence | Impact / complexity | Source | Acceptance / disposition |
|---|---|---|---|---|
| P1 verified | Header contains empty .bm/.bw spans, and no matching logo styles exist. Both sites show an empty left side. | Brand and home-link recognition / small | src/atlas/shell.html, src/styles.css; assets in public/brand | Restore official existing assets with fixed dimensions and theme variants; visible on phone and desktop. In scope. |
| P1 requested enhancement | Opening is text-only and left-aligned, unlike the supplied reference. | Discovery / medium | src/atlas/home-example.ts, home.ts, engine.js, first-view.js | Centered copy, six covers and readable waterfront book; action-only motion, unchanged copy and existing destinations. In scope. |
| P1 documented gap, not newly verified | docs/KNOWN_ISSUES.md and CONFORMANCE.md describe absent objection-response workflow and incomplete previous-round detail. | Groups revising decisions / medium, needs data and permission work | engine.js, records.ts, ownership.ts | Reverify and plan separately under roadmap prompt 04. Do not fix in this presentation task. |
| P2 verification limit | No signed-in or invited session used in baseline. Guest Arti access stays restricted. | Eligible participants / authorized live checks needed | assist.js, engine.js, guide.ts | Exercise eligible paths only if available; never reopen guests or change limits. Report untested paths. |
| P2 documentation status | No guide routes found in src/routes; home documentation links point to GitHub docs. | Onboarding / separate content installation | src/routes, home.ts | Report rather than create a stand-in guide. |

## Responsive refinement scope
No broad restyle or dependency removal is justified by this baseline. Apply scoped hero layout/type/focus/selected refinements and restore the missing brand treatment. Recheck at 360, 390, 768, 1024 and 1440, with 320/1920 edges and both themes. Preserve equal option emphasis, visible concerns and exact-version acceptance. Keep existing saving/error logic and all server settings unchanged.

## After implementation
- Passed: all six phone book selections and closes; selected cover tracks the existing shelf.
- Passed: seven hero widths (320–1920) in both themes, with no page-level sideways scrolling and all six cover controls at least 44 px.
- Passed: public Map, Rank, Decision room, Results, example, join and 404 at 360, 390, 768, 1024 and 1440 in both themes, no page-level sideways scrolling.
- Passed: hero axe checks at 390, 768 and 1440 in both themes, no reported WCAG-tag violations; no cover/open-book collisions. This is not a full accessibility certification.
- Passed: keyboard book selection, reduced motion, Explore the Atlas focus, phone Menu/Escape, challenge action, and video continues when a book opens.
- Passed: 242 tests, including book selection with no saved rankings, refresh-safe motion clock and exact waterfront wording; fresh compilation and documentation checks.
- Existing icons and manifest still linked by the root route; no icon files replaced.
- No changes to AI, ranking, data, access or security settings. Prompts 03–06 remain deferred.
- Passed: real signed-in Arti suggested prompt and typed Enter follow-up in the panel, plus Start with Arti and custom Send follow-up in the Decision room, at 390 and 1440. The responses used the waterfront context and cleared successful typed questions.
- Untested: invited/organizer live sessions, shared-cap exhaustion, deliberate AI failure/retry, real screen-reader/device checks and post-deploy comparison. No test group or ranking was written. Signed-in audit calls consumed personal daily questions; no cap was changed.
- Baseline screenshots cover light-theme phone/desktop; after screenshots cover all seven widths in both themes. Earlier review documents are status evidence, not fresh verification of every known gap.
