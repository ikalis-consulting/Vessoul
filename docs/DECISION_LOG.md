# Decision log

Choices that shape the code, newest first. Add a row when a later reader would ask "why is it like this?"

| Date | Decision | Why | Instead of |
|---|---|---|---|
| 2027-01-02 | "Morph" stays on every page for now | It is Joe's word, so Joe is asked first ([question 6](CONFORMANCE.md#questions-to-settle)) | "New option" |
| 2027-01-02 | The ranking question still says "work on first" | People have already answered it, and new words could change what their answers mean (`DR-04`) | "come first" |
| 2026-12-30 | The home page opens with a made-up example the visitor can change, and builds to a fourth plan | The owner asked for a page about participation and discovery. With three plans the leader is always somebody's favorite, so the headline's question is only answered in section 04. | An open book showing one real question |
| 2026-12-30 | "Rotating" questions change once a day and when the visitor asks | Motion only follows a user action (`DES-06`) | A carousel that moves by itself |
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
| 2026-12-31 | Invited people keep Arti, with one shared daily total per invite link | One link can be used to join many times, so the total caps the cost | Sign-in only |
| 2027-01-01 | Quick Rank opens first, and the earlier pages stay as the Group Workspace | One question at a time is easier for a first visit. Groups that use the grid lose nothing. | Replacing the grid |
| 2027-01-01 | dnd-kit's plain-page version (`@dnd-kit/dom`) for dragging, loaded only on the ranking step | The atlas engine draws pages from text, so the React version would need a second React tree inside it. The plain version works on the same cards. | Writing our own dragging; `@dnd-kit/core` |
| 2027-01-01 | The insights engine calls `groupOrder` for the current method, and normalized Borda is a second choice for comparison only | The order of real decisions must come from one function (`DR-09`), and changing it is Joe's decision | Making Borda the default |
| 2027-01-01 | Guests see a result only on a made-up question of its own | Made-up people never sit beside a real, open decision (`CON-04`) | Filling a real question with example people |
| 2027-01-01 | Reasons from Quick Rank are listed by question, in alphabetical order, without names | The order they were saved in could show who wrote what (`DR-06`) | Showing them beside each ranking |
| 2027-01-01 | Organizers see aliases too. Nobody in a group is shown a real name. This replaces "Only organizers see names" above. | The owner decided. A "No" is easier to give when no one can trace it (`DR-06`). An organizer can no longer tell whose an old or test entry is, so the person has to say. | Names in one list for organizers |
| 2027-01-01 | In `/experiment/common-ground`, the made-up people are never shown accepting or refusing the visitor's Morph | Nobody asked them, and silence isn't acceptance (`DR-01`). Writing their answers in advance would fix the outcome. | A made-up rise in acceptance at the end |
| 2027-01-01 | The experiment shows how many people put each plan at each place, and no group order | The order of a real decision comes from one function (`DR-09`), and made-up counts shouldn't look like it | Showing a made-up collective result |
| 2027-01-01 | The experiment offers five acceptance answers, adding "I need something changed" and "I need more information". The app keeps its three. | The owner's plan for the experiment asked for them. Changing the app's answers changes saved data and needs approval (`WORK-01`). | The same three in both places |
| 2027-01-01 | In the Studio, the organizer builds the revised alternative and takes one out to make room | Three to rank stays easy on a phone, and every round compares the same number | Adding a fourth alternative each round |
| 2027-01-01 | Common ground uses plain counts by first choice, with no automatic opinion groups | Anyone can check a count. Clusters need many more answers and are hard to explain. Pol.is, the best-known example, is under the AGPL, so its code is not reused here. | Pol.is-style clustering |
| 2027-01-01 | The Studio's list of links comes first and the drawn map loads on request | The list works on phones and with screen readers, and the drawing is large | Opening with the map |
| 2027-01-01 | Decision Studio shows no group order until Joe's approved method is connected | The owner asked for an "unavailable" state, and the method is Joe's (`DR-09`) | Showing the Decision room's order |
| 2027-01-01 | In the Studio, decisions stay in the browser and test answers only in the open page | The owner asked for no database change, and answers never go in browser storage | Saving to the shared atlas |
| 2027-01-01 | The Studio's waterfront example includes made-up answers about its revised plan, unlike the experiment | A dashboard and report need a finished decision to show. It is labeled as simulated on every page and in every download. | An example that stops halfway |
| 2027-01-01 | The Studio uses forest green, ivory and amber, set in one block of its stylesheet | The owner asked for it on these pages. Deleting the block brings back the site's theme. | The Cyberpunk theme (`DES-01`) |
| 2027-01-01 | The report becomes a PDF through the browser's print window | It needs no new package, and the page and the PDF can't differ | `@react-pdf/renderer`, which needs a second copy of the layout |
| 2027-01-01 | React Flow and ELK draw the disagreement map, loaded only when someone opens it | The layout engine is 1.6 MB before compression. A list with the same content sits beside the map (`A11Y-02`). | Loading it with the page |
| 2027-01-02 | Each chapter happens in a made-up place modeled on a real one. The real facts sit in their own labeled section. | Most of these decisions are still open, and made-up people never appear beside a real, open decision (`CON-04`) | Made-up residents speaking in the real city |
| 2027-01-02 | A chapter has four made-up people, and the visitor takes the fifth chair | The owner asked for five points of view and one empty chair. Answering from it is a choice, not a requirement. | Five made-up people and a visitor |
| 2027-01-02 | Chapters use four labels: Documented, Calculated, Simulated and Contributed | The owner asked for them. They tell a reader what kind of evidence each thing is. | One note at the bottom |
| 2027-01-02 | The other suggested mix appears only after the visitor builds one | Shown earlier, it would look like the right answer (`CON-06`) | A ready-made fourth option |
| 2027-01-02 | The Living Atlas has its own colors and type, and stays light in the dark theme | The owner's visual plan set them, and each scene's color tells the hour. Its styles sit under one class, so no other page changes. | The site's theme (`DES-01`, `DES-03`) |
| 2027-01-02 | Its made-up people answer the visitor's plan, by fixed rules the page names. The experiment's people never do. | The story is about seeing a change of plan change the answers. They can also say no, and a blank is never a yes (`DR-01`). | A plan nobody answers |
| 2027-01-02 | The Living Atlas happens in a made-up town, Lowtide. It was Portland, Maine at first. | The Maine book covers a real question on Portland's waterfront, so invented people there could be taken for residents (`CON-04`) | Keeping the real name, with a note |
| 2027-01-02 | The problem statement uses the OECD's 2026 results, not the 2024 ones in the owner's draft | The newer survey asks the same questions: 31%, 40% and 43% | 30%, 39% and 44%, which describe 2023 |
| 2027-01-02 | Research docs live in `docs/research` and `docs/evidence`. Experiments stay in `LAB.md`, and there is no results page yet. | Each fact has one place, and an empty results page could look like a finished pilot | A separate file for each experiment, and a blank `pilot-results.md` |
| Earlier | Keep the imported engine and mount it in one React component | Preserves the supplied interface | A rewrite in React |
| Earlier | The server decides what each reader is sent | A hidden result can't leak if it is never sent | Hiding it on the page |
