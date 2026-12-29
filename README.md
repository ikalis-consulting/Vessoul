# VESSOUL Community Atlas

**A vote tells you who won. This helps a group find out who can't live with it, while the plan can still change.**

[Open the prototype](https://ikalis.site) · [Try the example](https://ikalis.site/example) · [Read the rules](docs/RULES.md) · [How the method works](docs/METHOD.md) · [Contribute](CONTRIBUTING.md)

[![The Atlas home page: a headline, an open book showing a question about Maine's waterfront with three options, and a shelf of books below](docs/images/home.jpg)](https://ikalis.site)

> [!NOTE]
> This is a working prototype. It hasn't been proven in a real decision, and no town or agency has adopted it. The options in it are drafts for discussion, not official proposals.

## The idea in one example

Five made-up people rank three parking plans. In [the example](https://ikalis.site/example) you can take the fifth chair yourself, and your ranking breaks a tie. These are the numbers if you just watch.

![The example after the visitor ranks: the group's order, and a note that their ranking broke a tie](docs/images/example.jpg)

| | Plan | Average place | First choices |
|---|---|---|---|
| **1** | Paid meters until 10 pm | 1.8 | 2 |
| **2** | Free overnight parking for residents | 2.0 | 2 |
| **3** | A new 300-space garage | 2.2 | 1 |

Paid meters lead, and a ranking alone would stop there. The Atlas asks each person one more question: **can you live with this?**

- 3 of 5 say yes, and one of those has a concern.
- 1 says no: "Only if residents can park free overnight."
- 1 hasn't answered, and is never counted as a yes.

Now look only at the three people whose first choice lost. **Just 1 of those 3 can live with the result.** The ranking hid that. The second question found it, and it also found the change to work on.

## How a decision moves

```mermaid
flowchart LR
    A[Choose] --> B[Rank<br/>alone]
    B --> C[Reveal<br/>group order]
    C --> D{Live with it?}
    D -->|Yes| F[Confirm]
    D -->|Concern or no| E[Improve<br/>the plan]
    E -->|New version,<br/>ask everyone again| B
```

Ranking measures what people prefer. The second question measures what they accept. The Atlas never uses one to guess the other.

## What works today

| Works in the code | Not built yet |
|---|---|
| Private ranking, hidden until an organizer shows the result | A named decision owner who answers each objection in writing |
| A Live-With question tied to one exact group order | A count of everyone invited, which the pilot measures need |
| Joining by invite link with a name or initials and no email | The documentation page at `/guide` |
| Arti, an AI guide that explains and drafts but never votes | |

[Conformance](docs/CONFORMANCE.md) compares every required rule with the code, including where they differ.

## Find what you need

| If you want to… | Read |
|---|---|
| Understand the method and its limits | [Method](docs/METHOD.md) |
| Know what the product must and must not do | [Rules](docs/RULES.md) |
| Run it with a real group | [Pilot guide](docs/PILOT.md) |
| Change the code | [Architecture](docs/ARCHITECTURE.md), then [Contributing](CONTRIBUTING.md) |
| See what's missing or undecided | [Conformance](docs/CONFORMANCE.md) |
| Know what works and what's broken | [Feature status](docs/FEATURE_STATUS.md), [Known issues](docs/KNOWN_ISSUES.md) |
| See ideas and experiments | [Research](docs/RESEARCH.md) |
| Match the look | [Design rules](DESIGN.md) |
| Report a security problem | [Security](SECURITY.md) |

## Run it on your computer

You need [Bun](https://bun.sh), which matches the lockfile in this repository.

```sh
git clone https://github.com/ikalis-consulting/Vessoul.git
cd Vessoul
bun install
bun run dev
```

Open the address it prints, then go to `/example`. That page works without a database.

Other pages open too, but they show "Saved answers could not be loaded". That's expected: reading saved answers needs a server key that isn't in this repository.

<details>
<summary><strong>Checks to run before you share a change</strong></summary>

```sh
bun run test                  # unit tests
bun run test:e2e              # browser tests, see TESTING.md
bun run typecheck             # types
node scripts/check-docs.mjs   # links, rule numbers and worked examples in these docs
```

`bun run lint` currently reports formatting errors in files that were there before these docs. Check that you add none, and don't reformat files you aren't changing.

</details>

## Who does what

IK leads the Community Atlas. Joe owns the ranking method and the wider VESSOUL ideas at vessoul.ai. The Atlas uses a stand-in ranking rule, and changing it needs Joe's approval.

The code is built in [Lovable](https://lovable.dev), and changes to `main` sync back to it. Read [AGENTS.md](AGENTS.md) before you push.

## License

No license has been chosen. You can view and fork the repository on GitHub, but you don't have permission to reuse the code elsewhere until the owners add one.
