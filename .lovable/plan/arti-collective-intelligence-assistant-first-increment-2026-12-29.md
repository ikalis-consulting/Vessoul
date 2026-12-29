# Arti: Collective Intelligence Assistant, first increment

## What I understood

The playbook's "ready-to-paste" brief asks for nine parts and says to build them in steps, starting with Ask Arti, the Hidden Agreement Detector and the Morph Generator. This plan covers that first step plus the fictional parking demonstration, and lists the rest as later steps. "Fix" in your message did not name a problem, so the fixes below are the ones the playbook itself implies.

## What exists today (checked)

- Arti lives only in the Decision room, as a six-step conversation, and answers signed-in contributors only.
- The Decision room has a "build an option" tool that combines up to two existing options by hand. Nothing in the app is called Morph yet.
- The Rank and Decision room pages have an example mode with sample people.
- There is no DESIGN.md in the project.
- The site is already published at ikalis.site. Preview and the published site share the same stored data.

## Step 1: DESIGN.md (no visible change)

Write DESIGN.md from the atlas as it looks now: colors for light and dark, the six region colors, type, spacing, corners, and the reusable parts (buttons, panels, tables, notes). Every later step uses only these named tokens. If you have your own DESIGN.md, upload it and it replaces this one.

## Step 2: Ask Arti on every page

- A collapsible "Ask Arti" panel available on Bookshelf, Map, Rank, Decision room and Results. It knows which page and which decision is open, and the options on screen.
- Six starting actions: "Find common ground", "Show me another perspective", "Create a Morph", "What are we overlooking?", "Explain this result", "What would need to change?". The last four that need group input appear only where that input exists.
- Arti asks one question at a time, refers to people by role only, and keeps its current rules: no voting, no picking a winner, silence is never a yes, open concerns stay listed.
- The existing six-step guided conversation in the Decision room stays as "Guide us through this decision".
- Closed, loading, empty, error and signed-out states; keyboard reachable; announced to screen readers.

## Step 3: Hidden Agreement Detector ("Find common ground")

- Reads only what people chose to write in this decision: why their favorite is first, what would change their mind, and live-with notes.
- Returns six short lists: shared needs, conflicting priorities, unresolved concerns, missing information, possible misunderstandings, and views held by only one or two people.
- Every item is tagged "Said by the group" or "Arti's reading". Readings show a "Is this right?" confirm or correct control and stay marked unconfirmed until someone answers.
- Never shows a count or percentage of agreement; numbers come only from the existing ranking logic.

## Step 4: Morph Generator ("Create a Morph")

- Arti drafts three alternatives, shown side by side in the same size, style and a shuffled order so none looks favored:
  - Minimum Change: the leading option, adjusted for its most important open concern.
  - Integrated Solution: compatible pieces of competing options.
  - Creative Alternative: a different approach built from the stated needs.
- Each card shows title, description, which original options it draws on, needs addressed, objections that remain, trade-offs and who bears them, assumptions to check, and editable text.
- A contributor can edit and save a Morph. Saved Morphs join the board as options marked "Drafted by Arti, edited by a contributor", keep each saved version, and can be ranked like any option.
- Adding a Morph to a board starts a fresh ranking round; earlier live-with answers are never carried over to the new set.

## Step 5: Fictional parking demonstration

- A clearly labeled "Fictional example" of a downtown parking disagreement (residents, business owners, city officials, future tenants) that walks through ranking, common ground, three Morphs and the live-with check.
- Works without signing in. Its content is written in advance and is never saved alongside real entries or counted in Results.

## Fixes included

- Example mode: a persistent "Example, not real participants" label wherever sample data appears.
- Results and Decision room: the group order and "who can live with it" shown as two separate things, with unanswered people counted as unanswered.

## Three points where the brief and the app disagree

1. Rate limits. The app's hosting has no standard way to limit how often someone asks. I will keep Arti behind sign-in and cap message and conversation length, as now. A per-person daily cap is possible as a simple counter stored in the database; say if you want it.
2. No-account demo. Live Arti answers cost money per request, so the demo uses prepared content. Asking Arti about a real decision still needs sign-in.
3. "Keep unpublished." The site is already live. I will not publish these changes; they stay in preview until you publish. New saved Morphs would be visible on the live site's shared data only once you publish the feature.

## Later steps (not in this plan)

Perspective Switcher, Collective Intelligence dashboard, Consequence Simulator, Bias Detector, Community Memory, Decision DNA, VVorld Story Generator. The playbook's eight prompts for IK, Joe and Mary are working documents for the team, not app features, so nothing is built from them.

## Technical details

- New server route beside the existing Arti route, signed-in only, returning structured results (validated shapes for the common-ground lists and the three Morphs) through the AI Gateway with the current Claude model. Page-supplied text travels as data, never as rules, as fixed today.
- Common-ground and Morph inputs are assembled on the server from stored entries for that decision, by role only; names are not sent.
- Morph storage: extend the options record with origin (arti or contributor), kind, sources (more than two), and a version list. One migration; ownership rules unchanged (the saver owns the Morph).
- Panel built as a React part mounted next to the atlas engine, styled only with DESIGN.md tokens; no change to ranking logic.
- Tests: Morph record shape, "fresh round after a Morph is added", example data excluded from Results, unanswered never counted as accepted.
- Checks in the running app at phone, tablet and desktop widths, keyboard only, light and dark, signed out and signed in.

## Optional ideas

- Per-person daily cap on Arti requests.
- Let the board's creator decide whether contributors may add Morphs to it.
