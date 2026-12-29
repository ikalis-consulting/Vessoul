# VESSOUL Community Atlas

**A vote tells you who won. VESSOUL explores what it would take for more people to accept the outcome.**

An experimental platform for collective decision-making, community intelligence, and collaborative problem-solving through independent ranking, explicit acceptance, and iterative solution development.

[Explore the Atlas](https://ikalis.site) · [Interactive Demo](https://ikalis.site/example) · [Methodology](docs/METHOD.md) · [Core Principles](docs/RULES.md) · [Contribute](CONTRIBUTING.md)

[![VESSOUL Community Atlas — Interactive community decision-making experience](docs/images/home.jpg)](https://ikalis.site)

> [!NOTE]
> **Project Status — Experimental Prototype**
>
> VESSOUL Community Atlas is an independent research and development initiative. Its effectiveness has yet to be validated through real-world decision-making. No municipality or government agency has adopted the prototype. All scenarios and proposed solutions are illustrative.



## Table of Contents

- [Overview](#overview)
- [Core Components](#core-components)
- [Interactive Example](#interactive-example)
- [Decision-Making Framework](#decision-making-framework)
- [Foundational Principles](#foundational-principles)
- [Development Status](#development-status)
- [Research Objectives](#research-objectives)
- [Evaluation Metrics](#evaluation-metrics)
- [Documentation](#documentation)
- [Getting Started](#getting-started)
- [Testing and Validation](#testing-and-validation)
- [Project Governance](#project-governance)
- [Contributing](#contributing)
- [License](#license)



## Overview

Traditional voting identifies a preferred outcome. Three important questions often remain unanswered.

- Who remains unable to accept the decision?
- What underlying concerns are preventing agreement?
- How could the proposed solution evolve to accommodate more people?

VESSOUL Community Atlas explores these questions by separating three dimensions of collective decision-making.

| Dimension | Central Question |
|||
| **Individual Preference** | What does each participant prefer? |
| **Collective Ranking** | How does the group prioritize the available options? |
| **Explicit Acceptance** | Which outcomes can participants actually live with? |

The objective is to help groups identify disagreement early, understand its causes, and develop better-informed solutions while meaningful changes remain possible.

## Core Components

The following components describe the broader product framework. Implementation status is documented below.

| Component | Purpose |
|||
| **Community Atlas** | Explore geographically relevant challenges through an interactive interface. |
| **Independent Ranking** | Capture individual preferences before revealing collective results. |
| **Collective Intelligence** | Aggregate individual rankings into a shared order of preference. |
| **Live-With Assessment** | Determine whether participants can accept a proposed outcome. |
| **Solution Morphing** | Explore revisions that address competing needs and unresolved objections. |
| **Ask Arti** | Provide AI-assisted explanations and drafting while preserving human decision authority. |
| **Decision History** | Track how proposals, objections, and acceptance evolve over time. |



## Interactive Example

Consider five fictional residents evaluating three approaches to downtown parking.

The [interactive demonstration](https://ikalis.site/example) allows visitors to become the fifth participant and influence the collective ranking.

![Interactive ranking demonstration and collective results](docs/images/example.jpg)

### 01 — Collective Ranking

| Rank | Proposed Solution | Average Rank | First-Choice Votes |
|::||::|::|
| **1** | Extend paid parking meters until 10 PM | 1.8 | 2 |
| **2** | Provide free overnight parking for residents | 2.0 | 2 |
| **3** | Construct a new 300-space parking garage | 2.2 | 1 |

Two proposals receive the same number of first-choice votes.

The demonstration considers each participant's complete ranking. The proposal with the lowest average rank receives the highest collective position.

### 02 — Acceptance Assessment

Participants are then asked a separate question.

> **Can you live with this outcome?**

| Response | Participants | Percentage |
||::|::|
| Accept | 2 | 40% |
| Accept with concerns | 1 | 20% |
| Cannot accept | 1 | 20% |
| No response | 1 | 20% |
| **Total** | **5** | **100%** |

One participant identifies a specific condition for acceptance.

> “Only if residents can park free overnight.”

### 03 — Identifying Unresolved Needs

Among the three participants whose preferred solution did not rank first, only one explicitly accepts the leading proposal.

| Observation | Result |
||:|
| Overall explicit acceptance | 60% |
| Acceptance among participants whose first choice lost | 33.3% |
| Explicit rejection | 20% |
| Pending responses | 20% |

This distinction reveals an opportunity to reconsider the proposal.

### 04 — Solution Refinement

A revised proposal could combine extended parking enforcement with overnight residential exemptions.

Participants would then reassess the revised proposal, allowing the group to determine whether the modification improves acceptance.

> [!IMPORTANT]
> A winning preference does not necessarily represent a collectively acceptable decision. Acceptance must be measured independently.



## Decision-Making Framework

```mermaid
flowchart TD
    A[Select a community challenge] --> B[Review proposed solutions]
    B --> C[Rank independently]
    C --> D[Reveal collective ranking]
    D --> E{Can you accept the outcome?}

    E -->|Yes| F[Record acceptance]
    E -->|Yes with concerns| G[Document concerns]
    E -->|No| H[Identify objections]
    E -->|No response| I[Keep response pending]

    G --> J[Review underlying needs]
    H --> J
    J --> K[Develop revised proposal]
    K --> C

    F --> L[Review group acceptance]

    style A fill:#171717,color:#ffffff,stroke:#171717
    style E fill:#FFE85C,color:#171717,stroke:#171717
    style J fill:#FFE85C,color:#171717,stroke:#171717
    style L fill:#171717,color:#ffffff,stroke:#171717
```

Ranking measures preference. Acceptance measures whether participants can support or accommodate a particular outcome.

Each material revision requires renewed evaluation.

The diagram represents the intended decision-making framework, including refinement stages that may currently require manual facilitation.



## Foundational Principles

### 1. Rank Before Deciding

Participants establish their individual preferences before reviewing collective outcomes.

### 2. Preserve Independent Judgment

Individual rankings remain private until collective results are revealed.

### 3. Distinguish Preference from Acceptance

A participant may prefer one solution while remaining willing to accept another.

### 4. Preserve Dissent

Objections provide valuable information about unmet needs, constraints, and potential improvements.

### 5. Maintain Decision Integrity

Acceptance applies to the exact outcome a participant reviewed. Material changes require renewed assessment.

### 6. Respect Nonparticipation

Missing responses remain unresolved. Silence is never interpreted as consent.

### 7. Support Iterative Improvement

Groups should have opportunities to revise proposals as new information and concerns emerge.

### 8. Preserve Human Decision Authority

Artificial intelligence may assist with explanation, organization, and drafting. Participants retain authority over their rankings and acceptance.



## Development Status

### Implemented

- [x] Independent participant ranking
- [x] Organizer-controlled results disclosure
- [x] Collective ranking demonstration
- [x] Version-specific acceptance assessment
- [x] Invitation-based participation
- [x] Email-free participant onboarding
- [x] AI-assisted guidance through Arti
- [x] Database-independent interactive example

### Proposed Enhancements

- [ ] Designated decision owners and accountability
- [ ] Documented responses to participant objections
- [ ] Invitation and participation tracking
- [ ] Structured collaborative solution morphing
- [ ] Decision history and revision tracking
- [ ] Acceptance comparison across proposal versions
- [ ] Geographic and community intelligence layers
- [ ] Integrated documentation portal at `/guide`
- [ ] Real-world pilot validation

> [!TIP]
> Review the [Feature Status](docs/FEATURE_STATUS.md), [Known Issues](docs/KNOWN_ISSUES.md), and [Conformance Review](docs/CONFORMANCE.md) for implementation details and outstanding limitations.



## Research Objectives

Community Atlas provides an experimental environment for investigating collective intelligence, participatory governance, behavioral decision-making, and human-computer interaction.

### Primary Research Questions

- How frequently does collective preference diverge from collective acceptance?
- Can explicit objections improve the quality of proposed solutions?
- How does independent ranking influence group behavior?
- How can groups maintain continuity when participation is inconsistent?
- Can iterative refinement increase acceptance while preserving minority perspectives?
- How can geographically relevant scenarios improve civic engagement?
- How can AI-assisted facilitation support independent human judgment?

### Research Domains

| Domain | Area of Investigation |
|||
| Collective Intelligence | Emergent group preferences and shared priorities |
| Behavioral Science | Preference formation, disagreement, and cognitive bias |
| Civic Technology | Community participation and public decision-making |
| Human-Computer Interaction | Accessibility, comprehension, and usability |
| Social Choice Theory | Ranking aggregation and decision mechanisms |
| Geospatial Intelligence | Location-specific challenges and community needs |
| Artificial Intelligence | Responsible facilitation and decision support |



## Evaluation Metrics

Future pilot studies may evaluate the following indicators.

| Metric | Measurement |
|||
| **Participation Rate** | Percentage of invited participants who contribute. |
| **Ranking Completion** | Percentage of participants completing the ranking process. |
| **Acceptance Rate** | Percentage of eligible participants explicitly accepting the outcome. |
| **Non-Winner Acceptance** | Acceptance among participants whose first choice did not prevail. |
| **Objection Resolution** | Proportion of documented objections resolved through revision. |
| **Acceptance Improvement** | Change in acceptance between proposal versions. |
| **Time to Decision** | Time required to reach a confirmed outcome. |
| **Return Participation** | Percentage of participants who return for subsequent rounds. |

### Proposed Acceptance Calculation

$$
\text{Acceptance Rate} =
\frac{\text{Explicit Acceptances}}{\text{Eligible Participants}}
\times 100
$$

Explicit acceptances include participants who accept with concerns. Missing responses remain in the denominator and are never counted as affirmative responses.

### Proposed Acceptance Improvement

$$
\Delta A = A_{\text{revised}} - A_{\text{original}}
$$

Where:

- $A_{\text{original}}$ represents the original acceptance rate.
- $A_{\text{revised}}$ represents the revised acceptance rate.
- $\Delta A$ represents the change in percentage points.

Comparisons should use a consistent participant population or clearly disclose changes in participation.

> [!NOTE]
> These metrics are proposed research instruments. Their effectiveness and reliability have yet to be established through real-world validation.



## Documentation

| Resource | Description |
|||
| [Methodology](docs/METHOD.md) | Decision-making framework, assumptions, and limitations. |
| [Core Principles](docs/RULES.md) | Behavioral requirements and governing rules. |
| [Architecture](docs/ARCHITECTURE.md) | Technical structure and system dependencies. |
| [Pilot Guide](docs/PILOT.md) | Procedures for conducting real-world experiments. |
| [Research](docs/RESEARCH.md) | Research questions, hypotheses, and experiments. |
| [Conformance](docs/CONFORMANCE.md) | Comparison of intended behavior and implementation. |
| [Feature Status](docs/FEATURE_STATUS.md) | Current capabilities and development progress. |
| [Known Issues](docs/KNOWN_ISSUES.md) | Documented defects and limitations. |
| [Design System](DESIGN.md) | Visual identity and interface standards. |
| [Testing](TESTING.md) | Testing procedures and quality assurance. |
| [Contributing](CONTRIBUTING.md) | Development and contribution guidelines. |
| [Security](SECURITY.md) | Security policies and vulnerability reporting. |



## Getting Started

### Prerequisites

- [Git](https://git-scm.com/)
- [Bun](https://bun.sh/)
- [Node.js](https://nodejs.org/) for documentation validation

### Installation

Clone the repository.

```bash
git clone https://github.com/ikalis-consulting/Vessoul.git
```

Navigate to the project directory.

```bash
cd Vessoul
```

Install dependencies.

```bash
bun install
```

Start the local development server.

```bash
bun run dev
```

Open the local development URL displayed in your terminal and navigate to `/example`.

The interactive demonstration runs independently of a database connection.

### Environment Configuration

> [!IMPORTANT]
> Features requiring persistent storage depend on server-side credentials excluded from this repository.
>
> Without those credentials, certain pages may display a saved-answer retrieval error.

Never commit private credentials, API secrets, or privileged server keys to the repository.



## Testing and Validation

### Unit Tests

```bash
bun run test
```

### End-to-End Tests

```bash
bun run test:e2e
```

### Type Checking

```bash
bun run typecheck
```

### Documentation Validation

```bash
node scripts/check-docs.mjs
```

### Linting

```bash
bun run lint
```

<details>
<summary><strong>Development considerations</strong></summary>

Existing files contain known formatting issues.

Contributions should avoid introducing additional linting errors or unnecessarily modifying unrelated files.

Before submitting changes, review:

- [Development Instructions](AGENTS.md)
- [Contribution Guidelines](CONTRIBUTING.md)
- [Testing Documentation](TESTING.md)
- [Architecture](docs/ARCHITECTURE.md)

</details>



## Project Governance

| Contributor | Responsibility |
|||
| **IKALIS (IK)** | Community Atlas direction, independent research, product strategy, experimentation, and interface development. |
| **Joe Shumaker** | Ownership of the original ranking methodology and broader VESSOUL concepts. |

Community Atlas represents an independent exploration of potential applications inspired by the broader [VESSOUL initiative](https://vessoul.ai).

The current prototype uses a provisional ranking mechanism.

Changes to the underlying ranking mechanism require Joe Shumaker's approval.



## Contributing

Research discussions, technical feedback, and proposed improvements are welcome across the following disciplines.

- Collective intelligence and decision theory
- Human-computer interaction
- Civic technology and community engagement
- Behavioral research and usability
- Accessibility and inclusive design
- Geospatial data visualization
- Software architecture and reliability
- Responsible artificial intelligence
- Participatory governance

### Contribution Workflow

1. Review the existing documentation.
2. Identify the problem or proposed enhancement.
3. Describe the expected behavior and intended benefit.
4. Document relevant assumptions and limitations.
5. Validate changes through appropriate testing.
6. Submit changes for review.

Read the [Contribution Guidelines](CONTRIBUTING.md) before proposing modifications.

### Security

Report vulnerabilities through the procedures outlined in [SECURITY.md](SECURITY.md).

Please avoid publishing sensitive vulnerability details in public issues.



## License

A software license has yet to be established.

The repository is available for public inspection and GitHub-based forking. Additional rights to reproduce, redistribute, or reuse the source code elsewhere have not been granted.



<div align="center">

### VESSOUL Community Atlas

*Exploring how communities can move from individual preferences toward decisions more people can support.*

**Collective Intelligence · Civic Technology · Collaborative Decision-Making**

[Website](https://ikalis.site) · [Interactive Demo](https://ikalis.site/example) · [Research](docs/RESEARCH.md) · [Methodology](docs/METHOD.md) · [VESSOUL](https://vessoul.ai)



Developed by **IKALIS**

</div>
