# Community question card review

January 1, 2027

## Scope

Only the real community question cards in home section 02 and their responsive layout were redesigned. The existing `data-a="open"` action and question identifiers remain unchanged. No ranking, saved-answer, permission, AI or database behavior was changed. Nothing was published.

## Implementation

- Added reusable `src/components/CommunityQuestionCard.tsx`.
- `src/atlas/home.ts` renders the component for the existing `localQuestions` records.
- Added five CDN-backed photographs under `src/assets/`; raw downloads remain outside the project.
- `src/styles.css` adds the card layout, 16:9 media box, `object-fit: cover`, readable content column and responsive stacking.
- Images have explicit 1200×675 dimensions, lazy loading, async decoding and descriptive alt text.
- The optional status field is rendered only when a real caller supplies it. The current built-in question records have no participation status, so no status or participation statistics are shown.
- The photographs are topic illustrations, not claimed to be photographs of the named towns.

## Passed checks

- Home regression suite: 10 tests passed.
- Browser checks at 360, 390, 768, 1024 and 1440px in light and dark: all three cards loaded their images, retained a 16:9 ratio, used `object-fit: cover`, had alt text, caused no sideways page overflow and produced no automated accessibility violations.
- Keyboard opening and "Show three others" were checked at 390 and 1440px; the existing real question opened correctly.

## Untested / unresolved

- Full regression suite and final platform build are checked after this review note is saved.
- Real-device Safari and physical screen readers were not tested.
- These are editorial stock photographs, not verified local photographs of each named community.
