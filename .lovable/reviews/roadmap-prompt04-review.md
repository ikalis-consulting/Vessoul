# Prompt 04: Decision Review implementation checks

## Changed

- Added a private Decision Review record for each verified current revealed version, exact-version answer history and append-only organizer replies.
- The organizer remains the decision owner. Every current concern and “No” needs a written reply before closure of a revealed group result; acceptance is not required and blank reasons remain allowed.
- Kept closure available for unrevealed/small rounds, where no current group-order objection can exist. Kept existing organizer test-mark and ownership-link actions on closed questions.
- Response changes and closure share the existing group lock. Changed answers/versions cannot reuse replies to another condition.
- Participant deletion removes copied conditions and their replies. No participant names, roles, private source references or answer timestamps go into the review response.
- Added a stacked Group Workspace review/history section and a link from Quick Rank. Human revision drafts only fill the existing new-option form, never change an option automatically.
- Old rounds without recorded wording are labeled explicitly. No saved ranking or answer was rewritten to install this feature.

## Passed

- Final regression suite: 260 tests in 25 files, including condition numbering, empty reasons, changed answers, old replies, hidden results, exact-version acceptance and small-round closure.
- Compilation and documentation consistency checks; independent review's closure regression corrected with an additive follow-up change.
- Live database verification: all three review tables have row-level security enabled. Visitors and signed-in browsers have no direct read grants; all seven new functions are restricted to the privileged server role.
- Authorized live organizer and invited-participant calls: a blank-reason “No” blocks closure; participants cannot submit owner replies or close; an organizer's written reply permits closure while the “No” remains a “No.”
- Changed condition requires its own reply, while the earlier condition/reply remains readable. Human revision copy fills the existing option form without adding anything. Adding an option makes the prior review historical and still permits closure of the unrevealed new round.
- Concurrent changed-answer and closure calls cannot both succeed. The final check and answer changes use the same group lock.
- Hidden round returns no review history; an uninvited signed-out reader cannot read the invite-only question or directly call the review reader. A signed-in organizer's direct browser table read is refused.
- Participant “Delete my answers” removes the original answer, copied conditions and owner replies. A database query confirmed all three counts were zero afterward.
- Populated organizer interface at 320/390/768/1440, both themes: no sideways scrolling, 44-pixel controls, retained reply draft through refresh, and successful reply saving. Invited read-only history at 390/1440, both themes. Phone/desktop screenshots reviewed.
- Automated WCAG-tagged checks on the populated Decision Review found no violations. The heading receives focus when the review opens; all reply controls have explicit labels.
- Every isolated test group and its remaining answers, revision, snapshots, participants and invites was removed. No real community answers were changed.

## Not checked

- Real-device Safari/iPhone playback or screen readers, keyboard-only use of every full-site control, and all possible group/history sizes.
- Full repository Playwright suite; the focused Python browser checks exercised the new live behavior instead.
- Published site with prompt 04: nothing was published. The database safeguards are already active because preview and published site share Lovable Cloud.

## Not changed

Ranking method, Rank-board first-choice acceptance, Arti eligibility/limits, county drafting, sign-in settings, security-finding statuses and publishing.

## Files

- `src/atlas/review.ts`, `src/atlas/decision-review.js`: visibility-safe review data and engine-owned interface.
- `src/lib/atlas-review.server.ts`, `src/lib/atlas.functions.ts`, `src/lib/atlas.server.ts`: group-scoped verification, record/reply actions and plain closure refusals.
- `src/atlas/storage.ts`, `src/atlas/engine.d.ts`, `src/atlas/engine.js`, `src/atlas/quick-rank.js`: existing engine integration.
- `src/styles.css`, `DESIGN.md`: mobile-first stacked review styles.
- `src/test/atlas-review.test.ts`, `src/test/atlas-engine.test.ts`, `src/test/support/memory-atlas.ts`: retained logic/interface regression tests.
- Two applied additive migrations and regenerated database types; `roadmap.md`, `docs/CONFORMANCE.md`, `docs/KNOWN_ISSUES.md`, and review documents.
