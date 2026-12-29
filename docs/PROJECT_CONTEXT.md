# Project context

The short version, for anyone new: a person or an AI session.

## What this is

An experimental platform for making decisions together. People rank options, see the group's order, and then answer a second question: **can you live with it?** The gap between the two answers is where the work starts.

It is a working prototype. No real group has finished a decision with it, so there is no evidence yet that it works. Say so whenever you describe it.

## Two projects, kept apart

| | vessoul.ai | This repository |
|---|---|---|
| **What** | Joe's original platform and method | IKALIS's independent reinterpretation, the Community Atlas |
| **Asks** | Where does the group stand? | Where does the group stand, and who can't live with it? |
| **Who decides** | Joe | IK |

- The group ranking here is a stand-in for Joe's method. Changing it needs his approval (`DR-09`).
- The Live-With question, books, map, decision rooms and Arti's role here are our interpretation. Never present them as Joe's.
- Joe's own terms, such as Morph and VVorld, have his meanings first. This app uses "Morph" more narrowly. See [question 6](CONFORMANCE.md#questions-to-settle).

## How the pieces fit

A visitor opens a book on the shelf, or a county on the map. Each holds local decisions. The **Rank** page asks which decision comes first. The **Decision room** works on one of them. **Results** shows what was saved. **Arti** explains and drafts, but never votes.

## How work happens

- Lovable and GitHub share this code. Changes to `main` appear in Lovable, and Lovable commits to `main`.
- Lovable owns the database, secrets and publishing. [AGENTS.md](../AGENTS.md) lists what not to touch by hand.
- Work on a branch, open a pull request, and let the owner merge and publish.

## What matters most

1. Rankings and answers are right, private and never lost.
2. A newcomer understands the purpose in 30 seconds and makes a choice within three minutes.
3. A "No" leads somewhere.
4. New features come after a real group has used the old ones.
