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
- [ ] Name the organizer of each built-in decision and ranking board (waiting on the owner's sign-in email). Nobody becomes organizer automatically any more, so until then nobody can show those results or create invite links.

# Join without an email
- [x] Database changes applied in this draft (they reach the app when the draft is accepted).
- [x] Organizer creates and switches off invite links; organizers still sign in.
- [x] Opening a link: name or initials, optional role, start ranking; one ranking each.
- [x] Private return link: long, random, only a hash stored, replaceable.
- [x] One sentence before saving: who can see the name and answers.
- [x] Speed limit: joins per link per network, saves per person per minute.
- [x] "Delete my answers" with a confirmation step.
- [x] Without joining: look around, "Join to save" where saving isn't possible.
- [x] Earlier rounds stay shown when a new round starts.
- [x] Names in a shown group reach only people taking part in it (Arti's group reading included).
- [x] Organizers: whoever starts a group organizes it (owner's answer, 29 Dec).
- [ ] A participant changes a ranking by removing it on Results and ranking again; no in-place edit in the Decision room.

# DESIGN.md (owner's version alpha)
- [x] Owner's DESIGN.md adopted as the reference; token-to-variable table and change log added.
- [x] Tokens: control-border, book-dark marks, top-bar focus, 14px minimum, 44px controls.
- [x] Wording: example label, "so far", out-of-date answer, errors with "Try again", loading message.
- [x] Not a group result yet (three finished rankings, enforced on the server); Open conditions above the count.
- [ ] Stand-in ranking: needs a decision on who may mark a ranking as a stand-in.
- [x] Join with a name.

## Left open after the polish pass (29 Dec)
- [ ] See the "Saved before accounts existed" and "Saved by someone else" labels in the running app (needs a group whose result is shown; not done on live data)
- [x] Several failed saves in a row: "Try again" now sends every one of them (audit, 29 Dec)
- [ ] Phone home page: the shelf still starts below the first screen

## Requests of 29 Dec, 16:16
- [x] Layout fix: supplied styles added at the end of src/styles.css; page head already names "VESSOUL Community Atlas" and has no twitter:site tag.
- [ ] Guide (six pages, demos, links in header, footer, home and Results): waiting on ikalis-guide.zip, which did not arrive; only guide.index.tsx and guide.$page.tsx did, and they need src/guide/.
- [ ] "Documentation" item in the menu below Bookshelf: waiting on which document it opens.
- [ ] 3D book carousel with reading mode: waiting on the carousel component (not attached) and on carousel versus all six books in view.

## Requests of 29 Dec, 16:24
- [x] SEO review run: one failing check (no sitemap); waiting on the owner's yes to add it.
- [x] Joining: the first signed-in person to save in an empty group with no organizer becomes its organizer (database rule applied). Groups that already hold entries still have none.
- [x] Database: measured; no database credits recorded in 14 days, 12 MB, all queries under 1 ms on average. Nothing changed.
- [ ] Guide: "Documentation" menu item opens the Guide (answered); still needs the src/guide folder.
- [x] Sitemap added at /sitemap.xml and named in robots.txt (reaches the live site on the next publish).

## Local questions on the map (29 Dec, 16:28)
- [x] Prompt 1: county finder, ready-made questions, "Edit and use", closed-book fix; six checks pass in the preview.
- [x] Prompt 2: Arti drafts three county questions on the owner's own Anthropic key; signed-in accounts only, 10 a day; checked in the preview.
- [x] Removed the "VESSOUL Community Atlas" line above the home page headline (owner's request, 16:39).

## Home hero and bookshelf (29 Dec, 16:41)
- [x] New hero: headline, sentence, two buttons, open book with the Maine waterfront question; books start on the first desktop screen.
- [x] Motion only on choosing a book or turning a page, under 400 ms; cover loops stopped.
- [ ] Second round (owner's plan): ranking cards with up and down buttons, and the Choose → Rank → Reveal → Live with it → Improve stepper. Not started; waits on the owner's go-ahead.
- [ ] 21st.dev Bookshelf and Book Flip component prompts were not pasted, so the existing shelf and book were adapted instead.

## Home video (29 Dec, 16:48)
- [x] Video section after the bookshelf with cover picture, note, three steps, transcript and closing button; "Watch how it works · 46 sec" under the hero buttons. Checked at 390, 768 and 1440.
- [x] Hero headline: owner confirmed the new one stays (16:50).

# Arti for guests
- [x] Database counters approved and applied; hourly database-only cleanup scheduled (24 runs a day, no publish needed).
- [x] Server: guests may ask; limits, hashed address, server-built facts, hidden-result rule.
- [x] Page: box and Send open to guests, note and questions left, limit messages, typed question kept.
- [x] Ranking cards: up and down buttons for keyboard and touch.
- [ ] Working ARTI_AI key (waiting on a valid key): both updated keys are rejected by Anthropic (401), so ordinary Claude answer tests are untested. Hidden-result refusals do not call Claude and passed.
- [x] Turnstile keys saved; bot protection is on. Real challenge test is untested.

- [x] Guest-only private-data-safe read approved and applied. Guest Arti never loads private fields from the database.

- [x] Direct handler tests: two guests each answer five questions on one network; sixth refused; hidden-result wording exact; private-data-safe guest read checked. Test questions given back, no rankings/plans saved.

- [x] Network (40), guest total (200) and member (30) caps checked with isolated test-only counters. Counters removed afterwards.
- [x] Build and 64 unit tests pass; browser checks on desktop/phone pass with stand-in answers.
- [ ] Ordinary Claude answers on desktop and phone: untested until ARTI_AI is accepted by Anthropic.
- [ ] Real Turnstile challenge on ikalis.site: untested (kept unpublished).

# Arti answering and waiting state
- [x] ARTI_AI and ANTHROPIC_API_KEY accepted by Claude; real answers checked signed in (Results, Decision room, 390 and 1440) and as a guest on the server.
- [x] Answers finish inside the 300-token limit (low-effort thinking, shorter word budget, visible note if cut).
- [x] "Arti is thinking…" then "Still working. Your question is safe." in both boxes; Send unavailable meanwhile; screen-reader status.
- [x] Bot check for guests: no longer needed, guests cannot ask Arti (security fix).
- [ ] Invited participant asking Arti in the browser: not checked.

# Security fixes, Dec 29
- [x] Arti answers only signed-in or invited people; visitors are told how to sign in.
- [x] Ranking or answering first no longer makes anyone an organizer.
- [x] Linking an old entry gives the same answer whether or not the email has an account.

# Next, proposed by the audit of Dec 29
The owner decides. Evidence and finish lines are in docs/KNOWN_ISSUES.md, and ideas are in docs/RESEARCH.md.

**Owner first.** These need a decision, not code.
- [x] Names beside answers: decided. People see an alias (`DR-06`).
- [ ] Settle questions 1 and 3 in docs/CONFORMANCE.md: guests and Arti, organizers seeing entries early.
- [ ] Run one real, low-stakes decision with 4 to 6 people, using docs/PILOT.md. What happens there should reorder everything below.

**Then build, in this order.** Effort: S is under a day, M a few days, L longer.

| | Work | Why now | Where | Effort | Waits for |
|---|---|---|---|---|---|
| 1 | Finish the security items sent to the owner | They come before inviting real people | Sent privately | S | Owner's yes |
| 2 | A decision owner who answers each condition in writing (`DR-02`) | The biggest gap between the promise and the app | `records.ts`, `ownership.ts`, `engine.js`, database | M | Database change in Lovable |
| 3 | Test the database's copy of the saving rules | They exist three times, and one copy has no tests | `drizzle/`, `ownership.ts` | M | A separate test database |
| 4 | Let people rank again after a board's options change | Someone can be locked out of the new round | `ownership.ts`, database | M | Database change in Lovable |
| 5 | Show what earlier rounds decided, and a one-page record | Results vanish into a count | `engine.js`, `view.ts` | M | Item 2 |
| 6 | Load one group at a time | One save makes every open page reload everything | `atlas.server.ts`, `storage.ts` | M | Before large groups |
| 7 | Move pages out of `engine.js` one at a time | Every page is in one hard-to-read file | `engine.js` | L | Each page's next real change |

**Not now:** VVorld, collective memory, a survey studio and more analytics. Each needs finished decisions first.

# Sitewide branding, Ask Arti and responsive pass (Jan 1 2027)
- [x] Logo: tab icon, Apple touch icon, web app manifest, header, footer, 404 header.
- [x] Ask Arti: audit chips, Send, Enter, follow-ups, waiting, errors, phone keyboard.
- [x] Fluid sizing tokens, depth and transitions; fix findings at 320 to 1920.
- [x] Verify at 320, 375, 430, 768, 1024, 1440, 1920 in both themes.

# Video replacement and icons (Jan 1 2027)
- [x] Replace the experiment video and preview image without changing its styling.
- [x] Remove the expandable story; no linked page to delete.
- [x] Complete VESSOUL symbol icons at 16, 32, 180, 192 and 512 pixels.
- [x] Check phone/desktop playback, layout and shared icon links (390/1440; seven routes; 195 tests).

# Approved orbit hero and roadmap prompts 01–02 (Jan 1 2027)
- [x] Audit preview and published pages; capture before screenshots and distinguish known functional gaps.
- [x] Build centered opening, open waterfront book and six-cover action-only orbit.
- [x] Fix confirmed presentation regressions without changing ranking, AI, permissions or saved content.
- [x] Verify widths, both themes, selection/reloads, keyboard, shelf and video; save after screenshots and audit report.
- [x] Run tests and documentation/compilation checks; keep unpublished.

# Roadmap prompts 03–06 (one at a time)
- [x] Prompt 03: clearer stages, visible sources, phone cards, separate acceptance; shared-refresh fix; 246 tests and browser checks passed.
- [x] Prompt 04: Decision Review plan approved; the organizer is decision owner.
- [x] Prompt 04: concrete record/access changes approved and applied; private snapshots, exact-version answers, owner replies, deletion cleanup and atomic closure guards.
- [x] Prompt 04: stacked mobile-friendly Decision Review and chronology; explicit human revision drafts; Quick Rank link.
- [x] Prompt 04: 260 tests, compilation/docs, populated organizer 320/390/768/1440 and invited 390/1440 both themes, access/closure/concurrency/deletion checks passed. Test group removed; unpublished. Real-device Safari and screen readers remain untested.
- [ ] Prompt 05: audit and improve Ask Arti after prompt 04 review; preserve eligible access, limits and protections.
- [ ] Prompt 06: isolated fictional Collective Intelligence Map after prompt 05 review; no production data dependencies.
- [x] Public page width checks at 360/390/768/1024/1440 in both themes; Quick Rank at 320–1440, signed-in 390/1440. Expanded populated groups remain unverified; unpublished.

# Playbook final polish and headline (Jan 1 2027)
- [x] Prompt 08: focused polish completed at 360/390/768/1024/1440; spoken cover names and the 44px tablet logo target fixed; 261 tests, 90 route scans and interaction checks passed; before/after screenshots saved; unpublished.
- [x] Home headline chosen separately by Darina: "Rank independently. Deliberate collectively. Decide together." Applied after the prompt 08 polish; the rest of the hero is unchanged.
