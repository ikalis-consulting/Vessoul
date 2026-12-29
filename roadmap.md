# Atlas import
- [x] Preserve all atlas screens, source content and illustrated covers.
- [x] Connect shared rankings, questions and options to Lovable Cloud.
- [x] Restore Arti and interactive map zoom.
- [x] Check browser flows, persistent saves, tests and errors.
- [x] Existing participant data: none; starting fresh with the uploaded reference content.

# Contributor accounts
- [x] Add Google/Lovable sign-in and sign-out without blocking public viewing.
- [x] Enforce owner-only edits/removal on the server; lock legacy entries.
- [x] Keep shared board settings and decision-room verdicts open to contributors.
- [x] Show ownership-aware controls across atlas screens.
- [x] Test ownership, legacy locks, sign-out and shared facilitation.
- [x] Profile decision: no extra profile (confirmed).

# Arti: Collective Intelligence Assistant (first increment)
- [x] DESIGN.md written from the current atlas tokens.
- [x] Ask Arti panel on every page with contextual actions.
- [x] Find common ground (said vs Arti's reading, confirm control).
- [x] Create a Morph: three drafts, edit, save as rankable option, fresh round.
- [x] Fictional parking demonstration, no sign-in, never stored.
- [x] Fixes: example label; ranking vs live-with shown separately, unanswered counted.
- [x] Tests and checks in the running app (phone/tablet/desktop, keyboard, light/dark).

# Atlas access rules
- [x] Database changes applied as approved (groups, per-group organizers, test mark, link record, saving rules).
- [x] Server: visitors get totals only; no account ids sent to anyone; no group order until shown (Results, Arti insight included).
- [x] Server: organizer actions (close, show or hide result, mark test, copy responses, link old entry).
- [x] Page follows the new rules without a design change; tests for each rule; checked in the running app.
- [ ] Name the first organizer of each group (waiting on the owner's answer). Until then nobody can show a result.
- [ ] Earlier rounds lose their shown result when a new round starts (fixed by the next database change, waiting on approval).

# Join without an email (waiting on approval of .lovable/reviews/atlas-join-database-changes.md and the speed-limit answer)
- [ ] Organizer creates an invite link for a group (organizers still sign in).
- [ ] Opening it: type a name or initials, optional role, start ranking.
- [ ] Private return link: long, random, only a hash stored, replaceable.
- [ ] One sentence before saving: who can see the name and answers.
- [ ] Limit how quickly one visitor can create entries.
- [ ] "Delete my answers" with a confirmation step.
- [ ] Without joining: look around, "Join to save" where saving isn't possible.

# DESIGN.md (owner's version alpha)
- [x] Owner's DESIGN.md adopted as the reference; token-to-variable table and change log added.
- [x] Tokens: control-border, book-dark marks, top-bar focus, 14px minimum, 44px controls.
- [x] Wording: example label, "so far", out-of-date answer, errors with "Try again", loading message.
- [x] Not a group result yet (three finished rankings, enforced on the server); Open conditions above the count.
- [ ] Stand-in ranking: needs a decision on who may mark a ranking as a stand-in.
- [ ] Join with a name: waiting on the database approval above.

## Left open after the polish pass (29 Dec)
- [ ] See the "Saved before accounts existed" and "Saved by someone else" labels in the running app (needs a group whose result is shown; not done on live data)
- [ ] Several failed saves in a row: only the last one is retried by "Try again"
- [ ] Phone home page: the shelf still starts below the first screen
