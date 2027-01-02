# Changelog

Notable changes to the app, the documentation and the rules. For every change, see the [commit history](https://github.com/ikalisi/Vessoul/commits/main).

## 2027-01-02: quicker starts in the example, the Decision room and the Studio

- **The made-up example** opens on the ranking. It says who the visitor is, shows a picture for each plan, and says what to tap next. The result starts with what the visitor's ranking changed, then shows who got their first choice. It has six steps instead of seven, because the first two showed the same three cards.
- **Ranking on your own**, on the Rank page and in every Decision room, starts on the cards. It has four steps instead of five, for the same reason. The headline is smaller, all three options fit on a laptop screen, and the heading says what to tap next.
- On both, the main button stays in view at the bottom of the screen. It never hides what has keyboard focus.
- **Decision Studio** greets a new organizer with three ways to begin: a finished example, a ready-made question, or a blank one. Three ready-made questions fill in the choices and nothing about who is asking.
- While an organizer writes, the page shows what people will see. Place, background and links wait behind one line until they are wanted.
- After a test answer, one button adds the next. The page shows how many more are needed before results can be seen.

Who sees a ranking, and when, did not change (`DR-03`). Neither did the ranking rule, saved data or any address.

## 2027-01-02: chapters to play in the regional books

- Open a regional book and choose "Play a chapter". Each takes a real question, sets it in a made-up place, and uses the same ten steps as "The Option Nobody Chose". See [Chapters](docs/CHAPTERS.md).
- There are 19, at least three in each book: everyday decisions, competing interests and long-term consequences.
- Every chapter starts with documented facts, each with a link and the date it was checked. Four labels say what is documented, calculated, simulated or contributed.
- Each has an empty chair the visitor can answer from, and a link to the same disagreement in another book.
- Some chapters let the visitor share out money or land after ranking, and set that beside the ranking. Four have a closer look, such as a slider that shows who wants the same parking spaces through a day.

Nothing is saved or sent. No permission, ranking rule or data changed.

## 2027-01-02: fixes in Decision Studio and the README

- On a slow connection, "Save and close" no longer brings a person back to the form they just left. A second press on "Open round 1" does nothing.
- Dates follow the reader's own calendar. In the evening in Maine they used to show the next day.
- The recorded decision names who has the final say exactly as the organizer wrote it. It used to change capitals and add an extra "the".
- Copying a draft without a title leaves the title empty. A preview skips links that are only half written.
- Decision Review says "1 current condition awaits" instead of "1 current conditions await".
- The README is rewritten and about half as long. It starts with one example, links every page you can try, and leaves the lists of insights, experiments and places to their own documents. It has new pictures, the right step names, and help for a computer without IPv6.

No page, address, permission, ranking rule or saved data changed.

## 2027-01-02: a playable story, "The Living Atlas"

- A new page at `/living-atlas`. One visitor and four made-up people decide what an old pier should become, in eight steps: leave something on the bench, rank, give reasons, say what you could accept, unwrap four stories, see the group, build a fourth plan, and see what changed.
- The four made-up people answer every plan by fixed rules, and the page says so. A changed plan is a new version, and everyone is asked again. An answer left blank is never a yes.
- The home page links to it, below the video. Search engines are asked to skip it. Nothing is saved or sent, and reloading clears it.
- Two other challenges, The School Bell and The Last Green Space, are shown as not playable yet.
- It adds no package. The maps use React Flow and the cards use dnd-kit, as the site already does.

No other page's address, permission, ranking rule or data changed.

## 2027-01-02: the evidence behind the experiment

- The README says why the experiment exists, with figures checked at their sources. It also explains the group order, shows how a result would be reported, and separates automated tests from usability tests and real decisions.
- New pages: [the problem](docs/research/problem-statement.md), [other research](docs/research/literature-review.md), [hypotheses](docs/research/hypotheses.md), [methodology](docs/research/methodology.md), [metrics](docs/research/metrics.md), [sources](docs/evidence/sources.md) and [limits](docs/evidence/limitations.md).
- Four labels for what a reader sees: Documented, Calculated, Simulated and Contributed.
- The docs check now reads folders inside `docs`.

Nothing in the app changed.

## 2027-01-01: the experiment and Decision Studio are in the menu

- The menu has two new items: Experiment, which opens "The Option Nobody Chose", and Studio, which opens Decision Studio. With seven items, it folds behind a Menu button on tablets as well as phones, up to 1099 px wide.
- The map page shows it as a button beside Biddeford's garage prices, labeled as a made-up town. It isn't a pin, because the pins are real places (`CON-04`).
- The experiment has the same menu as the other pages. Before, it had only a link to the bookshelf.
- The browser's Back and Forward buttons move between the experiment's steps and keep the answers. Before, Back left the page.
- `/experiment` opens the experiment. Before, it said "not found".
- The last step can download the decision record as a text file.

## 2027-01-01: Decision Studio for organizers

- New pages: a workspace at `/studio`, a decision builder at `/studio/new`, a dashboard at `/dashboard/:id` and a report at `/report/:id`. See [Decision Studio](docs/STUDIO.md).
- It is for trying out. It holds three made-up examples, and decisions written in one browser with test answers. Nobody can be invited, and nothing is sent.
- The dashboard asks what would need to change for more people to accept a plan. Every number is worked out from the answers.
- The group order says "unavailable" until Joe's approved method is connected. No other method takes its place.
- The report prints, saves as a PDF from the print window, and downloads as CSV or a web page.
- These pages use forest green, ivory and amber. The rest of the site keeps its theme.

No other page, address, permission, ranking rule or data changed.

## 2027-01-01: an experiment, "The Option Nobody Chose"

- A new page at `/experiment/common-ground`. One visitor and four made-up people decide what an old cannery lot should become, in ten steps: story, share, discover, rank, group, map, Morph, rank again, accept and history.
- Every number is worked out from the answers on the page. The page shows plain counts, not a group order. Made-up people are labeled, and they are never counted as accepting the visitor's plan.
- Nothing is saved or sent, and reloading clears it. Search engines are asked to skip it.
- Two new packages draw the map: `@xyflow/react` and `elkjs`. They load only when the map opens.

No other page, address, permission, ranking rule or data changed.

## 2027-01-01: a shorter opening, county tabs and tidier tablets

- The home page opening on tablets and computers is about a quarter shorter. Three covers stand on each side of the open book, and each sentence of the headline has its own line.
- The map's county details are in tabs: Questions, Ideas, Rents and, where there are any, Meetings. On a phone the page is a little over half as long as before. If the tabs cannot load, the parts show one after another.
- On tablets, question cards put the photo beside the words. On phones and tablets, the books on Rank are one row that scrolls sideways.
- Fixed invalid HTML: headings and lists inside buttons in the open book and the Group Workspace.

## 2027-01-01: better menus on the map

- The county and town menus can be searched: type a few letters instead of scrolling through 119 counties. The closed county menu names the state too, because ten county names are in more than one state.
- The map's three menus now look the same on every device, in light and dark. They are built with React Aria and load only on the map. If they cannot load, the browser's own menus stay.

## 2027-01-01: a new home page video

- The video on the home page is now "Every town has a Dee", 45 seconds. The words beside it and its opening picture match. The file is in `public/video`.

## 2027-01-01: a clearer map

- Choosing a county shows its name and figure right under the map on phones, where before the change was off screen.
- The full map has one pin per place with its number of questions. Choosing it zooms in to the questions. Every pin has a 44px target, and none overlap.
- The map can be moved with buttons as well as by dragging (`A11Y-02`).
- Loading and "could not be loaded" messages appear inside the map and are announced to screen readers.
- The chosen county stands out on every color. The color key sits with the map, and questions come before rents and council meetings.

Addresses, permissions, ranking and data did not change.

## 2027-01-01: Quick Rank and insights

### Added

- **Quick Rank** on the Rank page and in every Decision room: five steps, from reading the options to thinking again. Each option is a picture card with one sentence, who it helps, what it costs and its sources. Cards can be dragged, tapped into place, moved with arrows or placed with number keys, and moves can be undone.
- Three optional questions after ranking: why the first choice, what worries you about the last one, and what might change your mind. The last two are new fields on a saved ranking in a Decision room, and the concern is new on a Rank board. No database change is needed.
- A made-up question that visitors can rank to see what a result looks like. It never appears beside a real question's answers, and nothing in it is saved.
- **What the rankings show**: seven insights worked out by fixed rules, in Quick Rank and in the Group Workspace, for people who can already see the group's rankings. See [docs/INSIGHTS.md](docs/INSIGHTS.md).

### Changed

- The pages that were there before are now the **Group Workspace**, one tap away. Nothing was removed from them. Organizers start there.
- "How firm is it?" says "It wins every pair" where it used to say "Firm", because the new stability check can find that taking one ranking away would change what leads.

The group's ranking rule did not change (`DR-09`).

## 2026-12-30: a shorter name and a new example

- The name in the top left corner of every page is now "Vessoul". Browser tabs and shared links still say "VESSOUL Community Atlas".
- The made-up example in sections 03 and 04 is now a leaking town pool: close it, repair it or build a new one. The layout and the way it counts are the same.

## 2026-12-30: a shorter README

- The three flowcharts are now drawn pictures, each with a phone version. On a phone their words had shrunk to about 6 pixels.
- The text is about a third shorter. The full experiments, nine weeks and workshop are in `docs/LAB.md` and `docs/PROGRAM.md`.
- The sections that had been cut off are back: evidence, status, getting started and governance.

## 2026-12-30: layout, buttons and the map

### Changed

- The Main Street example is no longer in the home page opening. The headline and two buttons lead straight to the bookshelf. Sections 03 and 04 still use the example.
- In an open book, Arti's guide moved to the right page, so the two pages are about the same length and the challenges come sooner on a phone.
- On a computer, the map stays in view while you read the county panel.
- In the 3-minute challenge on a phone, the seven steps are one row of numbers.

### Fixed

- Ask Arti appears once on each screen. It used to appear twice on phones, and on tablets it covered part of the page.
- "Join to save" opens the sign-in choices. It used to show only a short message.
- In a Decision room, visitors who finish an order are told that it isn't saved and how to save one.
- On phones, swiping over the map scrolls the page instead of getting stuck, the blank band above the map is gone, and pins no longer hide the names of places.
- Other people's "Can you live with it?" answers are shown as words. They used to look like buttons that did nothing.
- "Project documentation" on the home page opens the documentation folder. Its old link pointed at a README heading that no longer exists.
- Six links in the README pointed at sections that are not in it. They now open the matching document.
- Rows that left one card or chip alone on a second line, a wide gap under each challenge question, and a squeezed Send button.

## 2026-12-30: a simpler opening

### Changed

- The home page example is shorter: one question, three plans, one ranking to move and one line of result. Who each plan helps and costs is now in section 03.
- Tablets and phones held sideways show the headline and the example side by side.

### Fixed

- On phones, the ranking arrows no longer move under your thumb after you press one.
- On phones, Ask Arti no longer sits between the top bar and the headline. It's after the last section, and still in the Menu.
- On tablets, Sign in stays on the same row as the menu.
- On a slow connection, buttons in the opening now work when pressed before the page has finished loading.

## 2026-12-30: a new home page

### Added

- The home page opens with "What happens when nobody gets their first choice?" and a made-up example. Visitors move one person's ranking and see the group's order change.
- Five sections below it: the bookshelf, three real questions, a vote beside a full ranking, building a fourth option, and what this research is.
- Links to the documentation, the code and the discussions.

### Removed

- The open book beside the headline, the link to the video near the top, and the video's three steps and closing button. The video itself stays, after the last section.

## 2026-12-30: a README with pictures

### Changed

- The README has numbered sections again, like the home page, with a short list of links at the top.
- Three drawn diagrams replace the old flowchart: one decision, how a decision moves, and how an idea is tested. Each has a taller version for phones, and they read the same in light and dark mode.
- It lists each part of the Atlas with what works today, the seven place questions and how acceptance is counted.

## 2026-12-30: a clearer README

### Changed

- The README now says what the Atlas is, who it's for and what to try on the first screen. It's less than half as long.
- The eight experiments moved to [The laboratory](docs/LAB.md), each with a small test and a reason to drop it. The nine-week plan and the workshop moved to [The program](docs/PROGRAM.md).

### Fixed

- The example matches the site again: who the five people are, the fourth plan's permit hours, and how many people whose first choice lost can live with the result.
- The feature list matches [Feature status](docs/FEATURE_STATUS.md).
- The address to copy the code from uses the repository's new name.

## 2026-12-30: council meetings on the map

### Added

- The Map page shows when people can have their say in Philadelphia, York County (Biddeford) and Essex County (Marblehead). Each has a source link and the date it was last checked. Past dates drop off by themselves.

## 2026-12-30: HUD rents on the map

### Added

- The Map page shows HUD's 2027 Fair Market Rents for all 119 counties, with a source link and the date they were last checked. In Maine and Massachusetts, HUD splits some counties, so people there choose their town.
- `scripts/hud-rents.mjs` refreshes the figures once a year. The site itself needs no HUD key.

### Fixed

- The keyboard keeps its place on the Map page when the county box changes height (`A11Y-01`).

## 2026-12-29: Cyberpunk theme

### Changed

- The whole site uses the "Cyberpunk" theme from [21st.dev](https://21st.dev/community/themes): new colors, the Outfit font, corners and card shadow, in light and dark. Nothing moved, and no words or rules of a decision changed.
- Book covers, map colors and pins are drawn in the theme's colors.
- Four of the theme's text colors were adjusted so everyone can read them (`A11Y-01`).
- `DES-01` and `DES-02` describe the new look.

## 2026-12-29: invite-only groups

### Changed

- A question someone writes themselves is invite only. Its organizer and the people they invite take part. Built-in questions stay open to anyone signed in.
- Signed-in people can open an invite link and join with their account.
- On an open question, people see other people's answers only in the rounds they finished ranking.
- Adding an option needs someone taking part and an open question. The server now holds the six-option limit too.
- Only an organizer of a ranking board changes its question and options. Until a board has one, its options stay as they are.

## 2026-12-29: aliases in place of names

### Changed

- **People see each other under an alias.** Rankings, reasons, Live-With answers, Results and copied responses say "Person 3" (`DR-06`). Your own entry says "You" and shows the alias others see.
- Only organizers see names, in one alphabetical list away from the answers.
- The note on who sees your answers says all this, and warns that a role or wording can still give someone away in a small group.

### Fixed

- The "Where everyone stands" table can be scrolled by keyboard on a phone (`A11Y-01`).

## 2026-12-29: audit, fixes and tests

### Fixed

- The Rank page works out results from everyone, not only the first ten people.
- A ranking made before an option was removed no longer says "Done", and counts again once the person re-ranks.
- "Try again" never replaces a newer answer, and sends every change that failed.
- Signing out clears the last person's picks, name and Arti chat from the page.
- Option cards keep their order for each person after a reload (`DR-10`).
- Results says when saved answers couldn't be loaded, and is kept out of search engines (`PAGE-01`).
- The bars in the fictional example are visible again.

### Changed

- **Take the empty chair.** The [3-minute challenge](https://ikalis.site/example) used to be a slideshow. Now you rank three plans, break a real tie, say whether you can live with the result, and put a changed plan to the group. Nothing is saved.
- Real questions no longer show made-up people. The button opens the challenge instead (`CON-04`).
- Arti's drafts are labeled "Draft by Arti" (`ARTI-03`).
- The home page's opening words arrive with the first HTML, before any script runs.
- County data loads only when needed. The atlas script is 41% smaller on the home page.

### Added

- **[Garage prices](https://ikalis.site/garage).** Three or more people share a device, rank real plans for Biddeford's garage, say which plans and prices they could live with, and make one page for the City Council. The map links to it. Nothing is saved or sent.
- Engine tests, browser tests and a workflow that runs them on every pull request. See [Testing](TESTING.md).
- [Project context](docs/PROJECT_CONTEXT.md), [Feature status](docs/FEATURE_STATUS.md), [Known issues](docs/KNOWN_ISSUES.md), [Decision log](docs/DECISION_LOG.md), [Research](docs/RESEARCH.md), [Prompt library](docs/PROMPT_LIBRARY.md) and `CLAUDE.md`.

## 2026-12-29: documentation set

### Added

- **Numbered rules.** The project knowledge is now in [Rules](docs/RULES.md). Each rule has a number to cite, and each decision rule says what would break it.
- **[Method](docs/METHOD.md).** Worked rankings show four things an average can hide, including how adding an option can change who leads.
- **[Conformance](docs/CONFORMANCE.md).** Compares all 34 required rules with the code, and lists eight open questions with a suggested answer for each.
- **[Pilot guide](docs/PILOT.md).** A 30-minute session, a four-week pilot, fair counting and a record to copy.
- **[Architecture](docs/ARCHITECTURE.md).** Diagrams, limits, who receives what, and which files change together.
- [Contributing](CONTRIBUTING.md), [Security](SECURITY.md) and a pull request form.
- `scripts/check-docs.mjs`, which checks links, rule numbers and worked examples.

### Changed

- The README explains the product. Before, it held the first Lovable prompt.
- `AGENTS.md` points AI tools to the rules.

### Corrected in the rules

- Removed the second copy of the text.
- Added `/join` to the page list. The app has it and the list didn't.
- Pointed out two cases that "acceptance when the first choice lost" doesn't cover. The [suggested handling](docs/PILOT.md#two-gaps-in-meas-03) isn't decided.

The meaning of the rules didn't change, and neither did any app code.
