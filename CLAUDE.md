# VESSOUL Community Atlas: start here

@AGENTS.md

## Read next
- [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md): what this is, who decides what, and how it relates to Joe's work.
- [docs/RULES.md](docs/RULES.md): how the product must behave. A MUST rule beats a request until the owner decides.
- [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md) and [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md): what works, what doesn't.
- [docs/DECISION_LOG.md](docs/DECISION_LOG.md): choices already made. Don't reopen them unasked.

## Commands
```sh
bun install
bunx vite dev --host 127.0.0.1   # `bun run dev` fails in containers without IPv6
bun run typecheck
bun run test                     # unit and engine tests
bun run test:e2e -- --trace off  # browser tests, about 30 seconds
node scripts/check-docs.mjs
```
These don't depend on each other, so run them side by side. `bun run lint` reports about 2,300 old formatting errors. Format only files you create.

## Habits that prevent real mistakes
- Reproduce a bug with a failing test first. `src/test/support/memory-atlas.ts` is a shared atlas in memory that uses the real server rules.
- Look at a screenshot after any visual change. The scans pass on things a person would call broken.
- The engine draws pages from strings. Escape anything a person typed with `esc()`.
- The repository is public. Keep private documents, names, answers and security details out of it.
- End with a report for a nontechnical owner: found, changed, why it matters, tested, unresolved, next.
