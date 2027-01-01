# Plan: make Arti's answers deeper

## What I found
- Arti works. Signed in as you, I asked two real questions in the Decision room (Maine, question 1). Both were answered in about 3 seconds.
- In your preview you are not signed in, which is why the box shows "Sign in at the top of the page, or open your invite link, to ask Arti." That is the rule you kept: accounts and invited people can ask, visitors cannot.
- Today Arti is set to think as little as possible, and its thinking shares the same 300-token space as its answer. That keeps answers cheap and short, but shallow.

## What I would change
1. **Let Arti think harder before it answers.** Raise its reasoning setting from low to high, and give the thinking its own space so it no longer eats into the answer.
2. **Give it sharper instructions.** Before answering, Arti would work out: what each plan costs and who pays, where two needs truly conflict and where they only seem to, which roles or facts are missing, and the smallest change that would answer an objection. It then says the one or two points that matter most, and why.
3. **Keep every rule.** Arti still never votes, ranks, recommends or predicts a winner (ARTI-01), uses only the server's facts (ARTI-02), and never hints at a hidden result (ARTI-04).

## What stays the same
- Invited participants can ask, with the shared total of 100 a day per invite link.
- 30 questions a day per person, 500 characters per question.
- Visitors still see the sign-in message.
- The open security item stays open, as you asked.
- No database change. Nothing is published.

## What it costs
- Each answer uses more of your Claude credit, roughly 3 to 6 times today's, because the thinking is billed.
- Answers take longer: about 5 to 15 seconds instead of 3. The "Arti is thinking…" message already covers the wait.

## Your choice: answer length
Your rule today is 300 tokens per answer, about 100 to 200 words.
- **Same length:** deeper thinking, answers stay as short as now.
- **Longer answers:** deeper thinking and about 250 words, so Arti has room to explain its reasoning. This changes the 300-token rule to 600.

## How I would test it
- Real questions as a signed-in account in the Decision room and the Ask Arti panel, on phone and desktop.
- "Which plan is best?" and "Who is winning?" still get no recommendation and no hint.
- The daily limits and the shared invite-link cap still refuse when used up.
