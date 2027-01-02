<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Product rules
- Read docs/RULES.md before any change. It says how the product must behave; it is not a list of work to start. Cite rules by number, such as DR-04.
- If a request conflicts with a rule marked MUST, stop and ask. If the code already differs from a rule, report it and do not fix it unasked. Known differences and open questions are in docs/CONFORMANCE.md.
- Follow the working rules in CONTRIBUTING.md. For a change to data, permissions, ranking or AI, show a short plan and wait for approval.

## Atlas architecture
- Rank page results come from `everyone(b)`, never from `cols(b)`, which is only the columns the grid draws. A ranking whose option set differs from the board's is not finished; the server uses the same test.
- Failed saves wait in `S.retry`, one per entry. `handOver` clears everything personal from the page when someone signs out.
- `src/atlas/option-order.ts` keeps one random number per browser tab for card order. No participant content goes in browser storage.
- `src/atlas/home-example.ts` holds the home page's opening and the made-up example that sections 03 and 04 share, used by both the server and the engine, so keep the catalog out of it. Sections 02 to 05 are in `src/atlas/home.ts`. County data loads only when needed, through `loadPlaces`.
- Quick Rank (`src/atlas/quick-rank.js`) opens first on /rank and /decision-room; the older pages are the Group Workspace. `S.mode` picks one, and an organizer starts in the workspace. Engine tests open the workspace unless they pass `mode: "quick"`.
- `src/atlas/insights` is pure: no saving, no server, no AI. Its `legacy` method must keep calling `groupOrder` (DR-09), and it must only be given rankings the reader was already sent. New cut-offs go in `THRESHOLDS`. See docs/INSIGHTS.md.
- Made-up people never appear beside a real question (CON-04): Quick Rank's demonstration is a question of its own (`S.qdemo`).
- Chapters (`src/experiment/chapters`, docs/CHAPTERS.md) use the experiment's ten steps. Real facts go only in `chapter.real`, each with a source; everything else happens in a made-up place (CON-04). Don't build a second engine for them.
- Decision Studio (`src/studio`, docs/STUDIO.md) works out no group order: `ranking-adapter.ts` says "unavailable" until Joe's method is connected. Organizer text is saved in the browser through `StudioSource`; answers never are. Its five answers and place counts come from `src/experiment/measure.ts`.
- Tests: see TESTING.md. Reproduce a page bug in `src/test/atlas-engine.test.ts` before fixing it.
- Keep the imported atlas engine in src/atlas, mounted and disposed by the TanStack home route, to preserve the supplied interface.
- Store participant content in Lovable Cloud shared collections; never persist it in browser storage.
- Arti's answers (/api/arti) call Anthropic directly on the server with the owner's ARTI_AI key, because the owner asked for that secret by name; common ground and Morphs (/api/arti-insight) still go through the AI Gateway with Claude.
- Atlas reads and writes go through loadAtlas and saveAtlasRecord (src/lib/atlas.functions.ts); visitors have no direct access to the atlas tables, and live updates use a content-free "changed" broadcast sent after each save, so the board stays shared without exposing the tables.
- What each reader is sent is decided on the server by buildView (src/atlas/view.ts), never by the page: account ids are replaced by "mine" and "locked" flags, so new atlas data must pass through it. Other people's names and saving times are replaced there by an alias (DR-06); nobody is sent another person's real name, organizers included. The saving rules live in saveRefusal (src/atlas/ownership.ts), shared by page and server, and are repeated in the database function save_contributor_atlas; change all three together.
- A question someone wrote (group `room:u-…`) is invite only: inviteOnly in src/atlas/ownership.ts. An account that opens an invite link has a row in atlas_participants found by accountHash (src/atlas/tokens.ts), and keeps its entries under the account. On open questions, a finished ranking opens only its own round (buildView). Board settings belong to the board's organizer.
- wordsLocked (src/atlas/ownership.ts) stops an option's words from changing once someone else has ranked it, because answers are tied to option ids (DR-04). saveAtlasRecord enforces it; the database function does not repeat it yet.
- Common ground and Morphs share a daily limit (insightPerPerson and insightTotal in src/atlas/arti-limits.ts), taken right before the paid call and refused when the counter cannot be read.
- Arti's group analysis (src/lib/arti-insight.server.ts) reads participant answers from the database on the server and sends them by role only; the page supplies only the decision and option text, so page-supplied text can never stand in for what people said.
- /api/arti answers only a signed-in account or an invited participant (guests get 401 before anything is counted or sent to Claude; a security fix, do not reopen unasked). The page sends only where the reader is; artiFacts (src/atlas/arti-facts.ts) builds the facts on the server from the asker's own buildView. The guest counters, Turnstile check and arti_guest_atlas are unused leftovers.
- Arti's limits live in src/atlas/arti-limits.ts and are counted per Eastern day in arti_usage (src/lib/arti-access.server.ts); an unreadable counter refuses. An hourly database-only job calls arti_purge.
- /api/arti: thinking has its own token room (arti-limits.ts); fitAnswer cuts the visible answer. Waiting texts: src/atlas/arti-wait.ts.
- /api/arti accepts an earlier Arti turn only with the seal the server issued for it (src/lib/arti-seal.server.ts, key ARTI_SEAL_KEY); the page writes the group's turns only, so no caller can invent Arti's side of a conversation.
- A saver is a signed-in account or a participant who joined by invite link; whoIs (src/lib/atlas.server.ts) decides which, and the page's word is never taken for it. A participant is a row in atlas_participants, proved by a return-link key kept in an HttpOnly, SameSite=None, Partitioned cookie (src/lib/atlas-join.server.ts); Supabase anonymous sign-in stays off.
- Invite and return links are random keys stored only as SHA-256 hashes (src/atlas/tokens.ts) and travel in the URL fragment, so they never reach server logs.
- New atlas interface code lives beside the engine (src/atlas/assist.js) and receives the engine's helpers through createAssist, so the imported engine stays small to patch.
- County facts and ready-made local questions live in src/local, supplied by the owner and copied in unchanged; the Map page calls them from the engine, and a visitor's location is used only in the browser, never sent, saved or logged.
- The map's menus (`src/atlas/map-menus.tsx`) are React Aria, loaded only on the map. The engine still draws plain `<select>` menus; each is hidden and replaced after every redraw, and choices go back through its `change` event. Keep the plain ones working: they are the fallback. The same file moves the county details the engine draws into tabs (`PARTS`).
- Arti's county question drafts (/api/arti-questions) use the AI Gateway with Claude Opus 5.6, as the owner asked; ANTHROPIC_API_KEY stays saved but unused. The route takes only a county code and topic, reads figures on the server, needs sign-in, and allows ten a day per account (atlas_rate_ok).
- DESIGN.md at the project root is the token and component reference; new styles use its CSS variables only.
