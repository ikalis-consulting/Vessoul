# Prompt 04: stored records and permission changes

The Decision Review plan is approved. Its first implementation step, and your standing data rule, require showing the concrete stored-record changes before applying them. This is that review. Nothing below has been applied.

## What people will see

In the Decision room's Group Workspace, a Decision Review section will follow revealed results. Quick Rank's Live-With step will link to it.

- Every current “No” and concern appears without a name. A blank explanation reads “No reason given.” Wording may identify someone in a small group, so the existing warning stays visible.
- The organizer writes a response to each objection and can add a proposed revision, clearly labeled as a draft. Saving a response never changes an option. A separate explicit action fills the existing new-option form; the existing add-option action remains necessary.
- A stacked chronological history shows recorded option wording, changes between versions, revealed group orders, exact-version acceptance, unanswered counts and written responses.
- The organizer keeps final authority. They may close after answering all current objections, even if someone still says “No.” Acceptance is never inferred from closure or ranking (DR-01, DR-02).

## Add three kinds of records

| Record | Stored fields | Why it is needed |
| --- | --- | --- |
| Round snapshot | Group, option-set key, result key, version fingerprint, option wording, group order, whether wording was recorded at reveal, recorded date | Keep versions apart and preserve wording actually recorded (DR-04). |
| Review answer | Snapshot, private source-answer reference, explicit answer kind, exact condition wording, whether it is current, recorded date | Preserve changed answers without carrying them to another version. “Yes” is included only to count explicit acceptance history; only concerns and “No” need owner responses. |
| Owner response | Review-answer reference, written reply, optional revision draft, responding organizer, recorded date | Keep written responses and earlier replies readable instead of overwriting them (DR-02). |

No names, roles, email addresses or account IDs go into the public-facing review. Source-answer references and organizer IDs stay private on the server.

The concrete SQL table/index/access draft is in the companion `roadmap-prompt04-schema.sql` review file. It is a draft, not an applied migration; validation functions and triggers must ship with it.

## Access changes

The live checks confirmed that the existing response, organizer, group and revealed-round tables have row-level security enabled and neither visitors nor signed-in browsers can read them directly. Preserve that pattern:

- The three new tables have row-level security enabled, with no visitor or signed-in-browser grants or policies. Only the app's privileged server client can read/write them.
- Every callable mutation is restricted to the privileged server role. The server derives the caller from verified sign-in, not a submitted identity.
- Writing an owner response checks organizer membership twice: in the server handler and in the stored function. Participants cannot write owner responses, even by calling the handler directly.
- The reader's existing server-built view decides which revealed rounds they may read. A review cannot expand that permission. Uninvited readers of invite-only questions get none of the history; visitors get only existing permitted totals.
- Hiding a result hides its review/history too. Organizers may still use their existing private tools, but no hidden group order is exposed by the new section.

## Exact-version and closing changes

These functions and triggers must accompany the tables in one additive migration:

1. **Register a snapshot:** the server uses the existing ranking function and permitted group summary, never a second ranking method. The database verifies the group/round is revealed and checks a fingerprint of the current ranking and option data under the existing group lock before recording it. A changed input refuses the write and requires reloading.
2. **Record review answers:** copy only explicit answers for that exact snapshot/result. Changing an answer marks the previous record historical and appends a new one. Clearing an answer makes it unanswered. Blank reasons remain allowed. A reply to a historical record never satisfies a changed current objection.
3. **Write an owner response:** require a current eligible objection, nonempty trimmed reply, organizer membership, revealed matching version and an open group. Append replies; do not modify participant text. An optional revision is text only, not a change to the options.
4. **Close a Decision room:** refresh/verify its current review state, then use the existing group lock for the final database check and closure. Refuse closure if any current exact-version “No” or concern lacks a nonempty owner response. Refuse when the current review cannot be verified; do not fail open. An answer change and closure must acquire the same group lock, so neither can bypass the other.
5. **Changed options, ranking or test marks:** invalidate the affected current snapshot and require a newly verified snapshot before owner response/closure. Keep earlier history but never use it to satisfy the current version.
6. **Deletion cleanup:** deleting a source response cascades through its copied review answers and owner responses. Setting the source response's data to null must do the same. The existing participant “Delete my answers” therefore removes copied condition text and private references as well as the original answers. No additional participant content is kept in a snapshot.

This feature targets Decision rooms. The Rank board's existing first-choice Live-With semantics and separate closing path remain unchanged; the known difference from whole-order acceptance is outside this request.

## Existing data

- Do not rewrite, migrate or delete existing rankings or Live-With answers to introduce this feature.
- Capture verified current revealed results and future reveals; do not guess earlier wording.
- Older rounds without a recorded snapshot read “Earlier wording was not recorded.” Keep their existing permitted counts; do not substitute today's words.
- Acceptance history is calculated from retained explicit review answers for that version. It is not a permanent copy of identifiable participant answers after deletion.
- No scheduled job, new sign-in method, AI call, Arti allowance change or security-finding status change.

## Checks required before reporting prompt 04 complete

- Unit/engine tests for missing replies, blank reasons, changed conditions and changed versions.
- Direct server/database calls: participant cannot answer as owner; non-organizer cannot close; missing reply refuses closure; a written reply allows closure without requiring “Yes.”
- Hidden-round and invite-only privacy checks, including absence of names/private references in responses.
- Deletion and concurrent answer/closure checks in isolated test records, removed afterward.
- Phone/tablet/desktop, light/dark, keyboard, 44-pixel controls, no sideways scrolling, and screenshots of populated review/history.
- Compilation, existing tests, documentation checks and independent code review.

Prompts 05 and 06 follow after prompt 04 is implemented and checked. Nothing will be published.
