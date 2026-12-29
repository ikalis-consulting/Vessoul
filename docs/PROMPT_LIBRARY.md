# Prompt library

Prompts worth reusing with Claude Code or Lovable. Replace the words in capitals.

**Fix a bug**
> Read CLAUDE.md. PROBLEM. Write a test that fails because of it, fix the cause, and show me both results. Change nothing else.

**Change what people see**
> Read DESIGN.md and docs/RULES.md. Change WHAT on PAGE so that WHO can DO WHAT. Reuse existing styles. Show screenshots at 390 and 1440 px, light and dark.

**Change data, permissions, ranking or AI**
> Read docs/RULES.md and docs/ARCHITECTURE.md. I want CHANGE. Give me a short plan with the risks and wait for my yes.

**Database work, in Lovable**
> We need DATABASE CHANGE for REASON. Keep every saved answer. Update `save_contributor_atlas` to match `src/atlas/ownership.ts`. Show me the change before you apply it, and don't publish.

**Review before merging**
> Review the open pull request. Look first for lost or miscounted answers, then for private information reaching the wrong person, then accessibility. Say what you couldn't test.

**Add a local question**
> Add a question about TOPIC in PLACE to `src/atlas/catalog.js`. Three options, each saying who it helps and what it costs in the same length and tone. Every fact needs a source link. Mark anything uncertain as unknown.
