<div align="center">

# VESSOUL / COMMUNITY ATLAS

### What happens after everyone has voted?

An experimental laboratory for collective intelligence, participatory decision-making, and the architecture of disagreement.

**Rank independently. Discover collectively. Decide deliberately.**

[Explore the Atlas](https://ikalis.site) · [Run an Experiment](https://ikalis.site/example) · [Research](docs/RESEARCH.md) · [Methodology](docs/METHOD.md) · [Contribute](CONTRIBUTING.md)

![Status](https://img.shields.io/badge/Status-Experimental-FFE85C?style=flat-square&labelColor=171717)
![Research](https://img.shields.io/badge/Research-Ongoing-171717?style=flat-square)
![Development](https://img.shields.io/badge/Development-Prototype-171717?style=flat-square)
![License](https://img.shields.io/badge/License-Pending-777777?style=flat-square)

</div>

[![VESSOUL Community Atlas — Interactive community decision-making experience](docs/images/home.jpg)](https://ikalis.site)

> **A vote tells you who won. What would it take to understand everyone else?**

VESSOUL Community Atlas investigates how people with competing priorities can discover shared interests, expose unresolved disagreements, and develop solutions together.

The project combines interactive storytelling, geographic exploration, independent ranking, behavioral research, and collaborative experimentation.

At its center is a deceptively simple question.

> **Can disagreement become a resource for discovering better solutions?**

> [!NOTE]
> Community Atlas is an independent experimental interpretation of the broader VESSOUL initiative. Its effectiveness remains unvalidated in real-world decision-making. Demonstration scenarios are illustrative and carry no official endorsement.

## Explore

| Section | Purpose |
| --- | --- |
| [The Premise](#01--the-premise) | Understand the problem |
| [The Experience](#02--the-experience) | Explore the product |
| [The Experiment](#03--the-experiment) | Follow a simulated decision |
| [The Mechanism](#04--the-mechanism) | Understand the decision process |
| [The Laboratory](#05--the-laboratory) | Discover experimental concepts |
| [The Living Atlas](#06--the-living-atlas) | Explore geographic applications |
| [The Research Program](#07--the-research-program) | Follow nine weeks of investigation |
| [The Workshop](#08--the-workshop) | Run a collaborative experiment |
| [The Evidence](#09--the-evidence) | Understand evaluation metrics |
| [Development Status](#10--development-status) | Review implementation progress |
| [Technical Documentation](#11--technical-documentation) | Explore the codebase |
| [Getting Started](#12--getting-started) | Run the project locally |
| [Governance](#13--governance) | Understand ownership and contribution |

## 01 / The Premise

Every collective decision leaves behind information.

The proposal someone almost supported.

The condition that would have changed their answer.

The perspective nobody considered.

The participant who never responded.

Community Atlas explores how recovering this information might improve collective decisions.

### Three distinct questions

| Dimension | Question | Information Revealed |
| --- | --- | --- |
| Preference | What would you choose? | Individual priorities |
| Collective ranking | What does the group prioritize? | Relative group preferences |
| Acceptance | What could you live with? | Conditions for collective support |

A fourth question connects them.

**What could we create that nobody originally proposed?**

### Research hypothesis

Groups may discover more broadly acceptable solutions when participants can independently express preferences, identify unresolved needs, and revise proposals before committing to an outcome.

This hypothesis guides the project's ongoing experiments.

## 02 / The Experience

Community Atlas is organized around a proposed collection of interconnected experiences.

```mermaid
flowchart TD
    A[Community Atlas] --> B[Explore a Location]
    A --> C[Enter VVorld]
    A --> D[Join a Decision]

    B --> E[Discover a Question]
    C --> F[Experience Multiple Perspectives]

    E --> G[Rank Independently]
    F --> G
    D --> G

    G --> H[Reveal Collective Priorities]
    H --> I[Assess Acceptance]
    I --> J[Discover Unresolved Needs]
    J --> K[Develop a New Solution]
    K --> G

    style A fill:#171717,color:#ffffff,stroke:#171717
    style H fill:#FFE85C,color:#171717,stroke:#171717
    style J fill:#FFE85C,color:#171717,stroke:#171717
    style K fill:#171717,color:#ffffff,stroke:#171717
```

### The ecosystem

| Component | Experience |
| --- | --- |
| **Community Atlas** | Discover questions connected to places and communities. |
| **The Living Bookshelf** | Open a location and explore its evolving challenges. |
| **VVorld** | Experience competing perspectives through interactive storytelling. |
| **Independent Ranking** | Establish personal priorities before seeing collective results. |
| **The Unsettled Middle** | Investigate areas of uncertainty and disagreement. |
| **Live-With Assessment** | Identify explicit acceptance and unresolved conditions. |
| **Morph Studio** | Explore alternative solutions assembled from competing needs. |
| **Ask Arti** | Receive contextual explanations and assistance. |
| **Decision History** | Examine how proposals and perspectives change over time. |

Several experiences remain conceptual. See [Development Status](#10--development-status) for the current implementation.

## 03 / The Experiment

### Five residents. Three proposals. One unresolved question.

Imagine a coastal community attempting to address downtown parking.

Five residents independently rank three proposed solutions.

[Take the fifth seat and participate in the demonstration →](https://ikalis.site/example)

![Community ranking demonstration](docs/images/example.jpg)

### Round 01 — Preference

| Rank | Proposed Solution | Average Rank | First Choices |
| :---: | --- | :---: | :---: |
| 1 | Extend paid parking until 10 PM | 1.8 | 2 |
| 2 | Allow free overnight residential parking | 2.0 | 2 |
| 3 | Construct a 300-space parking garage | 2.2 | 1 |

Extended parking meters receive the strongest overall ranking under the demonstration's provisional calculation.

The group now knows which proposal ranks first.

### Round 02 — Acceptance

Each participant receives one additional question.

> Can you live with this outcome?

| Response | Residents | Percentage |
| :---: | :---: | --- |
| Accept | 2 | 40% |
| Accept with concerns | 1 | 20% |
| Cannot accept | 1 | 20% |
| Awaiting response | 1 | 20% |

Two residents accept the result unconditionally; one accepts with concerns.

The example does not establish which participants accepted relative to their first-choice rankings.

One participant provides a condition.

> “Only if residents can park free overnight.”

### Round 03 — Discovery

The objection introduces information the original ranking could not capture.

| Original proposal | Underlying need |
| --- | --- |
| Extended parking meters | Commercial accessibility |
| Free overnight parking | Residential affordability |
| Additional parking infrastructure | Long-term capacity |

These are illustrative interpretations that participants would need to confirm.

### Round 04 — The Fourth Option

A new proposal emerges.

> Extend paid parking until 10 PM while introducing a designated residential exemption beginning at 7 PM.

The group can now evaluate an alternative that did not exist during the original ranking.

Whether this improves acceptance remains an open experimental question.

> [!IMPORTANT]
> The fourth option illustrates a proposed refinement process. Its acceptance has not been measured.

## 04 / The Mechanism

### A decision is a sequence of discoveries

```mermaid
flowchart TD
    A[Define the Question] --> B[Rank Independently]
    B --> C[Reveal Group Order]
    C --> D[Assess Acceptance]

    D --> E[Accept]
    D --> F[Accept with Concerns]
    D --> G[Cannot Accept]
    D --> H[No Response]

    E --> I[Record Acceptance]
    F --> I
    F --> J[Document Concerns]
    G --> J
    H --> K[Keep Pending]

    J --> L[Identify Underlying Needs]
    L --> M[Revise Proposal]
    M --> B

    style A fill:#171717,color:#ffffff
    style D fill:#FFE85C,color:#171717
    style L fill:#FFE85C,color:#171717
    style M fill:#171717,color:#ffffff
```

### Operating principles

| Principle | Commitment |
| --- | --- |
| **Rank before deciding** | Preserve independent judgment before collective disclosure. |
| **Conserve before consuming** | Explore deliberate limits on attention, exchanges, and participation. |
| **Preserve disagreement** | Treat objections as valuable research information. |
| **Separate preference from acceptance** | Measure both explicitly. |
| **Protect the absent** | Preserve missing responses without assuming consent. |
| **Preserve decision integrity** | Associate acceptance with a specific proposal version. |
| **Keep decisions human** | AI may assist with understanding and drafting. Participants retain decision authority. |
| **Make revision possible** | Reassess materially changed proposals. |

## 05 / The Laboratory

The laboratory investigates unconventional applications of collective decision-making.

Every concept begins as a question, receives a small experiment, and remains open to rejection.

### Experiment 001 — The Fourth Option

**What if the best solution has yet to be invented?**

Participants rank three options, identify their objections, and collectively develop a fourth alternative.

**Investigates**

- Collaborative creativity
- Conditional acceptance
- Solution refinement
- Minority perspectives

**Smallest experiment**

Five participants, three proposals, two rounds, and one revised solution.

**Evidence sought**

Whether the revised proposal increases explicit acceptance without introducing new unresolved objections.

### Experiment 002 — The Empty Chair

**What happens to collective intelligence when someone disappears?**

Explore participation gaps using Joe's proposed mirroring-based proxy mechanism.

Compare three conditions.

1. A complete group.
2. A group with a missing participant.
3. A group with a clearly identified provisional proxy contribution.

When the participant returns, compare their actual contribution with the provisional representation.

**Investigates**

- Asynchronous participation
- Decision continuity
- Representation accuracy
- Participant trust

> [!WARNING]
> A proxy contribution must remain distinguishable from a participant's actual response. It cannot establish explicit acceptance on their behalf.

### Experiment 003 — The Unsettled Middle

**Where does the group need to learn more?**

Investigate proposals that produce substantial differences in ranking.

Participants explain what information, experience, or circumstance influenced their positions.

**Investigates**

- Polarization
- Information gaps
- Hidden assumptions
- Opportunities for further inquiry

A middle-ranked proposal may reflect widespread moderate support or sharply divided opinions. The experiment examines which explanation applies.

### Experiment 004 — One Town, Five Lives

**Would you make the same decision if you lived someone else's life?**

Participants revisit a community challenge through five fictional perspectives.

| Character | Primary Concern |
| --- | --- |
| The resident | Affordability |
| The business owner | Customer access |
| The student | Transportation |
| The municipal planner | Infrastructure |
| The environmental advocate | Long-term sustainability |

Participants rank options before and after encountering the stories.

**Investigates**

- Perspective-taking
- Narrative influence
- Preference stability
- Empathy and understanding

### Experiment 005 — The Invisible Majority

**What if almost everyone can accept a proposal that almost nobody ranks first?**

Compare first-choice support with explicit acceptance across multiple proposals.

**Investigates**

- Hidden common ground
- Preference intensity
- Broadly acceptable alternatives
- Differences between popularity and acceptability

### Experiment 006 — Tomorrow's Decision

**Would the group make the same choice tomorrow?**

Participants revisit an identical question after a controlled interval.

No additional persuasive information is introduced during the initial comparison.

**Investigates**

- Preference stability
- Reflection
- Decision fatigue
- Effects of delayed participation

### Experiment 007 — The Future Resident

**Who represents the people who will inherit today's decisions?**

Introduce a fictional future resident affected by a present-day decision.

Participants reconsider the proposal across three time horizons.

- One year
- Ten years
- Thirty years

**Investigates**

- Long-term thinking
- Intergenerational trade-offs
- Future consequences
- Responsibility across time

The fictional perspective serves as a reflection exercise and carries no independent voting authority.

### Experiment 008 — The Collaboration Test

**Should two people work together simply because they share an interest?**

Explore a potential intersection between VESSOUL and Sparki.

| Sparki | VESSOUL |
| --- | --- |
| Identifies potential collaborators | Investigates shared priorities |
| Captures intentions | Reveals competing preferences |
| Establishes participation conditions | Tests acceptance of proposed commitments |
| Documents collaboration outcomes | Explores how alignment changes |

**Research proposition**

A structured ranking exercise before collaboration may reveal incompatible expectations, hidden constraints, and opportunities for stronger project alignment.

## 06 / The Living Atlas

### Every location contains a decision.

The proposed Living Atlas organizes community challenges into an evolving geographic collection.

Each location becomes a collection of questions, competing perspectives, supporting information, and potential solutions.

| Location | Illustrative Challenge |
| --- | --- |
| Portland, ME | How should limited waterfront space be allocated? |
| Biddeford, ME | How should downtown parking balance residents and visitors? |
| Philadelphia, PA | How should vacant land support neighborhood development? |
| Allentown, PA | How should transportation investments be prioritized? |
| Boston, MA | How should housing growth and historic preservation coexist? |
| Washington, DC | How should public space serve competing community needs? |
| Newark, NJ | Which neighborhood improvements should receive priority? |

These examples are discussion prompts. They do not represent verified municipal proposals.

### Anatomy of a community question

Each proposed Atlas entry contains seven elements.

```yaml
location: Portland, Maine
category: Waterfront Development

question: >
  How should a coastal community allocate
  its limited waterfront space?

perspectives:
  - Residential communities
  - Commercial fishing
  - Local businesses
  - Environmental advocates

options:
  - Protect working waterfront access
  - Expand public recreational space
  - Permit mixed-use development

assessment:
  independent_ranking: true
  explicit_acceptance: true
  conditional_feedback: true

research:
  status: illustrative
  official_proposal: false
  validation: pending
```

### Proposed geographic layers

- Community challenges
- Local infrastructure
- Demographic context
- Environmental considerations
- Historical decisions
- Community priorities
- Unresolved concerns
- Alternative proposals

Future geographic datasets should identify their source, publication date, geographic coverage, and limitations.

## 07 / The Research Program

### Nine Weeks of Collective Intelligence

An independent research initiative examining how VESSOUL's underlying principles might apply across communities, organizations, and collaborative environments.

The program prioritizes observation, experimentation, creative interpretation, and practical validation.

| Week | Investigation | Research Question | Deliverable |
| :---: | --- | --- | --- |
| 01 | The Invention | What is the essential mechanism? | Independent interpretation |
| 02 | The Components | Which ideas deserve deeper exploration? | Ranked component map |
| 03 | The Acceptance Gap | Can people support an outcome they did not prefer? | Behavioral experiment |
| 04 | The Fourth Option | Can disagreement produce a better alternative? | Revised proposal |
| 05 | The Empty Chair | How should participation gaps be handled? | Continuity experiment |
| 06 | One Town, Five Lives | How does perspective influence decisions? | Narrative comparison |
| 07 | Beyond the Atlas | Where else could these principles create value? | Application portfolio |
| 08 | The Collaboration Test | Can ranking improve partnership alignment? | Sparki exploration |
| 09 | The Synthesis | What deserves continued investigation? | Strategic research brief |

### Research cycle

```mermaid
flowchart TD
    A[Observe] --> B[Form a Hypothesis]
    B --> C[Design a Small Experiment]
    C --> D[Collect Evidence]
    D --> E{What did we learn?}

    E --> F[Continue]
    E --> G[Revise]
    E --> H[Retire the Idea]

    F --> A
    G --> B

    style E fill:#FFE85C,color:#171717
```

### Weekly research record

<details>
<summary><strong>Open research template</strong></summary>

```markdown
# Weekly Discovery Record

## Research Question

## Original Hypothesis

## Alternative Explanation

## Participants and Context

## Experiment Design

## Observed Behavior

## Unexpected Findings

## Evidence Against the Hypothesis

## Limitations

## Independent Interpretation

## Practical Application

## Recommended Next Experiment
```

</details>

## 08 / The Workshop

### Can a group use VESSOUL to decide what VESSOUL should become?

A 90-minute collaborative research exercise designed to identify the components participants find most meaningful.

**Suggested participants:** 4–8 people

**Required materials:** A shared question, individual ranking sheets, and a simple observation record.

### Session structure

| Phase | Duration | Activity |
| :---: | --- | --- |
| Define | 10 min | Identify an unresolved collective problem |
| Diverge | 20 min | Generate independent interpretations |
| Reimagine | 15 min | Apply creative constraints and alternative perspectives |
| Organize | 10 min | Group related ideas |
| Rank | 15 min | Prioritize independently |
| Morph | 10 min | Develop a combined alternative |
| Commit | 10 min | Assess acceptance and select an experiment |

### Creative provocations

- What would survive if VESSOUL had no website?
- What could work without artificial intelligence?
- What information disappears after a vote?
- Which decision would benefit from an additional 24 hours?
- What happens when the most knowledgeable participant is absent?
- What would make someone return voluntarily?
- What would make a participant change their mind?
- What could this methodology accomplish outside government?
- Which component could become valuable independently?
- What would we discover if we deliberately investigated the least popular option?

### Component ranking exercise

Participants independently select and rank the concepts they consider most valuable to explore. Assign **1** to the highest priority, **2** to the next, and so on; use each rank only once. The checklist below is a selection aid, not a ranked result.

- [ ] Independent ranking
- [ ] Collective prioritization
- [ ] The unsettled middle
- [ ] The Live-With assessment
- [ ] Solution morphing
- [ ] Proxy participation
- [ ] Interactive storytelling
- [ ] VVorld
- [ ] Ask Arti
- [ ] Geographic exploration
- [ ] Daily exchange cycles
- [ ] Collaboration qualification

### Evaluation framework

| Criterion | Weight |
| :---: | --- |
| Alignment with VESSOUL principles | 20% |
| Real-world usefulness | 20% |
| Originality | 15% |
| Experimental feasibility | 15% |
| Research potential | 15% |
| Participant engagement | 10% |
| Commercial potential | 5% |

This supplementary framework supports research prioritization. It remains separate from the original VESSOUL ranking methodology.

### Idea submission template

<details>
<summary><strong>Submit an experimental concept</strong></summary>

```markdown
## Concept

### The question

### The problem

### Who experiences it?

### Proposed mechanism

### Relevant VESSOUL principle

### What makes this distinctive?

### Existing capabilities required

### Smallest possible experiment

### Evidence that would support the idea

### Evidence that would challenge the idea

### Estimated effort

### Reason to discontinue
```

</details>

## 09 / The Evidence

### What would demonstrate meaningful progress?

Research should distinguish participation, preference, acceptance, and observable behavior.

| Metric | What It Measures |
| --- | --- |
| Participation rate | Who contributes |
| Ranking completion | Who completes the exercise |
| Explicit acceptance | Who can support the outcome |
| Non-winner acceptance | Whether participants whose first choice lost can accept the result |
| Conditional acceptance | Which changes participants require |
| Objection resolution | Whether documented concerns are addressed |
| Preference stability | How rankings change over time |
| Return participation | Whether participants voluntarily return |
| Behavioral follow-through | Whether participants act on the decision |

### Acceptance rate

$$
A = \frac{Y + C}{N} \times 100
$$

Where:

- $Y$ represents unconditional acceptance.
- $C$ represents explicit acceptance with concerns.
- $N$ represents all eligible participants.

Conditional responses that require a change before acceptance remain unresolved.

### Acceptance gap

$$
G = 100 - A
$$

This measures the proportion of participants without recorded acceptance. Rejections and missing responses must also be reported separately.

### Acceptance improvement

$$
\Delta A = A_{\text{revised}} - A_{\text{original}}
$$

Improvement is measured in percentage points.

Participant populations should remain consistent across comparisons. Changes in participation must be disclosed.

### Evidence standards

| Classification | Definition |
| --- | --- |
| **Observed** | Directly recorded behavior or verifiable results |
| **Reported** | Information supplied by participants |
| **Interpretation** | Researcher's explanation of available evidence |
| **Hypothesis** | A proposition requiring investigation |
| **Speculation** | A possible future application |
| **Unresolved** | Insufficient evidence to reach a conclusion |

> [!IMPORTANT]
> Small exploratory experiments can identify promising directions. They cannot independently establish general effectiveness, market demand, or statistical validity.

## 10 / Development Status

### Existing prototype

- [x] Independent ranking
- [x] Organizer-controlled results disclosure
- [x] Collective ranking demonstration
- [x] Version-specific acceptance assessment
- [x] Invitation-based participation
- [x] Email-free onboarding
- [x] AI-assisted guidance through Arti
- [x] Database-independent demonstration

### Research and experimentation

- [ ] Component prioritization
- [ ] Conditional acceptance experiments
- [ ] Fourth-option exercises
- [ ] Proxy representation analysis
- [ ] Narrative perspective testing
- [ ] Asynchronous participation studies
- [ ] Cross-platform application research

### Potential future capabilities

- [ ] Interactive solution morphing
- [ ] Decision revision history
- [ ] Geographic intelligence layers
- [ ] Participation and invitation tracking
- [ ] Documented objection resolution
- [ ] Decision-owner accountability
- [ ] Acceptance comparison across versions
- [ ] Interactive VVorld environments
- [ ] Integrated documentation portal
- [ ] Real-world pilot validation

Unchecked items represent research opportunities or proposed capabilities. Their inclusion does not establish a development commitment.

[Feature Status](docs/FEATURE_STATUS.md) · [Known Issues](docs/KNOWN_ISSUES.md) · [Conformance Review](docs/CONFORMANCE.md)

## 11 / Technical Documentation

| Resource | Description |
| --- | --- |
| [Methodology](docs/METHOD.md) | Decision-making framework and assumptions |
| [Core Principles](docs/RULES.md) | Behavioral requirements |
| [Architecture](docs/ARCHITECTURE.md) | Technical structure and dependencies |
| [Pilot Guide](docs/PILOT.md) | Experimental procedures |
| [Research](docs/RESEARCH.md) | Hypotheses and research directions |
| [Conformance](docs/CONFORMANCE.md) | Intended and implemented behavior |
| [Feature Status](docs/FEATURE_STATUS.md) | Current capabilities |
| [Known Issues](docs/KNOWN_ISSUES.md) | Limitations and defects |
| [Design System](DESIGN.md) | Visual language and interface guidelines |
| [Testing](TESTING.md) | Quality assurance |
| [Contributing](CONTRIBUTING.md) | Contribution workflow |
| [Security](SECURITY.md) | Vulnerability reporting |

## 12 / Getting Started

### Prerequisites

- [Git](https://git-scm.com/)
- [Bun](https://bun.sh/)
- [Node.js](https://nodejs.org/) for documentation validation

### Installation

```bash
git clone https://github.com/ikalis-consulting/Vessoul.git

cd Vessoul

bun install

bun run dev
```

Open the local development URL printed in your terminal.

Navigate to `/example` to explore the database-independent demonstration.

### Environment configuration

> [!IMPORTANT]
> Features requiring persistent storage depend on server-side credentials excluded from this repository.
>
> Without these credentials, certain pages may display a saved-answer retrieval error.

Never commit private credentials, privileged server keys, or sensitive participant information.

### Testing and validation

```bash
# Unit tests
bun run test

# End-to-end browser tests
bun run test:e2e

# TypeScript validation
bun run typecheck

# Documentation integrity
node scripts/check-docs.mjs

# Code quality
bun run lint
```

<details>
<summary><strong>Development considerations</strong></summary>

Existing files contain known formatting issues.

Avoid introducing additional linting errors or unnecessarily modifying unrelated files.

Before submitting changes, review the following resources.

- [Development Instructions](AGENTS.md)
- [Contribution Guidelines](CONTRIBUTING.md)
- [Testing Documentation](TESTING.md)
- [Architecture](docs/ARCHITECTURE.md)

</details>

## 13 / Governance

### Project responsibilities

| Contributor | Responsibility |
| --- | --- |
| **IKALIS** | Community Atlas direction, independent interpretation, research, experimentation, product strategy, and interface development |
| **Joe Shumaker** | Ownership of the original ranking methodology and broader VESSOUL concepts |

Community Atlas represents an independent exploration of applications inspired by the broader [VESSOUL initiative](https://vessoul.ai).

The prototype uses a provisional ranking mechanism. Changes to the underlying ranking mechanism require Joe Shumaker's approval.

### Contributing

Contributions are welcome across the following disciplines.

- Collective intelligence
- Social choice theory
- Behavioral research
- Human-computer interaction
- Civic technology
- Geographic information systems
- Experimental design
- Interactive storytelling
- Responsible artificial intelligence
- Accessibility and inclusive design
- Software architecture

Start with a research question, a reproducible observation, or a clearly defined improvement.

Read the [Contribution Guidelines](CONTRIBUTING.md) before submitting changes.

### Security

Report vulnerabilities through the procedures outlined in [SECURITY.md](SECURITY.md).

Avoid publishing sensitive vulnerability details in public issues.

### License

A software license has yet to be established.

The repository is available for public inspection and GitHub-based forking. Additional permission to reproduce, redistribute, or reuse the source code elsewhere has not been granted.

<div align="center">

## What if the most valuable part of a decision is the disagreement it reveals?

*An ongoing investigation into how people think independently, discover common ground, and create alternatives together.*

**VESSOUL COMMUNITY ATLAS**

Collective Intelligence · Behavioral Research · Participatory Design

[Explore](https://ikalis.site) · [Experiment](https://ikalis.site/example) · [Research](docs/RESEARCH.md) · [VESSOUL](https://vessoul.ai)

Community Atlas by **IKALIS**

*Question everything. Care about something.*

</div>
