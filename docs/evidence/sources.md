# Sources

The one list of outside facts this project uses, with a link, the year each describes and when we last checked it (`CON-02`).

**On this page:** [Labels](#labels) · [Research](#research) · [Examples of public programs](#examples-of-public-programs) · [Places](#places) · [Adding a source](#adding-a-source)

## Labels

Every figure or answer shown to a reader gets one of four labels. Always write the word. Never rely on the color alone (`A11Y-04`).

| Label | Use it for |
|---|---|
| 🟢 **Documented** | A fact supported by a source you can open |
| 🔵 **Calculated** | A number worked out from data, with the formula shown |
| 🟡 **Simulated** | A made-up scenario, an assumed cost or an example result |
| 🟣 **Contributed** | Something a person taking part wrote or chose |

These describe what a reader sees. Our own notes keep the older four: [Verified, Reported, Hypothesis and Proposed](../LAB.md#judging-a-result).

## Research

"Read" says how much of it we opened. "Summary" means the abstract or a press release. An AI assistant did this reading, so open a source yourself before you quote it somewhere else.

| Source | What it says | Describes | Read | Last checked |
|---|---|---|---|---|
| OECD Trust Survey, 2026 results: [press release](https://www.oecd.org/en/about/news/press-releases/2026/06/trust-steadies-but-people-still-do-not-feel-heard-oecd-trust-survey.html) and [a full reprint](https://www.nationaltribune.com.au/trust-steadies-but-people-still-do-not-feel-heard-oecd-trust-survey/) | On average across OECD countries, 40% have high or moderately high trust in their national government and 43% have low or no trust. 31% believe people like them have a say in government decisions. The survey covered 33 OECD countries and 5 that are applying to join. | 2025 | Summary. We saw the 31% only in the reprint. | January 2, 2027 |
| OECD Trust Survey, 2024 results: [summary](https://www.oecd.org/en/publications/oecd-survey-on-drivers-of-trust-in-public-institutions-2024-results_9a20554b-en/full-report/executive-summary_7c5c9309.html) and [a full copy](https://www.dpsa.gov.za/ogp/documents/Italy/2nd%20OECD%20Survey%20%20on%20Drivers%20of%20Trust%20in%20Public%20Institutions%20report.pdf) | The same questions two years earlier: 39%, 44% and about 30%, in 30 OECD countries. **Use the 2026 results instead.** | 2023 | Summary, in the copy | January 2, 2027 |
| OECD, [Good Practice Principles for Deliberative Processes](https://www.kk.dk/sites/default/files/agenda/29bb7002-d123-4c02-953f-492bc2a7e2e4/a3ed6412-9259-4e46-b85c-7fd2c6056e92-bilag-3_0.pdf) (copy on the City of Copenhagen's site) | Eleven principles, including accountability, transparency, privacy and evaluation | 2020 | In full | January 2, 2027 |
| Lu, Yuan and McLeod, [Twenty-Five Years of Hidden Profiles in Group Decision Making](https://journals.sagepub.com/doi/10.1177/1088868311417243) | 65 studies and 3,189 groups. Groups whose members held different facts were eight times less likely to find the solution than groups with full information. | 2012 | Summary | January 2, 2027 |
| Nemeth, Brown and Rogers, [Devil's Advocate Versus Authentic Dissent](https://www.researchgate.net/publication/229780153_Devil's_advocate_versus_authentic_dissent_Stimulating_quantity_and_quality) | A person who truly disagreed led to more and better solutions than three kinds of devil's advocate. A small study of students. | 2001 | Summary, and parts of the paper | January 2, 2027 |
| Alós-Ferrer and Buckenmaier, [Voting for Compromises](https://alosferrer.github.io/files/CompromisesWP.pdf) | In three experiments, approval voting and Borda counting chose compromise options more often than one-choice voting | 2022 working paper | Most of it | January 2, 2027 |
| Hildreth, Moore and Blader, [Revisiting the Instrumentality of Voice](https://link.springer.com/10.1007/s11211-014-0211-9) | Having a voice made people more likely to expect the result they wanted | 2014 | Summary | January 2, 2027 |
| Stanford Encyclopedia of Philosophy, [Voting Methods](https://plato.stanford.edu/entries/voting-methods/) | How Borda counting works, and why an option that can't win can still change the order | Ongoing | Parts | January 2, 2027 |

## Examples of public programs

Neither city uses VESSOUL or has endorsed it.

| Source | What it says | Describes | Last checked |
|---|---|---|---|
| City of Boston, [winning proposals](https://boston.gov/news/mayor-wu-announces-winning-proposals-2026-participatory-budgeting-initiative) | Residents aged 11 and up cast 4,841 votes. Eight winning projects share $2.2 million. | 2026 | January 2, 2027 |
| City of Boston, [first budget vote](https://www.boston.gov/news/update-citys-first-participatory-budgeting-ideas-action-cycle) | 4,462 residents voted on how to spend $2 million | January 2025 | January 2, 2027 |
| City of Newark, [Gen Green](https://www.newarknj.gov/610/Gen-Green) | $50,000 is set aside each year for residents aged 23 and under, who vote on sustainability projects | 2026 | January 2, 2027 |

## Places

Facts about places in the Atlas belong here, one row for each fact. If the app needs the same facts, keep them in one data file and link to it from this heading.

The 19 [chapters](../CHAPTERS.md) keep their facts, links and check dates with the app's own data, one file for each regional book, in [`src/experiment/chapters`](../../src/experiment/chapters).

The map's rents and council meetings keep their links with the app's own data, in [`src/local`](../../src/local/rents.ts).

## Adding a source

1. Open it yourself. Don't copy a figure from a search result, or from an AI's answer.
2. Prefer whoever collected the data. If you read a copy, say so.
3. Write down the year it describes, not only the year it was published.
4. Look for a newer version. We nearly used figures from 2023 when 2025 figures existed.
5. If you can't confirm a figure, leave it out (`CON-03`).
