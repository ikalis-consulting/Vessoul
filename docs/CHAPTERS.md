# Chapters in the regional books

Each book can hold chapters a visitor plays. A chapter takes a real question, sets it in a made-up place, and asks for a ranking, a fourth option and a second look. Nothing is saved or sent.

**On this page:** [The list](#the-list) · [What is real and what isn't](#what-is-real-and-what-isnt) · [How a chapter goes](#how-a-chapter-goes) · [Adding one](#adding-one)

## The list

Open a book on the [bookshelf](https://ikalis.site) to find its chapters. They come in three kinds: everyday decisions, competing interests and long-term consequences.

| Book | Chapter | The real question | Where it stood when checked |
|---|---|---|---|
| Maine | [The last working waterfront](../src/experiment/chapters/me.ts) | A stadium at Portland's Cassidy Point | Not decided |
| Massachusetts | [You have $1 million](../src/experiment/chapters/ma.ts) | Boston's Ideas in Action budget | Voting opens January 15, 2027 |
| Washington, D.C. | [180 acres, one city](../src/experiment/chapters/dc.ts) | What to build first on the RFK campus | Plan approved, order of work open |

The facts, links and check dates live in those files and nowhere else, so the page and the documents can't disagree.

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
- **Another mix**, shown only after the visitor has built a Morph.
- **"Different city. Same disagreement."** A link to a chapter in another book.

No made-up person is shown accepting the visitor's Morph, and there is no group order (`DR-01`, `DR-09`).

## Adding one

1. Open every source yourself. Write what it says in plain words, with the date you checked.
2. Add the chapter to its book's file in `src/experiment/chapters`, and one line to `src/experiment/shelf.ts`.
3. Run `bun run test`. The tests check balance, sources, missing drawings and the link to another book.
4. Play it at 390 px and 1440 px, in light and dark.

Check each fact again before a pilot, and whenever a decision is made. If a source can't be confirmed, leave the fact out (`CON-03`).
