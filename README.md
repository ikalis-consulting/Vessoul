<div align="center">

# VESSOUL Community Atlas

### What happens after everyone has voted?

**Rank alone. See the group's order. Then find out who can't live with it, while the plan can still change.**

[Try the 3-minute challenge](https://ikalis.site/example) · [Open the Atlas](https://ikalis.site) · [How the method works](docs/METHOD.md) · [The laboratory](docs/LAB.md) · [Contribute](CONTRIBUTING.md)

![Status: working prototype](https://img.shields.io/badge/Status-Working_prototype-FFE85C?style=flat-square&labelColor=171717)
![Tested with real groups: not yet](https://img.shields.io/badge/Tested_with_real_groups-Not_yet-171717?style=flat-square)
![License: none yet](https://img.shields.io/badge/License-None_yet-777777?style=flat-square)

</div>

[![The Atlas home page: the headline "What happens when nobody gets their first choice?", a made-up example with five people and three plans, and the top of the bookshelf](docs/images/home.jpg)](https://ikalis.site)

## What it is

VESSOUL Community Atlas is a website that helps a group make a decision together. Everyone ranks the options in private, the group sees its combined order, and then each person answers a second question: **can you live with this?**

A "No" isn't a failure here. It points to what the plan still has to fix.

**Who it's for:** small groups with a real choice to make, such as a committee, a club or a neighborhood.

**The idea we're testing:** groups may find plans more people can accept if they hear the objections before they commit.

> [!NOTE]
> No real group has finished a decision with it yet, so there's no evidence that it works. No town or agency has adopted it. The options in it are drafts for discussion, not official proposals.

## Three questions, kept apart

| | The question | What it tells you |
|---|---|---|
| **Preference** | Which do you like best? | One person's order |
| **Group order** | Which does the group put first? | Where to start talking. It isn't agreement. |
| **Acceptance** | Can you live with it? | Who's in, who isn't, and what would change that |

They lead to a fourth: **what could we make that nobody proposed?**

## See it in one example

Five made-up people rank three parking plans: two residents, a business owner, a city official and a future tenant. In [the challenge](https://ikalis.site/example) you take the fifth chair, and your ranking breaks a tie. These are the numbers if you just watch.

| | Plan | Average place | First choices |
|---|---|---|---|
| **1** | Paid meters until 10 pm | 1.8 | 2 |
| **2** | Free overnight parking for residents | 2.0 | 2 |
| **3** | A new 300-space garage | 2.2 | 1 |

Paid meters lead. A vote would stop there. The Atlas asks if each person can live with it.

| Yes | Yes, with a concern | No | Hasn't answered |
|---|---|---|---|
| 2 | 1 | 1 | 1 |

That's 3 of 5, and silence never counts as a yes. Now look only at the three people whose first choice lost: **just 1 of those 3 has said they can live with it.** The ranking hid that.

The "No" came with a condition: "Only if residents can park free overnight." That suggests a fourth plan: keep the meters until 10 pm, and give residents a free permit from 6 pm to 8 am. It's a new plan, so everyone is asked again.

![Step 3 of the challenge, after a visitor ranks: free overnight parking leads, and a note says "You broke a tie"](docs/images/example.jpg)

*The same example after a visitor takes the chair. This time free overnight parking leads.*

## How a decision moves

```mermaid
flowchart LR
    A[Choose<br/>the options] --> B[Rank<br/>alone]
    B --> C[Reveal<br/>group order]
    C --> D{Live with it?}
    D -->|Yes| F[Confirm]
    D -->|Concern or no| E[Improve<br/>the plan]
    E -->|New version,<br/>ask everyone again| B

    style D fill:#FFE85C,color:#171717,stroke:#171717
```

**What we hold to**

- **Rank before you look.** Results stay hidden until the organizer shows them.
- **Silence isn't a yes.** Missing answers are always shown as missing.
- **A "Yes" belongs to one exact plan.** Change the plan and you ask again.
- **Objections are kept.** They're never smoothed over or pressured away.
- **People decide.** Arti, the AI guide, can explain and draft. It never votes, ranks or picks a side.

The full list is in [Rules](docs/RULES.md), and [Method](docs/METHOD.md) shows where an average can mislead you.

## What works today

| | |
|---|---|
| **Works** | Private ranking · results an organizer reveals · the "can you live with it?" question · invite links that need a name or initials, not an email · aliases instead of names · a map with county figures, rents and some council meetings · [the challenge](https://ikalis.site/example) · [a real question about garage prices in Biddeford, Maine](https://ikalis.site/garage), for a group sharing one screen |
| **Partly there** | Arti is built, but its real answers haven't been checked · combining two plans into one · the history of earlier rounds |
| **Not built** | A decision owner who answers each objection in writing · a count of everyone invited |

"Works" means the code does it and automated tests cover the main path. [Feature status](docs/FEATURE_STATUS.md) has every feature, and [Conformance](docs/CONFORMANCE.md) lists where the app falls short of its own rules.

## The laboratory

Each idea starts as a question, gets the smallest test we can think of, and can be dropped. **None has been run with real people yet.**

| | Experiment | The question |
|---|---|---|
| **001** | The Fourth Option | What if the best plan hasn't been invented yet? |
| **002** | The Empty Chair | What does a group lose when someone is missing? |
| **003** | The Unsettled Middle | Where does the group need to learn more? |
| **004** | One Town, Five Lives | Would you choose the same if you lived someone else's life? |
| **005** | The Invisible Majority | What if most people can accept a plan almost nobody ranks first? |
| **006** | Tomorrow's Decision | Would the group choose the same tomorrow? |
| **007** | The Future Resident | Who speaks for the people who inherit the decision? |
| **008** | The Collaboration Test | Should people rank what they want before they work together? |

[The laboratory](docs/LAB.md) has the test for each one, and what would prove it wrong. [The program](docs/PROGRAM.md) has a nine-week plan and a 90-minute workshop you can run.

## Find what you need

| If you want to… | Read |
|---|---|
| Understand the method and its limits | [Method](docs/METHOD.md) |
| Run it with a real group | [Pilot guide](docs/PILOT.md) |
| Try an experiment or suggest one | [Laboratory](docs/LAB.md), [Program](docs/PROGRAM.md), [Research](docs/RESEARCH.md) |
| Know what the app must and must not do | [Rules](docs/RULES.md) |
| See what works and what's broken | [Feature status](docs/FEATURE_STATUS.md), [Known issues](docs/KNOWN_ISSUES.md), [Conformance](docs/CONFORMANCE.md) |
| Change the code | [Architecture](docs/ARCHITECTURE.md), [Testing](TESTING.md), [Contributing](CONTRIBUTING.md) |
| Match the look | [Design rules](DESIGN.md) |
| Report a security problem | [Security](SECURITY.md). Please don't open a public issue. |

## Run it on your computer

You need [Git](https://git-scm.com/) and [Bun](https://bun.sh).

```sh
git clone https://github.com/ikalisi/Vessoul.git
cd Vessoul
bun install
bun run dev
```

Open the address it prints, then go to `/example`. That page works without a database.

Other pages open too, but they show "Saved answers could not be loaded". That's expected: reading saved answers needs a server key that isn't in this repository. Never commit a key or anyone's answers.

<details>
<summary><strong>Checks to run before you share a change</strong></summary>

```sh
bun run test                  # unit tests
bun run test:e2e              # browser tests, see TESTING.md
bun run typecheck             # types
node scripts/check-docs.mjs   # links, rule numbers and worked examples (needs Node.js)
```

`bun run lint` reports old formatting errors. Check that you add none, and don't reformat files you aren't changing.

</details>

## Who decides what

| | Decides |
|---|---|
| **IKALIS** | The Community Atlas: its direction, research, design and code |
| **Joe Shumaker** | The original ranking method and the wider VESSOUL ideas at [vessoul.ai](https://vessoul.ai) |

The Atlas is IKALIS's own interpretation, not the official VESSOUL product. Its ranking rule is a stand-in, and changing it needs Joe's approval.

The code is built in [Lovable](https://lovable.dev), and changes to `main` sync back to it. Read [AGENTS.md](AGENTS.md) before you push.

## Contribute

Start with a question, something you saw happen, or one clear fix. People who study decisions, design for accessibility, work in local government or tell stories are as welcome as people who code. Read [Contributing](CONTRIBUTING.md) first.

## License

No license has been chosen. You can view and fork the repository on GitHub, but you don't have permission to reuse the code elsewhere until the owners add one.

<div align="center">

**What if the most valuable part of a decision is the disagreement it reveals?**

VESSOUL Community Atlas by **IKALIS**

*Question everything. Care about something.*

</div>
