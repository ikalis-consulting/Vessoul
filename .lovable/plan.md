# Get Arti answering, and show that it is working

## What I checked just now

- Both saved keys, ARTI_AI and ANTHROPIC_API_KEY, are now accepted by Claude. Each one listed models and answered a one-word test message with the same model Arti uses. Earlier today both were refused, so the re-entered values fixed it.
- Neither key was shown, printed or copied anywhere. The check reported only "accepted" or "refused".
- The other secrets Arti needs are saved: the conversation seal, the visitor hash key and both bot-protection keys.
- The preview reports 5 of 5 guest questions left, and bot protection is on. A guest request without the bot check is refused, as intended.
- Today a waiting answer shows only the plain word "Thinking…" inside the conversation. Screen readers are not told, the Send button stays active, and nothing changes if the wait is long.

Not yet confirmed: a full real answer through the page. That is the first step below.

## Steps

1. Confirm real answers end to end
   - Ask Arti as a signed-out visitor on Results and in the Decision room, at 390 and 1440 px, through the real bot check.
   - Ask as a signed-in person and as an invited participant.
   - Confirm the questions-left count drops by one only after an answer arrives.
   - Repeat the two hidden-result questions with real Claude answers switched on.
   - If any of these fail, fix the cause and report it. No key value is ever read out.

2. Show a clear waiting state in both Arti boxes (Ask Arti panel and the Decision room)
   - As soon as a question is sent, Arti's reply bubble shows "Arti is thinking…" with the label "AI".
   - The same sentence is announced once to screen readers.
   - Send is disabled while Arti works, so a question is not sent twice. The typed question stays in the box.
   - After about 8 seconds with no text yet, the line changes to "Still working. Your question is safe."
   - The bubble keeps a fixed minimum height, so the page does not jump when the answer starts.
   - No spinner, countdown or animation. Works the same with reduced motion and in both themes.
   - If Arti fails or a limit is reached, the existing messages appear and ranking keeps working.

3. Check and report
   - Run the existing tests and add one for the waiting state.
   - Check both boxes at 390 and 1440 px, light and dark, by keyboard.
   - Report each check as passed, failed or untested. Nothing is published.

## Technical details

- Waiting state: `log()` and `ask()` in `src/atlas/assist.js`, `artiLog()` and `ask()` in `src/atlas/engine.js`; one small rule in `src/styles.css` using existing tokens; a line in the DESIGN.md change log.
- The announcement reuses the existing polite live regions (`#apans`, `#ans`); `aria-busy` on the log stays.
- No change to `/api/arti`, the limits, the facts, the seal, the database or the keys. `/api/arti` keeps reading ARTI_AI on the server only; county drafts keep using ANTHROPIC_API_KEY.
- Real-answer checks use a few of today's questions from the test visitor's own allowance; no rankings or plans are saved.

## Optional ideas

- Use one key for all of Arti and remove the second, so there is only one to keep current.
