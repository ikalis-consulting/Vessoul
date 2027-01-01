# Ranking and Decision Review redesign

## Scope
- Rebuilt the Quick Rank option list as a reusable React component with the existing Atlas action attributes.
- Rebuilt the Decision Review markup as a React component with a current-proposal section, existing Live-With jump, current conditions, exact-version acceptance totals and chronological history.
- Preserved the existing ranking order operations, optional drag setup, validation, save handlers, server visibility and review permissions.
- Added selected, focus, disabled, saving and error presentation using existing design tokens.

## Mockup gaps
The decision-tree mockup shows branch, wait and outcome nodes. Those are not supported by the current product or data model, so no tree editor, branching workflow, new acceptance category or simulated result was added. The existing Decision Review remains a record of revealed versions, unnamed conditions, written organizer responses and human-written revision drafts. The new review button only jumps to the existing Live-With controls.

## Checks
- Focused Quick Rank and Decision Review tests: passed.
- Full test suite: 262 tests passed, including the review-to-Live-With focus regression assertion.
- Typecheck and documentation checks: passed.
- Real browser ranking checks: passed at 390, 768 and 1440px in light and dark themes, including taps, move buttons, details, disabled/enabled actions, equal card widths, 44px targets and no horizontal overflow.
- Review visual fixture checks: passed at 390 and 1440px in light and dark themes. Live organizer review data was not created or exposed for this visual check.
