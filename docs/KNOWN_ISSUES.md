# Known issues

Found in the December 29, 2026 audit. Security details aren't written here; they go to the owner directly.

Effort: **S** is under a day, **M** a few days, **L** longer.

## Fixed in this audit

| Severity | What was wrong | Who it hurt | Test |
|---|---|---|---|
| High | Names appeared beside conditions for people taking part (`DR-06`) | Everyone in a group | `atlas-ownership.test.ts`, `atlas-engine.test.ts`, `group.spec.ts` |
| High | The Rank page worked out results from the first ten rankings only | Groups over ten could see a different first choice than the server. Later joiners had no column, so they couldn't answer. | `atlas-engine.test.ts` |
| High | After an option was removed, an old ranking said "Done" but was never counted, even after ranking again | Anyone who ranked before the change | Same |
| High | "Try again" could put an older answer over a newer one | Anyone on a poor connection | Same |
| Medium | After several failed saves, only the last was sent again | Same | Same |
| Medium | After signing out on a shared device, the next person saw "Your ranking is in" and could find the last person's Arti chat | Groups sharing a device | Same, and `group.spec.ts` |
| Medium | Option cards were reshuffled on every reload (`DR-10`) | Everyone in a Decision room | Same |
| Medium | The 3-minute challenge gave the visitor nothing to do | Every new visitor | Same, and `app.spec.ts` |
| Low | Results said "still loading" after loading had failed | Anyone offline | Same |
| Low | Bars in the example's group order were invisible | Every reader of the example | Seen in a screenshot |
| Low | Results could be listed by search engines (`PAGE-01`) | Participants | `app.spec.ts` |
| Low | The ranking grid couldn't be scrolled by keyboard on a phone | Keyboard users | `app.spec.ts` |

## Decision Review update (January 1, 2027)

The `DR-02` gap is addressed in Decision rooms: the organizer writes responses to current objections, previous conditions and replies remain in recorded history, and closure checks are enforced on the server and in the database. Blank reasons remain optional. The other audit issues below are unchanged.

## Open

| Severity | Issue and evidence | Affected | Fix | Effort | Done when |
|---|---|---|---|---|---|
| Medium | Every visit, and every save by anyone, makes each open page reload the whole atlas. `readAtlas` reads all eight tables each time. | `atlas.server.ts`, `storage.ts` | Load one group at a time and name the group in the change signal | M | One save in group A causes no load in group B |
| Medium | On the Rank page, a Live-With answer stands when the places below first change (`DR-04`) | `engine.js`, `view.ts` | Decide whether the question is about the first choice or the full order, then make both agree | S | The wording and the stored version match |
| Medium | If a board's options change after its result was shown, people who ranked the old set can't rank the new one, because shown rankings are locked and each person has one | `ownership.ts`, database | Allow one ranking per round on boards, as Decision rooms do | M | A person can rank a new set without losing the old one |
| Medium | The saving rules exist three times: page, server and database. Only the first two are tested. | `ownership.ts`, `drizzle/` | Run the same cases against a test database | M | One list of cases runs against all three |
| Medium | The main script is 168 kB compressed before any page code | `__root.tsx`, `client.ts` | Load sign-in code after the first view | M | Under 110 kB |
| Low | `engine.js` holds every page as long lines of text | `engine.js` | Move one page out each time it needs a real change. Don't rewrite it at once. | L | Each page has its own file |
| Low | About 2,300 formatting errors | Most of `src/atlas` | One formatting-only pull request, when no other work is open | S | `bun run lint` passes and runs on pull requests |
| Low | `src/atlas/atlas.css` isn't loaded by anything, and differs from `src/styles.css` | `atlas.css` | Delete it once the owner agrees | S | One stylesheet |
| Low | The `src/components/ui` kit and about 35 packages are unused. They aren't sent to visitors. | `package.json` | Keep while Lovable may use them | S | Decided |
| Low | Guest limits and the bot check for Arti are leftovers | `guide.ts`, `arti-limits.ts` | Remove once [question 1](CONFORMANCE.md#questions-to-settle) is settled | S | No unused path remains |
