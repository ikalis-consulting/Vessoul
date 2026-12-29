---
name: VESSOUL Community Atlas
status: Written from the atlas as built on 2026-12-29. The tokens below are the authority for all interface work.
source: src/styles.css (":root" block and the atlas rules below it)
color:
  # each token is a light / dark pair, switched by the reader's system setting
  bg:     { light: "#ffffff", dark: "#1b1712", use: "page and input background" }
  ink:    { light: "#211a12", dark: "#f5eddf", use: "text, primary buttons, strong borders" }
  soft:   { light: "#62584b", dark: "#c3b7a3", use: "secondary text" }
  line:   { light: "#ddd3c2", dark: "#443b2e", use: "borders and dividers" }
  panel:  { light: "#faf4e6", dark: "#282119", use: "boxed sections (.box)" }
  wall:   { light: "#f4bb3f", dark: "#6a490d", use: "top bar, bookshelf wall, notes (.note)" }
  plank:  { light: "#6b4226", dark: "#2c1a0e", use: "shelf plank" }
  edge:   { light: "#8d5c38", dark: "#4a2f1b", use: "shelf edge" }
  sea:    { light: "#cfe5ec", dark: "#15262d", use: "map background" }
  land:   { light: "#f4efe4", dark: "#2b2b28", use: "map land without data" }
  accent: { light: "#8b2144", dark: "#f0a3b8", use: "focus outline only" }
region:
  # set as --c by a class on the section; used for bands, bars and rank chips of that region only
  ME: "#1d4a7c"   # Maine, waterfront blue
  PA: "#a63e25"   # Pennsylvania, industrial terracotta
  MA: "#8b2144"   # Massachusetts, civic burgundy
  DC: "#2b3946"   # Washington, D.C., slate
  NJ: "#17707a"   # New Jersey, coastal teal
  U:  "#6b4226"   # Your community
type:
  heading: { family: '"Zilla Slab", Rockwell, Georgia, serif', token: "--slab", weight: 700, line-height: 1.1 }
  body:    { family: '"Public Sans", system-ui, sans-serif', size: 16px, line-height: 1.55 }
  h1: "clamp(32px, 4.4vw, 48px)"
  h2: "clamp(24px, 2.6vw, 32px)"
  h3: 20px
  small: 14px
  measure: 68ch
space:
  page-inline: "max(16px, 3vw)"
  page-max: 1240px
  gap: [6px, 10px, 14px, 16px, 24px, 36px]
  box-padding: "clamp(18px, 2.6vw, 28px)"
radius: { control: 6px, card: 10px, note: 8px, pill: 99px }
border: { control: 1.5px, card: 2px }
target-min: 44px
focus: "3px solid var(--accent), offset 3px"
motion: "0.2s transforms only; removed when the reader prefers reduced motion"
breakpoints: { phone: "<= 520px", tablet: "<= 940px", desktop: "> 940px" }
---

# VESSOUL Community Atlas: design reference

A warm editorial atlas and bookshelf. Slab headings, plain body text, cream panels on a white or near-black page, a golden wall for the top bar and for notes.

## Rules

1. Use the tokens above through their CSS variables (`var(--ink)`, `var(--panel)`, and so on). No new hex values in components. A new color is added here first, as a light and dark pair.
2. Region colors mark place, never preference. They color a region's band, bars and rank chips. They are not used to tell options apart or to mark a "better" option.
3. Competing options look the same: same card, same size, same type, same border. Order is shuffled per person where order could sway a choice (options to rank, Morph cards).
4. Meaning never rests on color alone. "Said by the group" uses a solid outline and its words; "Arti's reading" uses a dashed outline and its words. Example data carries a dashed "Example, not real participants" label.
5. A group order and "can live with it" are always shown as two things. Counts are yes, yes with a concern, no and not answered. Not answered is never added to yes.
6. Every objection stays on screen, including one held by a single person.
7. Every control is at least 44px tall, reachable by keyboard, and shows the focus outline.
8. Layouts work at phone, tablet and desktop widths without sideways scrolling, except tables inside their own scrolling frame (`.gw`).

## Reusable parts

| Part | Class | Notes |
| --- | --- | --- |
| Button | `.b`, primary `.b.p` | Outline by default; primary is ink on page color. Disabled at 45% opacity. |
| Choice chip | `.chip` | Pill; `aria-pressed="true"` fills with ink. |
| Boxed section | `.box` | Panel color, card radius. One topic per box. |
| Note | `.note` | Wall color, bold. For things the reader must not miss. |
| Option card | `.op` | Rank target; number badge, title, helps and costs. |
| Bars | `.bars` | Group order, region color. |
| Person row | `.per` under `.ppl` | Name and role left, answer right. |
| Table frame | `.gw` + `.g` | Sticky first column, own horizontal scroll. |
| Tally | `.tally`, `.lsum` | Large count, then the four-way breakdown. |
| Tag | `.tag`, `.tag.rd` | Solid outline: said by the group. Dashed: Arti's reading or draft. |
| Example label | `.exb` | Dashed label on any section showing made-up people. |
| Common ground list | `.cg`, `.cgl`, `.cgc` | Tag, sentence, roles; confirm control under each reading. |
| Morph card | `.mgrid`, `.mcard`, `.mkind` | Three equal cards; title and proposal are editable. |
| Steps | `.steps` | Example walkthrough; current step filled with ink. |
| Ask Arti | `#artip`, `.apbtn`, `.appanel` | Fixed bottom-right button and panel; Escape closes and returns focus. |
| Conversation | `.alog`, `.amsg`, `.atab` | Arti and group turns; pipe tables become real tables. |

## States every new part needs

Empty, loading (with `role="status"` text), error (with `role="alert"` and what to do next), signed out (what needs sign-in and what stays readable), locked or not-yours, and the example state.

## Words

Use the atlas's own terms: group order, round, can live with it, Morph, Arti's reading, Decision room. A ranking is a preference. Only an explicit answer to the exact wording counts as acceptance.
