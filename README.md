<div align="center">

# COMMUNITY ATLAS

### What happens after everyone has voted?

**Rank alone. See what the group wants. Then ask: can you live with this?**

[Open the Atlas](https://ikalis.site) · [Try the 3-minute example](https://ikalis.site/example) · [How it works](docs/METHOD.md) · [Contribute](CONTRIBUTING.md)

![Status: prototype](https://img.shields.io/badge/Status-Prototype-FFE600?style=flat-square&labelColor=0C0C1D)
![Tested with real groups: not yet](https://img.shields.io/badge/Tested_with_real_groups-Not_yet-00FFCC?style=flat-square&labelColor=0C0C1D)
![License: pending](https://img.shields.io/badge/License-Pending-777777?style=flat-square&labelColor=0C0C1D)

</div>

[![The Atlas home page: the headline "Rank independently. Deliberate collectively. Decide together." above an open book about a waterfront, with a book cover for each place around it](docs/images/home.jpg)](https://ikalis.site)

A vote tells you who won. It doesn't tell you who can't accept the result, or what would change their mind.

**Community Atlas helps a small group find out while the plan can still change.** Everyone ranks the options alone. The group sees its combined order. Then each person answers a second question: **can you live with this?** A "No" shows the group what to fix.

> [!NOTE]
> This is a working prototype and an independent experiment. No real group has finished a decision with it, so there is no evidence yet that it works.

**On this page:** [One example](#01--one-example) · [How it works](#02--how-it-works) · [Try it](#03--try-it) · [What's built](#04--whats-built) · [The research](#05--the-research) · [Run the code](#06--run-the-code) · [Who decides](#07--who-decides)

## 01 / One Example

Five made-up people have to fix a town's downtown parking. Paid meters come first. But look at who can live with them.

<p>
<picture>
  <source media="(max-width: 600px)" srcset="docs/images/one-example-phone.svg">
  <img src="docs/images/one-example.svg" width="100%" alt="Paid meters until 10 pm lead with an average place of 1.8. Free overnight parking has 2.0 and a new garage has 2.2. The business owner and the city official put meters first, and both can live with them. Of the three people whose first choice lost, one resident says yes with a concern, one resident says no, and the future tenant hasn't answered.">
</picture>
</p>

One resident says "No", and says why: *"Only if residents can park free overnight."*

That points to a **fourth option** nobody had proposed: keep the meters, and give residents a free overnight permit. It's a new plan, so everyone is asked again.

**[Take the fifth seat and try it →](https://ikalis.site/example)**

## 02 / How It Works

<p>
<picture>
  <source media="(max-width: 600px)" srcset="docs/images/decision-loop-phone.svg">
  <img src="docs/images/decision-loop.svg" width="100%" alt="Choose the options, rank alone, then see the group's order. Next, each person answers: can you live with it? Yes leads to confirming this exact plan. A concern or a no leads to improving the plan. A new plan goes back to ranking, and everyone is asked again. If someone hasn't answered, the question stays open, because silence is never counted as a yes.">
</picture>
</p>

Five rules hold it together:

- **Rank first, look later.** The group's order stays hidden until the organizer shows it.
- **Liking a plan and accepting it are different.** The Atlas asks about each one.
- **Silence is never a yes.** A missing answer is shown as missing.
- **A new plan needs new answers.** An old "Yes" doesn't carry over.
- **People decide, not AI.** AI can explain and draft. It never ranks, votes or picks a side.

**How the group's order is worked out:** add up the places an option was given, then divide by the number of people. The lowest average leads. In the example, paid meters got 1, 1, 2, 2 and 3. That is 9 ÷ 5, or 1.8. If two averages match, the option with more first choices goes ahead. An order needs at least three people.

More detail: [the method, with its weak spots](docs/METHOD.md) · [the full rules](docs/RULES.md) · [what the rankings can show](docs/INSIGHTS.md)

## 03 / Try It

None of these needs an account.

| Start here | What you'll do |
| --- | --- |
| **[The 3-minute example](https://ikalis.site/example)** | Rank three parking plans with four made-up people, then see who can live with the result |
| **[A decision room](https://ikalis.site/decision-room)** | Rank picture cards about a real Maine question. To save your ranking, join or sign in. |
| **[The Option Nobody Chose](https://ikalis.site/experiment/common-ground)** | Play one made-up decision from start to finish, and build a plan of your own |
| **[The map](https://ikalis.site/map)** | Find local figures and questions for your county, in five places |
| **[Garage prices in Biddeford](https://ikalis.site/garage)** | Work on a real decision with three or more people around one phone or computer |
| **[Decision Studio](https://ikalis.site/studio)** | See the organizer's side: start from a ready-made question, add test answers and read the report |

The home page is a shelf of books, one for each place. Inside the five regional books are 19 [chapters](docs/CHAPTERS.md). Each one takes a real local question and sets it in a made-up town. The **Living Atlas**, a made-up story about an old pier, is linked below the home page's video.

<p align="center">
<a href="https://ikalis.site/decision-room"><img src="docs/images/quick-rank.jpg" width="560" alt="Ranking on your own, step 1: three picture cards about sharing a waterfront. Each says what the option does, who it helps and what it costs. Two have a place, and the third is still waiting for one."></a><br>
<em>Ranking in a decision room. Drag the cards, tap them, or use the keyboard.</em>
</p>

## 04 / What's Built

| Works today | Still to do |
| --- | --- |
| Ranking alone, then a shared result | A first test with a real group |
| "Can you live with it?" for one exact plan | New people trying it without help |
| Invite links that need no email | A check of Arti's real answers |
| Other people shown without their names | A notice when a result is ready |
| The organizer's written reply to each objection | A date for deleting saved answers |

"Works today" means automated tests cover it. It doesn't mean a real group has used it. **Arti**, the AI guide, is built, but nobody has checked its live answers yet.

See [every feature](docs/FEATURE_STATUS.md) and [known issues](docs/KNOWN_ISSUES.md).

## 05 / The Research

> **Can a group make a plan that more of its members can accept than the plan that first came out ahead?**

We think so, if people hear the objections before they commit. That is a guess, and no real group has tested it.

One number matters most: **of everyone invited, how many can live with the plan?** In the parking example it's 3 of 5, or 60%. The "No" and the missing answer are always shown apart.

**Why ask?** In the OECD's latest trust survey, only **31%** of people said that people like them have a say in government decisions ([source](docs/evidence/sources.md#research)). That is about governments, not small groups. It shows why the question matters, not that the Atlas answers it.

| If you want to… | Read |
| --- | --- |
| Run a session with your group | [Pilot guide](docs/PILOT.md), or the [90-minute workshop](docs/PROGRAM.md#the-workshop) |
| See the eight experiments we'd like to run | [Laboratory](docs/LAB.md) and the [nine-week program](docs/PROGRAM.md) |
| Know what would prove us wrong | [Hypotheses](docs/research/hypotheses.md) |
| Check how we'd test and count | [Methodology](docs/research/methodology.md) and [metrics](docs/research/metrics.md) |
| See what others have found, and what we can't claim | [Other research](docs/research/literature-review.md) and [limits](docs/evidence/limitations.md) |

**Before any test,** tell people [who sees their answers, that they can stop, and when the answers will be deleted](docs/research/methodology.md#consent).

## 06 / Run the Code

You need [Git](https://git-scm.com/) and [Bun](https://bun.sh).

```sh
git clone https://github.com/ikalisi/Vessoul.git
cd Vessoul
bun install
bun run dev
```

Open the address it prints, then go to `/example`.

- **"Saved answers could not be loaded"** is expected. The database key isn't in this repository. The example, the experiment, the garage page and the Studio work without it.
- **"Address family not supported"** means your computer has no IPv6. Run `bunx vite dev --host 127.0.0.1` instead.

Before you change anything, check that these pass:

```sh
bun run test
node scripts/check-docs.mjs
```

It's a React and TypeScript app on TanStack Start, with a Postgres database managed in Lovable.

| To… | Read |
| --- | --- |
| Find your way around the code | [Architecture](docs/ARCHITECTURE.md) and [testing](TESTING.md) |
| Suggest or make a change | [Contributing](CONTRIBUTING.md) and [design](DESIGN.md) |
| Report a security problem | [Security](SECURITY.md). Please don't open a public issue. |

## 07 / Who Decides

**IKALIS** decides the Community Atlas: its direction, research, design and code. **Joe Shumaker** decides the original ranking method and the wider VESSOUL ideas at [vessoul.ai](https://vessoul.ai).

The Atlas is an independent interpretation, not the official VESSOUL product. Its ranking rule is a stand-in, and changing it needs Joe's approval.

**License:** none has been chosen yet. You can view and fork this repository on GitHub, but you can't reuse the code elsewhere until there is one. Please talk to IK before you write code for it.
