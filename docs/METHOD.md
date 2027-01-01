# How the method works

Why the Atlas asks two questions, how the group order is worked out, and where the method can mislead you.

**On this page:** [Two questions](#two-questions) · [The six steps](#the-six-steps) · [The group order](#the-group-order) · [Four surprises](#four-things-an-average-can-hide) · [Versions](#an-answer-belongs-to-one-version) · [Small groups](#small-groups) · [Limits](#what-the-method-cant-tell-you)

## Two questions

| | Ranking | Live-With answer |
|---|---|---|
| **Asks** | Which do you prefer? | Can you live with this result? |
| **About** | All the options, side by side | One exact version |
| **Asked** | Before anyone sees the result | After it's shown |
| **A gap means** | They haven't ranked | They haven't answered. It's never a yes. |
| **Use it to** | Choose where to start | Find what still needs to change |

A person can rank a plan last and still live with it. A person can rank it second and be unable to. The Atlas asks because it can't work out one answer from the other (`DR-01`).

## The six steps

| Step | What happens | Who acts | What others can see |
|---|---|---|---|
| **1. Choose** | Agree on the question and 3 to 8 options. Each says who it helps and what it costs. | Organizer and group | The options |
| **2. Rank** | Each person orders the options alone. | Everyone | How many have finished |
| **3. Reveal** | The organizer shows the group order. Rankings lock. | Organizer | The order and averages |
| **4. Live-With** | Each person answers for that exact order. | Everyone | Counts, open conditions and who is missing |
| **5. Improve** | The group changes the plan to meet a condition. This starts a new round. | Group | Old and new versions |
| **6. Confirm** | The owner states the final plan, asks everyone about it, and answers each objection in writing. | Decision owner | The final record |

A "No" starts a review. It doesn't block the plan. The owner can go ahead, but has to say why in writing (`DR-02`).

## The group order

Add up the places each option was given and divide by the number of people. The lowest average leads. If two averages match, the option with more first choices goes ahead. If they still match, they share the place.

Here is the [example from the site](https://ikalis.site/example), with **A** for free overnight parking, **B** for paid meters and **C** for a new garage. Each group of letters is one person's ranking, best first. The last one is the ranking you see if you choose "Just watch instead". If you take that chair yourself, your ranking replaces it.

<!-- check:ranking -->
```text
ABC ACB BCA BAC CBA
1 B 1.8
2 A 2.0
3 C 2.2
```

The rule lives in one function, `groupOrder` in [`src/atlas/ranking.js`](../src/atlas/ranking.js). Every page and the server use it (`DR-09`). The rankings on this page were run through that same function.

## Four things an average can hide

After a result shows, the Atlas looks for some of these itself. See [Insights](INSIGHTS.md).

Any method that averages places can do these things. It's a known family called [Borda counting](https://plato.stanford.edu/entries/voting-methods/). They aren't bugs, and they aren't a case for changing Joe's method. They are reasons to ask the second question.

### 1. Most people's first choice can lose

Three of five people put A first. B still leads, because nobody put it last.

<!-- check:ranking -->
```text
ABC ABC ABC BCA BCA
1 B 1.6
2 A 1.8
3 C 2.6
```

**What to do:** show first choices beside the average, so nobody is surprised later.

### 2. Adding an option can change who leads

This is the site's example again, with a new option D. Nobody changed their mind about A or B, but A now leads instead of B.

<!-- check:ranking -->
```text
ADBC ADCB BCAD BACD CBAD
1 A 2.0
2 B 2.2
3 C 2.6
4 D 3.2
```

This matters here because **Improve adds options by design**. A new plan can finish last and still change the winner.

**What to do:** treat every round as new, keep the old one readable, and ask everyone again (`DR-04`).

### 3. With two options, it's an ordinary vote

The lower average always belongs to whichever option more people put first.

<!-- check:ranking -->
```text
AB AB BA
1 A 1.3
2 B 1.7
```

**What to do:** in a two-option pilot, don't credit the ranking with finding anything. The Live-With question is doing the work.

### 4. Some ties are real

<!-- check:ranking -->
```text
ABC CBA
1 A 2.0
1 C 2.0
3 B 2.0
```

All three averages match. A and C have one first choice each, so they share first place.

**What to do:** show the tie. Never break it by list order or at random without saying so.

## An answer belongs to one version

A "Yes" is about the thing the person read. Change it, and the answer no longer applies.

```mermaid
stateDiagram-v2
    [*] --> Waiting: result shown
    Waiting --> Answered: yes, concern or no
    Answered --> Answered: same person changes it
    Answered --> OutOfDate: options or order change
    OutOfDate --> Answered: asked again
    note right of Waiting: Never counted as yes
    note right of OutOfDate: Kept, but not counted
```

| What changes | Ask everyone again? | Why |
|---|---|---|
| An option is added or removed | Yes | It's a different choice |
| An option's wording changes | Yes | They accepted other words |
| The group order changes | Yes | They accepted another result |
| One person changes their own Live-With answer | No | The version is the same |

> [!TIP]
> "Exactly what did they say yes to?" If you can't answer that by pointing at saved text, the acceptance count isn't safe to use.

## Small groups

The app shows no group order until three people have finished. That stops one person's answer from being shown as the group's.

It doesn't make three people anonymous. If only one of them works nights, "I need a space after my late shift" names them as clearly as a name would (`DR-06`).

Before showing a condition in a small group:

1. Tell people their wording may identify them.
2. Offer to share the need without the detail, such as "needs a space late in the evening".
3. Let the person approve the new words. Never soften an objection for them.

## What the method can't tell you

- **Who was never invited.** Every count starts from the invite list.
- **Whether the options were fair.** A loaded question can settle a result before anyone ranks.
- **Whether a "Yes" was free.** A manager in the room changes answers.
- **Whether the plan will work.** Accepting a plan doesn't show that it's a good one.
- **Whether the method caused the result.** One group has nothing to compare with. See [Pilot guide](PILOT.md#what-you-can-say-afterward).
