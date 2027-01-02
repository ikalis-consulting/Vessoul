---
version: alpha
name: VESSOUL Community Atlas
description: Visual and interaction rules for the VESSOUL Community Atlas prototype.
colors:
  primary: "#ff00c8"
  on-primary: "#0c0c1d"
  note: "#00ffcc"
  light:
    surface: "#f8f9fa"
    surface-panel: "#f0f0ff"
    text: "#0c0c1d"
    text-muted: "#0c0c1d"
    divider: "#dfe6e9"
    control-border: "#767780"
    wall: "#f0f0ff"
    wall-lit: "#ffffff"
    wall-deep: "#e4d3ff"
    plank: "#0c0c1d"
    plank-edge: "#ff00c8"
    focus: "#ce02a6"
    map-water: "#cbf5fb"
    map-land: "#ffffff"
  dark:
    surface: "#0c0c1d"
    surface-panel: "#1e1e3f"
    text: "#eceff4"
    text-muted: "#8b90ae"
    divider: "#2e2e5e"
    control-border: "#878993"
    wall: "#0c0c1d"
    wall-lit: "#1e1e3f"
    wall-deep: "#1c0b38"
    plank: "#1e1e3f"
    plank-edge: "#ff00c8"
    focus: "#ff00c8"
    map-water: "#151530"
    map-land: "#2e2e5e"
  on-dark: "#ffffff"
  book:
    maine: "#00e5ff"
    pennsylvania: "#ff3d00"
    massachusetts: "#ff00c8"
    washington-dc: "#9000ff"
    new-jersey: "#00ffcc"
    community: "#ffe600"
  book-light:
    maine: "#06788e"
    pennsylvania: "#ce3306"
    massachusetts: "#ce02a6"
    washington-dc: "#9000ff"
    new-jersey: "#068674"
    community: "#0c0c1d"
  book-dark:
    maine: "#00e5ff"
    pennsylvania: "#ff3d00"
    massachusetts: "#ff00c8"
    washington-dc: "#bc66ff"
    new-jersey: "#00ffcc"
    community: "#ffe600"
typography:
  display:
    fontFamily: Outfit
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: Outfit
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: Outfit
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Outfit
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.55
  small:
    fontFamily: Outfit
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: 6px
  md: 8px
  lg: 8px
  full: 99px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 36px
  target: 44px
  content-max: 1240px
motion:
  lift:
    duration: 200ms
    timingFunction: ease
  book-forward:
    duration: 450ms
    timingFunction: cubic-bezier(.2,.7,.2,1)
  book-open:
    duration: 600ms
    timingFunction: cubic-bezier(.2,.7,.2,1)
  book-close:
    duration: 230ms
    timingFunction: ease-in
components:
  top-bar:
    backgroundColor: "{colors.light.surface-panel}"
    textColor: "{colors.light.text}"
  top-bar-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
  shelf-label:
    backgroundColor: "{colors.light.plank}"
    textColor: "{colors.on-dark}"
  shelf-label-dark:
    backgroundColor: "{colors.dark.plank}"
    textColor: "{colors.on-dark}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: "{spacing.target}"
  button-primary-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: "{spacing.target}"
  panel:
    backgroundColor: "{colors.light.surface-panel}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  panel-dark:
    backgroundColor: "{colors.dark.surface-panel}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  helper-text:
    backgroundColor: "{colors.light.surface-panel}"
    textColor: "{colors.light.text-muted}"
    typography: "{typography.small}"
  helper-text-dark:
    backgroundColor: "{colors.dark.surface-panel}"
    textColor: "{colors.dark.text-muted}"
    typography: "{typography.small}"
  question-band-maine:
    backgroundColor: "{colors.book.maine}"
    textColor: "{colors.on-primary}"
  question-band-pennsylvania:
    backgroundColor: "{colors.book.pennsylvania}"
    textColor: "{colors.on-primary}"
  question-band-massachusetts:
    backgroundColor: "{colors.book.massachusetts}"
    textColor: "{colors.on-primary}"
  question-band-washington-dc:
    backgroundColor: "{colors.book.washington-dc}"
    textColor: "{colors.on-dark}"
  question-band-new-jersey:
    backgroundColor: "{colors.book.new-jersey}"
    textColor: "{colors.on-primary}"
  question-band-community:
    backgroundColor: "{colors.book.community}"
    textColor: "{colors.on-primary}"
---

# VESSOUL Community Atlas design rules

Version 0.2, December 29, 2026. Draft by Claude for IK to review.

**Where the values come from.** Colors, fonts, the corner size and the card shadow come from the "Cyberpunk" theme on [21st.dev](https://21st.dev/community/themes), which IK chose on December 29, 2026. Four of its text colors were changed so they can be read (see Colors). `control-border`, `focus`, `book-light`, `book-dark` and the wall and map colors are mixed from the theme's own colors. Sizes and spacing are from the earlier design.

**Scope.** This file covers the Community Atlas. It does not redefine Joe's vessoul.ai, its terms or its ranking method.

## Overview

The Atlas is a shelf of illustrated books in neon: pale lavender by day, deep navy by night, with hot pink for the main action. It should make a hard local question inviting without making it look settled.

Every screen supports one of five steps. Say which one before designing it.

| Step | What the person does | Where it happens today |
| --- | --- | --- |
| Understand the problem | Reads the question, a key fact and its source | Bookshelf, map, question band |
| Discover competing perspectives | Sees who each option helps and what it costs | Decision room |
| Rank independently | Orders the options before seeing anyone else's | Decision room, rank grid |
| Explore collective understanding | Sees the group's order and where people differ | Decision room, Results |
| Develop and evaluate revisions | Answers "Can you live with it?" and builds a new option | Decision room |

## Colors

- **Wall, plank and edge** build the bookshelf. Use them for the setting, never to show status.
- **Book colors** say which place a question belongs to. They never mean good, bad, winning or losing.
- **Primary** (pink) is for the main action, the current page and the shelf edge. Its text is `on-primary`, never white: white on the pink reaches only 3.45:1, and small text needs 4.5:1. The dark text reaches 5.6:1.
- **Note** (mint) is a background for notes, with dark text. Never use mint, cyan or yellow as text or as the only border on a light background, where they reach at most 1.5:1.
- **Text-muted** in the dark theme is a little lighter than the original `#8085a6`, which reached 4.44:1 on panels.
- **Focus** is only for keyboard focus. In the light theme it is a darker pink, because the pure pink reaches only 3.06:1 on panels.
- **Divider** is decorative. It has a contrast of about 1.2:1 to 1.5:1, so never use it as the only edge of a field or button. Use **control-border** for those.
- **Book colors as marks.** Borders, bars and selected marks use `book-light` in the light theme and `book-dark` in the dark theme, so each reaches at least 3:1. A solid `book` color carries dark text, except Washington, D.C., which carries white.
- There is deliberately no green for "yes" or red for "no". See Do's and Don'ts.

## Typography

Outfit is for everything: bold for headings, option names and large numbers, regular for what people read or type. Fira Code is for links people copy. `display` shrinks to 32px on phones, and `headline` to 24px. Keep body text under 68 characters a line, and never go below 14px.

## Layout

Design for a 360px phone first, then 768px, then 1240px.

- **Phone:** one column. The next action comes before the detail.
- **Tablet:** two columns only when both still read easily.
- **Desktop:** up to `content-max`, with outer margins of at least `spacing.md`.
- Wide tables scroll inside their own box, and the first column stays in view.
- Every control is at least `spacing.target` tall.

## Elevation & Depth

Depth belongs to the books. Everything else is flat, separated by panels and dividers. Never raise one option above another.

One exception, approved by IK on January 1, 2027: the Map page has flat cut-paper layers. The land and its county panels repeat their own shape a few pixels down and to the right, in one flat color with no blur. It is used nowhere else, and never on an option.

## Shapes

Use `sm` for buttons and fields, `md` for notes, `lg` for panels and options, and `full` for choice chips.

## Motion & Micro-interaction

Books have a spine and page edges, stand at slightly different heights, thicknesses and angles, and lift a little on hover. The chosen book slides forward and turns to face the reader (`book-forward`). Below the shelf it lies open as two pages; changing books closes one (`book-close`) and opens the next (`book-open`). The shelf scrolls sideways by touch, trackpad or mouse drag, and the arrow buttons do the same without dragging. In Quick Rank, a card slides to its new place in 220 ms, and only after that person moved it. Turn all motion off when a person asks for reduced motion. Never animate one option, or a count of objections as answers arrive, because that could influence people or reveal who answered.

Ordinary controls (links, buttons, chips, fields) change color, border and shadow in 180 ms. On hover every button and chip gains the same thin inside line in its own text color, and it sinks 1px when pressed; touch screens skip the hover line. Book covers and the hero ring are left out of this rule and keep their own motion. Reduced motion turns all of it off.

## Voice & Content Strategy

- Use short, everyday sentences. Keep Joe's terms as written, and explain each one the first time.
- Say "the group's order so far", not "the group's decision" or "consensus".
- Say "4 of 5 can live with it", not "80% agree". Always show how many haven't answered.
- Write an objection in the person's own words. Never soften or summarize it without their agreement.
- Label made-up answers "Example. These people are made up." on the same screen as the answers.
- For an error, say what happened, whether the answers are safe, and what to do next.

## Components

| Component | Status | Rules |
| --- | --- | --- |
| Top bar | Exists | The site name, "Vessoul", Bookshelf, Map and Results are real links with their own addresses. Rank and Studio are disclosure tabs: Rank contains Rank and Decision room; Studio contains Studio and Experiment. The current page has an underline (a bar on the left on phones) and `aria-current="page"`. The nested links use flat, shadcn-style cards with a title and a short muted description. Ask Arti sits beside Sign in. Below 700px it is one row: the site name, Ask Arti and a Menu button. The Menu holds the grouped pages and Sign in, and closes with Escape. |
| Status message | Exists | One standing message under the top bar, in `text` on `surface` reversed: loading, offline, could not load, not saved. Each says whether the answers are safe and what to do next, with "Try again" where that helps. It stays until the problem is gone. |
| Quick Rank | Exists | The first view on Rank and in a Decision room. Two chips choose "Quick Rank" or "Group Workspace". Five numbered steps in one row; on phones the current step name and privacy note sit below the numbered controls. One main button per step. |
| Map menu | Exists | A 44px field with an arrow. It opens a list on a flat paper shadow, with 44px rows, place headings that stay in view, and a check mark and bold words on the chosen row. Long lists have a search box and keep their height while someone types. |
| County tabs | Exists | One row of 48px tabs under the county figures. The chosen tab has a pink bar and bolder words. Arrow keys move between tabs and go around at the ends. A part the county does not have gets no tab. |
| Option card | Exists | A place circle (dashed until it has a number), a flat two-tone picture on the book's color, the title, one sentence, Helps and Costs, up and down buttons, and a dotted grip. The reusable React `RankingOptions` view keeps the existing action hooks and drag support; selected, focus, disabled, saving and error states use tokens, not option-specific persuasion. The picture is decoration. An option a person wrote gets the light bulb and no invented sentence. |
| Insight card | Exists | A book-colored top line, title, one sentence, numbers with counts before percentages, "Ask next", then how it was worked out. Two show at first, and the rest are behind a line. |
| Home hero | Exists | Centered label "Community Atlas / Experiment 01", headline "Rank independently. Deliberate collectively. Decide together.", one sentence, then "Try a 3-minute experiment" (main) and "Explore the Atlas". An illustrated waterfront book shows the existing question and three trade-offs, with three of the six original covers on each side. Selecting a cover opens its existing book; the ring rests except for a 350 ms action-only turn, disabled for reduced motion. Phones show the open book without the duplicate cover ring; the single functional bookshelf below still shows all six books in two shelves of three. Mobile hero actions are full-width and at least 48px tall. No made-up people or result counts appear here. The separate bookshelf remains below. |
| Home example | Exists | Five illustrated people and three plans for a leaking town pool, shared by sections 03 and 04 and always under "Simulated example. Made-up people." Each person has a small drawing with their name beside it. |
| Home sections | Exists | 01 is the bookshelf. 02 shows three real questions from three places, a different set each day, with "Show three others" and no carousel. 03 counts the same five rankings as a vote or in full. 04 builds a fourth plan from what people said, then asks everyone again. 05 says this is research and links to the documentation, the code and the discussions. Real questions never sit beside made-up people. |
| Community question card | Exists | Reusable `CommunityQuestionCard` for the real-question list: a reserved 16:9 editorial photograph, place and topic labels, the existing question and sourced context, an optional real status, and the existing "See the three options" action. Images use `object-fit: cover`, explicit dimensions, lazy loading and descriptive alt text. No participation statistics are invented. |
| Home video | Exists | Home page only, after section 05. Label "The VESSOUL experiment", heading "What if the winning idea leaves someone behind?", a 16:9 video with its cover picture and the browser's own controls, never autoplaying or looping, a note that it is fictional with music and no narration, and the full story as expandable text. It sits outside the redrawn page, so choosing a book never restarts it; leaving the home page pauses it. |
| Bookshelf, map | Exists | The wall is lit from `wall-lit` at the shelf to `wall-deep` at the edges. All six books are always in view with no sideways scrolling: one shelf from 700px up, two shelves of three on phones. Every book is a button; arrows and the arrow keys step through books. The place sits on its own line above its question. Covers have small loops (wheel, train, water, windows) that rest off screen and with reduced motion. Every map action also works from the lists beside the map. From 861px up the map stays in view beside the county panel. Below that, the five-place view is as tall as its picture. One finger scrolls the page past the map until the map is zoomed in. |
| Open book | Exists | Books start closed. Left page: chapter, cover, title, perspectives as one wrapped line, sourced local facts. Right page: the challenges, each with "Arti's introduction" on its own line under its question, then Start ranking, View on map and Return to bookshelf, then Arti's guide. Headings inside a page have 28px above them. One column below 760px. Arti describes the questions and never recommends one. |
| Option card | Exists | All options get the same size, layout and amount of detail. Shuffle the order for each person. |
| Rank grid | Exists | Arrow keys move between cells. Keep the option names in view. |
| Group order | Exists | Show ties as ties. Equal color for every bar. Sent to nobody until an organizer shows it. |
| Live-With check | Exists | Yes; Yes, with a concern; No. Answers belong to one exact version of the order. |
| Build an option | Exists | Starts a new round. Earlier rounds stay visible. (Open issue: since December 29 an earlier round shows only its count once a new round starts.) |
| Ask Arti | Exists | Explains, and never recommends an option. One button at a time: in the top bar, or in the corner from 1480px up, where the margin beside the page is empty. It never covers text or buttons. The open panel has its own Close, and the button is hidden until then. Below 700px the panel opens in the page under the top bar. |
| Join with a name | Exists | An organizer's invite link opens a form: name or initials, optional role, a short note on who sees the name and the answers. No email address. The person gets a private return link, shown once. A strip under the top bar names them and holds New return link, Delete my answers (with a confirmation step) and Leave on this device. Where a visitor cannot save, the control reads "Join to save". |
| Organizer tools | Exists | Seen only by a group's organizers: show or hide the result, close the question, mark a test entry, copy responses, link an old entry. |
| Not a group result yet | Exists | Shown until three people finish. The server works out and sends no group order before then. |
| Decision Review | Exists | Decision room Group Workspace only, after revealed results. The React `DecisionReviewView` leads with “Can you live with this?”, the current proposal and a jump to the existing Live-With controls; current conditions come before exact-version acceptance totals, followed by stacked chronological versions. Conditions have no names; written organizer replies and human revision drafts remain unchanged. Blank reasons remain optional. Use theme tokens, 44px controls, visible focus and no wide timeline; phone reply actions fill the width. Current acceptance, preference and unanswered counts are distinct. |
| Open conditions | Exists | Lists every "No" and every concern above the summary count, in the person's own words and without a name, with a reminder that wording can give someone away in a small group. Below it, other people are "Person 3" and the reader is "You". Visitors see only how many there are. |
| Stand-in ranking | Proposed | Labels a proxy's ranking, and never counts it as an acceptance. |

### States every interactive component needs

| State | What the person sees |
| --- | --- |
| Default, hover, focus, pressed, selected | Selected uses a mark or number as well as color. |
| Disabled | The reason, in words nearby. |
| Loading | What is loading, with the layout held in place. |
| Empty | What will appear here, and one way to start. |
| Saving, saved | A short message that screen readers announce. |
| Could not save or load | Whether answers are safe, and a "Try again" button. |
| Not allowed | Who can do this, such as "Only the person who wrote this can change it." |
| Out of date | "The order changed after you answered. Please answer again." |

## Do's and Don'ts

- **Do** let people rank before they see any result.
- **Do** show objections and unresolved conditions before the count of people who can accept the result.
- **Do** keep every objection in the record, even after the group decides.
- **Do** mark what is made up, what is a draft and what has a source.
- **Don't** call a ranking an agreement. It shows preference. Only the Live-With answers show acceptance.
- **Don't** count silence, an old answer or a stand-in as a yes.
- **Don't** use green and red for yes and no. It makes objecting feel like a mistake.
- **Don't** show a group order made from one person's answers.
- **Don't** change the ranking rule as part of a design change.

## Change log

| Date | Change | Checked by |
| --- | --- | --- |
| December 29, 2026 | First version, from the December 27 page. Added `control-border` and `book-dark`. | Claude, with the DESIGN.md linter and a contrast script |
| December 29, 2026 | IK's version adopted as the authority, replacing the draft written from the app. The Communityrank app was checked against it and changed to match: `control-border` on fields, chips and option cards; `book-dark` for bars, borders and selected marks; top-bar focus outline; nothing under 14px; every control 44px; example label, "so far" and out-of-date wording; "Try again" on load and save errors; Not a group result yet; Open conditions. | Claude, with a contrast script and checks in the running app at 360, 768 and 1280px, light and dark |
| December 29, 2026 | Home page: new hero, books with depth on a draggable shelf, the chosen book slides forward, questions shown inside an open book with Arti's guide, opening and closing motion (off with reduced motion). Added `wall-lit`, `wall-deep` and three motion tokens. | Claude, at 360, 768 and 1280px in light and dark, by keyboard and by mouse drag |
| December 29, 2026 | Polish pass. Menu items became links; phone header is one row with a Menu button; `control-border` in dark became `#9a8a70`; standing status message for loading, offline and errors; "Locked" replaced by its reason ("Saved before accounts existed", "Saved by someone else"); all six books always in view; Ask Arti moved into the Menu on phones; a sharing image of the bookshelf. The sideways-scrolling shelf was removed. | Claude, at 360, 768, 1280 and 1440px in light and dark, by keyboard |
| December 29, 2026 | Join with a name built: join form, return link screen, participant strip under the top bar, invite links in Organizer tools, "Join to save" wording. No new tokens. | Claude, in the preview at 360px and 1280px, light and dark, keyboard only for the form |
| December 29, 2026 | Home page: new hero with an open book beside the headline; the line above the headline removed; the six books start on the first desktop screen. Motion now plays only when a book is chosen or a page turns, each under 400 ms; the looping cover illustrations are still. | Claude, at 360, 390, 768, 1158 and 1280 wide, light and dark, keyboard and touch |
| December 29, 2026 | Home page: video section and the "Watch how it works" button. | Claude, at 390, 768 and 1440 wide, light and dark, by keyboard |
| December 29, 2026 | IK chose the "Cyberpunk" theme from 21st.dev. New colors, fonts, corners and card shadow; book covers, map and pins redrawn in the theme's colors. Layout, words and behavior did not change. | Claude, with a contrast script, the browser tests, and screenshots at 390 and 1440 wide, light and dark |
| December 30, 2026 | Home page rebuilt around a made-up example a visitor can change, with five numbered sections. The bookshelf did not change. The hero's open book, its video link, and the video's three steps and closing button were removed. No new tokens. | Claude, with the browser tests at 360, 390 and 1440 wide, light and dark, by keyboard, mouse and touch |
| December 30, 2026 | Home page opening made simpler: one short question, three plans and one result line. The street drawing was removed, and who each plan helps and costs moved to section 03. Two columns now start at 760px, and the top bar stays on one row from 700px. No new tokens. | Claude, at 320, 390, 412, 768, 863 (landscape), 1024, 1280 and 1440 wide, light and dark |
| December 30, 2026 | Layout pass. The Main Street example left the opening. One Ask Arti button per screen. Three options, five chairs and the place chips each keep to one row where they fit. The steps in the 3-minute challenge are seven numbers in one row on phones. Other people's Live-With answers are words, not disabled buttons. No new tokens. | Claude, at 360, 768, 1440 and 1600 wide, with the browser tests in light and dark |
| December 30, 2026 | The name in the top left corner is "Vessoul" alone, at 24px. The made-up example is now a leaking town pool, with the same layout and styles. No new tokens. | Claude, at 360, 390, 768 and 1440 wide, with the browser tests in light and dark |
| January 1, 2027 | Quick Rank: step row, option cards with 31 small pictures, and insight cards. No new tokens. | Claude, at 360, 390, 1280 and 1440 wide, light and dark, by mouse, touch and keyboard |
| January 1, 2027 | Approved orbit-inspired opening: centered copy, public waterfront preview and original covers; shared cover artwork, scoped fluid layout and restored missing logo styling. No new colors, fonts, ranking rules or access changes. | Screenshots at 320, 360, 390, 768, 1024, 1440 and 1920 in both themes; all six phone book actions; keyboard, reduced motion, Menu, challenge and video continuity; 242 tests |

| January 1, 2027 | Roadmap prompt 03: named ranking stages, visible source links, full-width phone ranking text and separate server-provided acceptance totals. Existing tokens and ranking behavior preserved. | Verification recorded in the prompt 03 review. |
| January 1, 2027 | Playbook prompt 08 polish: spoken names for the six book buttons now include their visible cover title and place; the tablet logo link keeps a 44px minimum target. Existing artwork, colors, typography and controls preserved. | 261 tests; 90 route/theme/width scans; keyboard, Arti signed-out state, fictional flow, map draft, reduced motion and tablet breakpoint checks. |
| January 1, 2027 | Home headline changed separately to "Rank independently. Deliberate collectively. Decide together." The rest of the opening is unchanged. | Server-rendered headline and metadata checked at 360, 390, 768 and 1440px in both themes. |
| January 1, 2027 | Community question cards redesigned with topic-matched editorial photography, stable 16:9 image boxes, clearer place/topic hierarchy and the existing question-opening action. Existing tokens and data fields preserved; no participation statistics added. | Component regression test; rendered image, crop, alt, overflow and axe checks at 360, 390, 768, 1024 and 1440px in both themes; keyboard open and question-set change checked at 390 and 1440px. |
| January 1, 2027 | Polish and accessibility pass: 180 ms transitions and one shared hover and press on ordinary controls; source links in the open book have a 44px target with unchanged spacing; option buttons in the Group Workspace and the fictional example are named from their own words, so who an option helps and what it costs is read aloud with its place; air between Ask Arti's sign-in note and button. No new colors, fonts or features. | 90 page scans and 80 flow states at 360, 390, 768, 1024 and 1440px in both themes; two engine tests. |
| January 1, 2027 | Map menus added: one look for the three menus on the map, with search in the long ones. No new tokens. | Claude, with the browser tests at 390 and 1440 wide, light and dark, by keyboard, mouse and touch |
| January 1, 2027 | County tabs added. Home hero made about a quarter shorter, with three covers on each side of the book. Tablet question cards and the Rank book row tightened. No new tokens. | Claude, with the browser tests at 390 and 1440 wide and the hero at 768, 1024 and 1440 |
| January 2, 2027 | Navigation grouped by task: Decision room sits under Rank, and Experiment sits under Studio. The React pages and the raw Atlas shell share the same page order; the nested links are flat shadcn-style cards with 44px targets and current-page markers. No routes, ranking logic, permissions or saved data changed. | Pending browser and regression checks |

## How the app uses these tokens

The app's stylesheet is `src/styles.css`. The theme's own variables (`--background`, `--primary` and the rest) are at the top. The atlas's shorter names below are made from them, so changing the theme changes everything. Components use a variable, never the hex value.

Decision Studio is the exception. The first block of `src/studio/studio.css` gives the same variables green, ivory and amber values on its own pages.

| Token | CSS variable |
| --- | --- |
| `surface` | `--bg` |
| `surface-panel` | `--panel` |
| `text` | `--ink` |
| `text-muted` | `--soft` |
| `divider` | `--line` |
| `control-border` | `--ctl` |
| `wall`, `plank`, `plank-edge` | `--wall`, `--plank`, `--edge` |
| `wall-lit`, `wall-deep` | `--wall-lit`, `--wall-deep`, the light on the bookshelf wall only |
| `primary`, `on-primary` | `--primary`, `--primary-foreground` |
| `note` | `--accent`, with `--accent-foreground` |
| `focus` | `--focus`, and `--focus-top` inside the top bar |
| `map-water`, `map-land` | `--sea`, `--land` |
| `book.*` | `--c`, set by the place's class (`.ME`, `.PA`, `.MA`, `.DC`, `.NJ`, `.U`), with `--ci` for text on it |
| `book-light.*`, `book-dark.*` | `--cm`, for borders, bars and selected marks |
| Heading font | `--slab` (the name is from the earlier look) |

Not checked against this file yet: the Google sign-in button keeps Google's own colors. The home page video still shows the earlier look. `src/lib/error-page.ts` copies the theme's values, because it shows when the stylesheet may not load.

- Dec 29 2026: `.myord` (ranked order list with 44px up and down buttons) and `.artinote` (14px note beside Arti's question box) added; both use existing tokens (`--ctl`, `--panel`, `--slab`).
- Dec 29 2026: Arti waiting state: `.amsg.wait` (78px minimum, the height of a one-line answer, so the page does not jump), `.awaitp` in `--soft`, `.b[aria-disabled=true]` matching `.b[disabled]`, and `.sronly` for a screen-reader status line. Text only, no motion. Arti's bubbles are headed "Arti · AI".
- Jan 1 2027: editorial layer, at the end of `src/styles.css`. Same colors, font, words and controls. Large headings are tighter (`--track`) and bigger on wide screens; each home section and each Decision room step opens under an ink rule (`--rule`) with its number as a small label above the title; the figure in a page header and in "Explore a real disagreement" is set as a pull figure; labels inside cards ("Helps", "Costs", the place) are small capitals (`--kick`); panels carry an ink rule on top; the footer sits under a rule with the logo left and the note right from 900px. No shadows or motion were added. Checked at 320, 390, 768, 1440 and 1920 wide, light and dark.
- Jan 1 2027: map page. The chosen county's name and figure sit in a card (`#card`) under the map up to 860px and at the top of the side panel above that. The full map has one 44px pin per place (`PLACE_PINS`) with its number of questions; zoomed in, each question has its own pin with a 44px target. The chosen county has an ink line inside a wider page-color line, so one of the two stands out on every map color. Move buttons sit beside the zoom buttons. Loading and error messages are inside the map. `--under` is the flat paper edge, mixed from `--foreground` and `--sea` (`--night` in dark). Checked at 360, 390, 768, 1024 and 1440 wide, light and dark.
