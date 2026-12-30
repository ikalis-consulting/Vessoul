# Decision log

Choices that shape the code, newest first. Add a row when a later reader would ask "why is it like this?"

| Date | Decision | Why | Instead of |
|---|---|---|---|
| 2026-12-29 | Use the "Cyberpunk" theme from 21st.dev. This replaces "Keep the current look" below. Layout, words and behavior stay. | The owner chose it | The warm wooden bookshelf look |
| 2026-12-29 | Dark text on the theme's pink, not its white | White reaches 3.45:1, and `A11Y-01` needs 4.5:1 | A darker pink with white text |
| 2026-12-29 | A question someone writes is invite only. Built-in questions stay open. | People should know who can read what they wrote. The owner decided. | Any signed-in person can join any group |
| 2026-12-29 | An account that opens an invite link gets a row in `atlas_participants`, found by a hash of the account and the group | It needs no new table, and an invite works the same for everyone | A separate membership table |
| 2026-12-29 | People see each other under an alias. Only organizers see names, in one list away from the answers. | People soften a "No" when their name is on it (`DR-06`). Organizers still need names to mark tests and link old entries. | Names beside rankings; aliases people choose, which wouldn't cover names already saved |
| 2026-12-29 | Keep the current look and improve what happens inside it | The illustrated atlas is already distinctive and follows [DESIGN.md](../DESIGN.md) | A redesign |
| 2026-12-29 | In the challenge, the visitor takes the one empty chair and is counted there. Nothing leaves the page. | Four people are tied, so the visitor sees one ranking decide who leads. Real results stay separate (`SEC-08`). | Comparing the visitor with five made-up people, or a total of six |
| 2026-12-29 | `/garage` asks about every plan and price, and keeps answers only in the open page | A plan nobody ranks first can still be the one most people could live with. Saving answers needs an approved data plan (`WORK-01`). | Asking only about the first choice, or saving to the shared atlas |
| 2026-12-29 | One random number per browser tab decides the card order | It survives a reload and says nothing about the person | Saving an order for each account |
| 2026-12-29 | Signing out clears everything personal from the page | Groups share devices | Keeping drafts |
| 2026-12-29 | County data loads only when the map or county list needs it | It was 40% of the atlas script on every first visit | Loading it with the home page |
| 2026-12-29 | Tests use the server's real rules on an in-memory atlas | No test can touch real answers, and permissions are still exercised | A shared test account |
| 2026-12-29 | Lint isn't required on pull requests yet | It would fail on about 2,300 old formatting errors | Reformatting everything inside another change |
| 2026-12-29 | Extend `roadmap.md`; don't add `ROADMAP.md` | The two names are the same file on Mac and Windows | Two roadmaps |
| 2026-12-29 | Only signed-in or invited people can ask Arti | Protects the owner's AI costs | Open to guests |
| 2026-12-30 | Only signed-in accounts can ask Arti. People who joined by link without an account are asked to sign in. | One link holder could otherwise run up the owner's AI costs. A security fix the owner chose. | A shared daily total per invite link |
| 2026-12-30 | An invite link lets one person join, then stops working. Organizers make one for each person. | A link that worked many times let one person rank under several names. A security fix the owner chose. | One link for the whole group |
| Earlier | Keep the imported engine and mount it in one React component | Preserves the supplied interface | A rewrite in React |
| Earlier | The server decides what each reader is sent | A hidden result can't leak if it is never sent | Hiding it on the page |
