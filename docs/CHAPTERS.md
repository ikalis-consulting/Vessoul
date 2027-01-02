# Chapters in the regional books

Each book can hold chapters a visitor plays. A chapter takes a real question, sets it in a made-up place, and asks for a ranking, a fourth option and a second look. Nothing is saved or sent.

**On this page:** [The list](#the-list) · [What is real and what isn't](#what-is-real-and-what-isnt) · [How a chapter goes](#how-a-chapter-goes) · [Adding one](#adding-one)

## The list

Open a book on the [bookshelf](https://ikalis.site) to find its chapters. They come in three kinds: everyday decisions, competing interests and long-term consequences.

| Book | Chapter | The real question | Where it stood when checked |
|---|---|---|---|
| Maine | Two hours on Main Street | Downtown parking in Biddeford | Garage prices proposed, no vote found |
| | The last working waterfront | A stadium at Portland's Cassidy Point | Not decided |
| | The road through the middle | Portland's Franklin Street | Approved, not paid for |
| Pennsylvania | Everybody wants the curb | Bike lanes in Pittsburgh's Strip District | Built |
| | The same five corners | Street safety in Allentown | Plan in place, projects depend on grants |
| | The neighborhood a highway divided | Philadelphia's Chinatown Stitch | Being designed, not paid for |
| | Twelve empty lots | Philadelphia's vacant land | Open, lot by lot |
| | After the furnaces went cold | The Bethlehem Steel plant | Mostly decided |
| Massachusetts | You have $1 million | Boston's Ideas in Action budget | Voting opens January 15, 2027 |
| | Which way will you get there? | Massachusetts Avenue in Cambridge | Decided, work starts in 2027 |
| | A highway, a river and a bend | The Allston highway project | Under review |
| | The building from 1908 | 41 Berkeley Street, Boston | Approved, with conditions |
| Washington, D.C. | Eleven empty floors | Empty offices downtown | Under way |
| | 180 acres, one city | What to build first on the RFK campus | Plan approved, order of work open |
| | The park that could raise the rent | 11th Street Bridge Park | Builder being chosen |
| New Jersey | $50,000, and nobody over 23 | Newark's Gen Green | One round done, winners not found |
| | Water from both sides | Flood protection in Hoboken | Being built |
| | The last house on the street | The Blue Acres program | Running since 1995 |
| | The shore that keeps moving | The shoreline at Gandy's Beach | Built, still changing |

The files are in [`src/experiment/chapters`](../src/experiment/chapters), one for each book. Facts, links and check dates live there and nowhere else, so the page and the documents can't disagree.

## What is real and what isn't

| Label | In a chapter |
|---|---|
| Documented | The "real question" section and the "Facts and sources" drawer. Every fact has a link. |
| Simulated | The place, its people, their words and rankings, the three plans, and any amounts |
| Calculated | Counts worked out from the rankings on the page |
| Contributed | What the visitor writes, ranks and builds |

Most of the real decisions are still open, so the people never speak in the real city (`CON-04`). The plans are drafts for the exercise, not official proposals or ballot measures (`CON-06`).

## How a chapter goes

It uses the same ten steps as `/experiment/common-ground`. Chapters add:

- **The real question**, with at least three documented facts, before anyone made up has spoken.
- **An empty chair** for someone the made-up place forgot to invite. The visitor can answer from it, or as themselves.
- **Sharing out**, in some chapters. After ranking, the visitor splits money or land. People ask for more than there is.
- **A closer look**, in four chapters: a day of parking by the hour, a street corner as four people see it, and two drawings that slide between now and later.
- **Another mix**, shown only after the visitor has built a Morph.
- **"Different city. Same disagreement."** A link to a chapter in another book.

No made-up person is shown accepting the visitor's Morph, and there is no group order (`DR-01`, `DR-09`).

## Adding one

1. Open every source yourself. Write what it says in plain words, with the date you checked.
2. Add the chapter to its book's file, using the short forms in `make.ts`, and one line to `src/experiment/shelf.ts`.
3. Run `bun run test`. The tests check balance, sources, missing drawings and the link to another book.
4. Play it at 390 px and 1440 px, in light and dark.

Public data to start from, one place at a time. None of these has been checked for a chapter yet, so treat them as places to look, not as sources:
[Census](https://data.census.gov), [Data.gov](https://data.gov), [OpenDataPhilly](https://opendataphilly.org), [Analyze Boston](https://data.boston.gov), [Open Data DC](https://opendata.dc.gov), [NJ Open Data](https://data.nj.gov) and the [Maine GeoLibrary](https://www.maine.gov/geolib/).

Check each fact again before a pilot, and whenever a decision is made. If a source can't be confirmed, leave the fact out (`CON-03`).
