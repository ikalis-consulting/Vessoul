# Feature status

What each part of VESSOUL does in this repository today. **Checked December 29, 2026.** Row 22 was added December 30, rows 4, 23 and 24 were updated January 1, 2027, and rows 9, 13 and 14 January 2.

| Status | Meaning |
|---|---|
| **Functional** | Works, and an automated test covers the main path |
| **Partial** | Some of it works |
| **Simulated** | Looks real but uses made-up content |
| **Unverified** | The code is there. It needs a live service to confirm. |
| **Missing** | No code here |

| | Feature | Status | What is true today | Build next? |
|---|---|---|---|---|
| 1 | Community Atlas | Functional | Six pages. Saving to the real database wasn't tested here. | Keep |
| 2 | 3D bookshelf | Functional | Six books that open and turn, drawn with CSS. Arrow keys work and reduced motion is respected. | Keep |
| 3 | Community questions on the map | Functional | County figures, HUD's 2027 rents by town or area, ready-made questions and "Find my county". | Keep |
| 4 | Individual ranking | Functional | Quick Rank, shown as "Rank on my own": four steps with picture cards that can be dragged, tapped or moved by keyboard, with undo. One ranking each. | Watch three people use it |
| 5 | Collective ranking | Functional | One function, used by the page and the server. Needs three people. | Joe decides |
| 6 | Decision rooms | Functional | Rank, reveal, answer, new round. | Improve |
| 7 | Ask Arti | Unverified | Server facts, limits and seals are tested. Real answers weren't tried here. | Improve |
| 8 | VVorld | Missing | Joe's story world lives on vessoul.ai. | No. Link to it if Joe agrees. |
| 9 | Interactive storytelling | Simulated | The 3-minute challenge has the visitor rank and answer among made-up people. There is also a 45-second video. | Test with people first |
| 10 | Solution morphing | Unverified | Arti drafts three options and people edit them. Signed-in people taking part can also combine two by hand. | After a pilot |
| 11 | Shared needs | Unverified | "Find common ground" sorts what people wrote and marks guesses as Arti's reading. | After a pilot |
| 12 | Participant acceptance | Functional | Three answers. Silence is counted as silence. | Keep |
| 13 | Unresolved objections | Functional | Decision Review asks the organizer for a written reply to each one. A shown result can't close while one is waiting. | Keep |
| 14 | Decision history | Functional | Decision Review keeps each shown round: its options, order, counts, conditions and replies. Rounds from before January 1, 2027 may be missing their wording. | Keep |
| 15 | Collective memory | Missing | Nothing carries over from one decision to the next. | No. Needs finished decisions. |
| 16 | Taking part at different times | Partial | Invite and return links let people come back. Nobody is told when a result is ready. | Yes, small |
| 17 | Linked decision lists | Partial | "Now rank solutions for it" leads from the Rank page to a room. Nothing links back. | Later |
| 18 | Community analytics | Partial | Results has totals. | No. Too little data to mean anything. |
| 19 | Survey Studio | Missing | It was part of another VESSOUL site. | No. It repeats the Live-With question. |
| 20 | Onboarding | Partial | A clear headline, the challenge and a join form. No help for a first-time organizer. | Yes, small |
| 21 | Garage prices decision | Functional | `/garage`: one real decision, for a group sharing one device. Nothing is saved or sent. Not tried with a real group. | Try it with three people first |
| 22 | Home page example | Simulated | Five made-up people and three plans, in sections 03 and 04. A visitor compares a vote with the full rankings and drafts a fourth plan. Nothing is saved. | Watch new visitors use it |
| 23 | Group Workspace, shown as "See the whole group" | Functional | The grid, result and tools that were there before Quick Rank. Organizers start here. | Keep |
| 24 | Insights | Functional | Seven fixed rules, no AI, shown only to people who can already see the group's rankings. The cut-offs are our guesses. | Check the cut-offs after a pilot |
| 25 | The Option Nobody Chose | Simulated | `/experiment/common-ground`: share, rate other people's thoughts, rank, see a map of the disagreement, build a Morph, rank again and answer five acceptance choices. One visitor with four made-up people, who are never asked about the new plan. Nothing is saved. | Watch three people use it |
| 26 | Decision Studio | Simulated | `/studio`: start from a ready-made question or write a decision, add test answers, revise an alternative, run another round, and read a dashboard and a report. Three made-up examples. No invitations, accounts or shared saving, and no group order. | Show it to one organizer first |
| 27 | Chapters in the regional books | Simulated | `/experiment/:chapter`, opened from a book. Each has documented facts with links and a check date, four made-up neighbors, an empty chair the visitor can answer from, three plans, a Morph, and a link to a chapter in another book. Some let the visitor share out money or land. Nothing is saved. See [Chapters](CHAPTERS.md). | Check every fact again before a pilot |
| 28 | The Living Atlas | Simulated | `/living-atlas`: a story about an old pier. Rank, give reasons, say what you could accept, unwrap four people's stories, build a fourth plan and ask everyone again. The four made-up people answer by fixed rules. Two more challenges are shown but not playable. Nothing is saved. | Watch three people play it, beside number 25 |

For each required rule, see [Conformance](CONFORMANCE.md). For problems, see [Known issues](KNOWN_ISSUES.md).
