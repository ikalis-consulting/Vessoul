# Prompt 04: Decision Review and history

The organizer also acts as decision owner, as you chose. This plan changes stored data and closing permissions, so it needs approval before implementation. Prompts 05 and 06 remain separate steps.

## Confirmed starting point

- The Decision room lists open conditions and shows earlier rounds as counts (`src/atlas/engine.js`).
- Rankings and Live-With answers are stored together. A Live-With answer includes its exact result key (`src/atlas/records.ts`).
- The server sends permitted round summaries and strips other people's names (`src/atlas/view.ts`).
- Closing currently calls `atlas_close_group` through the organizer-only action (`src/lib/atlas.functions.ts`).
- A read-only schema check confirmed the existing group, organizer, revealed-round, response and option tables. No existing Atlas review or snapshot table was listed.

## Interface

1. Add a Decision Review section to the Group Workspace after revealed results, with a clear link from Quick Rank's Live-With step.
2. Show each “No” and concern without a name, including “No reason given” when someone chose not to explain. Keep the small-group identification warning (`DR-06`).
3. Give the organizer an equally visible written-response field for each condition. Participants can read permitted responses but cannot write as the owner.
4. Show proposed revisions as human-written drafts. An explicit action uses the existing add-option workflow; no automatic change or AI call.
5. Show a chronological round history: option wording where recorded, added/removed options, revealed group order, exact-version acceptance counts and owner responses. On phones use a stacked list, not a wide timeline.
6. Keep individual preference, group order, conditions and acceptance separately labeled. Non-responses remain visible and never count as acceptance (`DR-01`).

## Data changes to review

Add only the records needed for this workflow:

- **Round snapshots:** group, option-set key, result key, the option wording and order at that reveal, and recorded date. Preserve a new record for each distinct result/version.
- **Condition records:** private link to the source answer, exact snapshot, answer kind and wording as given. A changed answer makes its earlier record historical rather than treating a response as covering a new objection.
- **Owner responses:** condition record, written reply, optional proposed revision, responding organizer and recorded date. Keep earlier replies readable instead of overwriting them.

Do not delete, migrate or rewrite existing rankings. For older rounds whose original wording was not recorded, label it “Earlier wording was not recorded”; never substitute today's wording or claim it is the original. Start snapshots from verified current revealed results and future reveals, not guessed history.

A participant's existing “Delete my answers” action must also remove copied participant text and private references created by this feature. Retain only non-personal history where safe; do not defeat that deletion with a snapshot.

## Permission and closing rules

- Reuse the existing organizer membership; do not create a second owner role.
- Check membership, reveal state, exact version and record ownership on the server and in database functions. Deny direct visitor access to the new tables.
- Send history and condition text through the existing server visibility boundary. An uninvited reader of an invite-only question gets none of it; public visitors get only the existing permitted totals.
- An organizer may close only when each current “No” and concern has a nonempty written owner response. A “No” triggers review, not a veto or a required change (`DR-02`). Never require the participant to write a reason.
- Old responses never satisfy a new version or changed condition (`DR-04`). Show non-responses separately; do not silently treat them as objections or acceptance.
- Serialize the final closure check with concurrent answer changes so an objection cannot arrive between the check and closing.

## Implementation sequence

1. Show the concrete migration and permission changes for review; apply only after approval.
2. Add snapshot/review records and server validation, including deletion cleanup and atomic closure checks.
3. Add the stacked review/history interface using existing design tokens and controls.
4. Preserve the existing reveal restrictions, ranking method, participant editing rights, Arti limits and security statuses.

## Acceptance checks

- A participant cannot submit an owner response, including by a direct call.
- An organizer cannot close with an unanswered current condition; they can close after responding in writing without forcing acceptance.
- A changed condition or version requires its own response. Earlier rounds remain distinct and readable.
- Hidden and invite-only content stays hidden, and names never appear beside conditions.
- Participant deletion removes copied personal answer content.
- Phone, tablet and desktop layouts; both themes; keyboard focus; 44-pixel controls; no sideways page scrolling.
- Unit, engine and database checks, plus authorized browser flows for participant and organizer roles.

No publishing, ranking-method changes, unrestricted guest Arti access or production Intelligence Map is included.
