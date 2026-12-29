---
version: alpha
name: VESSOUL Community Atlas
description: Visual and interaction rules for the VESSOUL Community Atlas prototype.
colors:
  primary: "#211a12"
  light:
    surface: "#ffffff"
    surface-panel: "#faf4e6"
    text: "#211a12"
    text-muted: "#62584b"
    divider: "#ddd3c2"
    control-border: "#857760"
    wall: "#f4bb3f"
    wall-lit: "#fbd87c"
    wall-deep: "#ecab2c"
    plank: "#6b4226"
    plank-edge: "#8d5c38"
    focus: "#8b2144"
    map-water: "#cfe5ec"
    map-land: "#f4efe4"
  dark:
    surface: "#1b1712"
    surface-panel: "#282119"
    text: "#f5eddf"
    text-muted: "#c3b7a3"
    divider: "#443b2e"
    control-border: "#9a8a70"
    wall: "#6a490d"
    wall-lit: "#7d5a17"
    wall-deep: "#5c3f09"
    plank: "#2c1a0e"
    plank-edge: "#4a2f1b"
    focus: "#f0a3b8"
    map-water: "#15262d"
    map-land: "#2b2b28"
  on-color: "#ffffff"
  book:
    maine: "#1d4a7c"
    pennsylvania: "#a63e25"
    massachusetts: "#8b2144"
    washington-dc: "#2b3946"
    new-jersey: "#17707a"
    community: "#6b4226"
    community-cover: "#f1e6cf"
  book-dark:
    maine: "#7fb0e6"
    pennsylvania: "#e98a6e"
    massachusetts: "#f0a3b8"
    washington-dc: "#a9bccd"
    new-jersey: "#6cc4ce"
    community: "#cfa07c"
typography:
  display:
    fontFamily: Zilla Slab
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: Zilla Slab
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: Zilla Slab
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.55
  small:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: 6px
  md: 8px
  lg: 10px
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
    backgroundColor: "{colors.light.wall}"
    textColor: "{colors.light.text}"
  top-bar-dark:
    backgroundColor: "{colors.dark.wall}"
    textColor: "{colors.dark.text}"
  shelf-label:
    backgroundColor: "{colors.light.plank}"
    textColor: "{colors.on-color}"
  shelf-label-dark:
    backgroundColor: "{colors.dark.plank}"
    textColor: "{colors.on-color}"
  button-primary:
    backgroundColor: "{colors.light.text}"
    textColor: "{colors.light.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: "{spacing.target}"
  button-primary-dark:
    backgroundColor: "{colors.dark.text}"
    textColor: "{colors.dark.surface}"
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
    textColor: "{colors.on-color}"
  question-band-pennsylvania:
    backgroundColor: "{colors.book.pennsylvania}"
    textColor: "{colors.on-color}"
  question-band-massachusetts:
    backgroundColor: "{colors.book.massachusetts}"
    textColor: "{colors.on-color}"
  question-band-washington-dc:
    backgroundColor: "{colors.book.washington-dc}"
    textColor: "{colors.on-color}"
  question-band-new-jersey:
    backgroundColor: "{colors.book.new-jersey}"
    textColor: "{colors.on-color}"
  question-band-community:
    backgroundColor: "{colors.book.community}"
    textColor: "{colors.on-color}"
---

# VESSOUL Community Atlas design rules

Version 0.1, December 29, 2026. Draft by Claude for IK to review.

**Where the values come from.** Colors, fonts, corner sizes and widths were copied from the public prototype page of December 27, 2026. The newer Lovable app, Communityrank, has not been checked against this file. Two things here are proposed and are not in that page: `control-border` and the `book-dark` group. The spacing names are proposed too, although the values are based on the page.

**Scope.** This file covers the Community Atlas. It does not redefine Joe's vessoul.ai, its terms or its ranking method.

## Overview

The Atlas feels like a warm reference book on a wooden shelf. It should make a hard local question inviting without making it look settled.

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
- **Focus** is only for keyboard focus. On the dark top bar, use `dark.text` for the focus outline, because `dark.focus` reaches only 4.1:1 there. That passes the 3:1 minimum but is the weakest pairing.
- **Divider** is decorative. It has a contrast of about 1.5:1, so never use it as the only edge of a field or button. Use **control-border** for those.
- **Book colors in the dark theme** need the `book-dark` group for borders, bars and selected marks. The original colors reach only 1.5:1 to 3.1:1 on the dark background. White text on a solid original book color is fine in both themes.
- There is deliberately no green for "yes" or red for "no". See Do's and Don'ts.

## Typography

Zilla Slab is for headings, option names and large numbers. Public Sans is for everything people read or type. `display` shrinks to 32px on phones, and `headline` to 24px. Keep body text under 68 characters a line, and never go below 14px.

## Layout

Design for a 360px phone first, then 768px, then 1240px.

- **Phone:** one column. The next action comes before the detail.
- **Tablet:** two columns only when both still read easily.
- **Desktop:** up to `content-max`, with outer margins of at least `spacing.md`.
- Wide tables scroll inside their own box, and the first column stays in view.
- Every control is at least `spacing.target` tall.

## Elevation & Depth

Depth belongs to the books. Everything else is flat, separated by panels and dividers. Never raise one option above another.

## Shapes

Use `sm` for buttons and fields, `md` for notes, `lg` for panels and options, and `full` for choice chips.

## Motion & Micro-interaction

Books have a spine and page edges, stand at slightly different heights, thicknesses and angles, and lift a little on hover. The chosen book slides forward and turns to face the reader (`book-forward`). Below the shelf it lies open as two pages; changing books closes one (`book-close`) and opens the next (`book-open`). The shelf scrolls sideways by touch, trackpad or mouse drag, and the arrow buttons do the same without dragging. Turn all motion off when a person asks for reduced motion. Never animate one option, or a count of objections as answers arrive, because that could influence people or reveal who answered.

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
| Top bar | Exists | The site name and the five pages are real links with their own addresses. The current page has an underline (a bar on the left on phones) and `aria-current="page"`. Below 700px it is one row, the site name and a Menu button; the Menu holds the five pages, Ask Arti and Sign in, and closes with Escape. |
| Status message | Exists | One standing message under the top bar, in `text` on `surface` reversed: loading, offline, could not load, not saved. Each says whether the answers are safe and what to do next, with "Try again" where that helps. It stays until the problem is gone. |
| Home hero | Exists | Words on the left, an open book on the right (stacked on narrow screens). Headline "A vote tells you who won. Find out who can't live with it." with "Try the 3-minute challenge" (main) and "Browse the books". The challenge is the fictional example and says so under the buttons. The open book shows the Maine waterfront question and its three options, each with who it helps and what it costs, in equal weight and unnumbered. No line above the headline. |
| Home video | Exists | Home page only, after the bookshelf. Label "The VESSOUL experiment", heading "What if the winning idea leaves someone behind?", a 16:9 video with its cover picture and the browser's own controls, never autoplaying or looping, a note that it is fictional with music and no narration, three steps, the full story as expandable text, and "Explore the bookshelf". It sits outside the redrawn page, so choosing a book never restarts it; leaving the home page pauses it. A text button under the hero buttons, "Watch how it works · 46 sec", scrolls to it without playing. |
| Bookshelf, map | Exists | The wall is lit from `wall-lit` at the shelf to `wall-deep` at the edges. All six books are always in view with no sideways scrolling: one shelf from 700px up, two shelves of three on phones. Every book is a button; arrows and the arrow keys step through books. The place sits on its own line above its question. Covers have small loops (wheel, train, water, windows) that rest off screen and with reduced motion. Every map action also works from the lists beside the map. |
| Open book | Exists | Books start closed. Left page: chapter, cover, title, perspectives as one wrapped line, sourced local facts, Arti's guide. Right page: the challenges, each with "Arti's introduction" on its own line 12px under its question, then Start ranking, View on map and Return to bookshelf. Headings inside a page have 28px above them. One column below 760px. Arti describes the questions and never recommends one. |
| Option card | Exists | All options get the same size, layout and amount of detail. Shuffle the order for each person. |
| Rank grid | Exists | Arrow keys move between cells. Keep the option names in view. |
| Group order | Exists | Show ties as ties. Equal color for every bar. Sent to nobody until an organizer shows it. |
| Live-With check | Exists | Yes; Yes, with a concern; No. Answers belong to one exact version of the order. |
| Build an option | Exists | Starts a new round. Earlier rounds stay visible. (Open issue: since December 29 an earlier round shows only its count once a new round starts.) |
| Ask Arti | Exists | Explains, and never recommends an option. From 700px up it is a button in the corner. Below 700px there is no floating button: Ask Arti is in the Menu and the panel opens in the page under the top bar, so it never covers text or buttons. |
| Join with a name | Exists | An organizer's invite link opens a form: name or initials, optional role, a short note on who sees the name and the answers. No email address. The person gets a private return link, shown once. A strip under the top bar names them and holds New return link, Delete my answers (with a confirmation step) and Leave on this device. Where a visitor cannot save, the control reads "Join to save". |
| Organizer tools | Exists | Seen only by a group's organizers: show or hide the result, close the question, mark a test entry, copy responses, link an old entry. |
| Not a group result yet | Exists | Shown until three people finish. The server works out and sends no group order before then. |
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

## How the app uses these tokens

The app's stylesheet is `src/styles.css`. Each token above is one CSS variable there. Components use the variable, never the hex value.

| Token | CSS variable |
| --- | --- |
| `surface` | `--bg` |
| `surface-panel` | `--panel` |
| `text`, `primary` | `--ink` |
| `text-muted` | `--soft` |
| `divider` | `--line` |
| `control-border` | `--ctl` |
| `wall`, `plank`, `plank-edge` | `--wall`, `--plank`, `--edge` |
| `wall-lit`, `wall-deep` | `--wall-lit`, `--wall-deep`, the light on the bookshelf wall only |
| `focus` | `--accent`, and `--focus-top` inside the top bar |
| `map-water`, `map-land` | `--sea`, `--land` |
| `book.*` | `--c`, set by the place's class (`.ME`, `.PA`, `.MA`, `.DC`, `.NJ`, `.U`) |
| `book.*` in light, `book-dark.*` in dark | `--cm`, for borders, bars and selected marks |

Not checked against this file yet: the Google sign-in button keeps Google's own colors, and the book covers and map pins keep their illustration colors.

- Dec 29 2026: `.myord` (ranked order list with 44px up and down buttons) and `.artinote` (14px note beside Arti's question box) added; both use existing tokens (`--ctl`, `--panel`, `--slab`).
- Dec 29 2026: Arti waiting state: `.amsg.wait` (78px minimum, the height of a one-line answer, so the page does not jump), `.awaitp` in `--soft`, `.b[aria-disabled=true]` matching `.b[disabled]`, and `.sronly` for a screen-reader status line. Text only, no motion. Arti's bubbles are headed "Arti · AI".
