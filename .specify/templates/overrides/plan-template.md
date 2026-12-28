# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [spec.md](./spec.md)

**Jira Story**: [JIRA-ID] | **Change Class**: [A/B] | **Spec revision (approved SHA)**: [SHA]

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field below tracks workflow only; approvals.md is authoritative.

**Note**: This template is filled in by the `/speckit-plan` command.

<!--
  LEAVEFLOW CONSTITUTION RULES FOR THIS PLAN:
  - Planning may begin only after the spec has a recorded Product Owner approval
    in approvals.md (Principle I). Reference the approved spec SHA above.
  - The Constitution Check is a HUMAN Technical Lead decision (§10.3.5).
    /speckit-plan pre-assesses every gate, before and after design, as advisory
    evidence. The Technical Lead then records ONE decision covering all gates
    for the completed plan in approvals.md, before task generation. AI agents
    must not record gate decisions.
  - research.md assumptions and Complexity Tracking entries are proposals until
    accepted by the Technical Lead (§9.3).
  - Do not introduce dependencies or architectural patterns beyond §9 without
    listing them under "Dependencies & Deviations" for Technical Lead approval.
-->

## Summary

[Primary requirement from the approved spec + technical approach]

## Technical Context

<!-- Defaults are the approved LeaveFlow profile (Constitution §9.1). Any change requires Technical Lead approval. -->

**Application**: Next.js (single application — §9.2.1) [version / router: NEEDS CLARIFICATION until fixed by Technical Lead]

**Language**: TypeScript (strict mode — §9.2.6)

**UI Styling**: Tailwind CSS

**Storage**: SQLite via Prisma; schema changes through Prisma migrations (§9.2.4–5)

**Testing**: Vitest (unit), Vitest + isolated SQLite test DB (integration — §9.1, validate per plan), Playwright (end-to-end)

**Target Platform**: [e.g., modern desktop browsers]

**Performance Goals**: [domain-specific or NEEDS CLARIFICATION]

**Constraints**: [domain-specific or NEEDS CLARIFICATION]

**Scale/Scope**: [domain-specific or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Pre-assessed by /speckit-plan before Phase 0 and re-assessed after Phase 1 design (advisory only). The binding decision is the Technical Lead's, recorded in approvals.md against the completed plan revision, before `/speckit-tasks` runs. A pre-assessment of "Gap" must be resolved or listed under Dependencies & Deviations.*

| # | Gate | Constitution ref | Evidence | Pre-assessment (advisory: Meets / Gap / N/A) |
|---|---|---|---|---|
| G1 | Spec has recorded PO approval; plan references the approved SHA | Principle I, §4.3 | | |
| G2 | No unresolved [NEEDS CLARIFICATION] affecting this plan | Principle I, §10.3.2 | | |
| G3 | Stays within approved scope; no unapproved behavior | Principle III, §6.1 | | |
| G4 | Single Next.js app; presentation / application / domain / data-access layers separated | §9.2.1–2 | | |
| G5 | Business rules not embedded in UI components | §9.2.3 | | |
| G6 | Data access via Prisma; schema changes via migrations | §9.2.4–5 | | |
| G7 | TypeScript strict mode maintained | §9.2.6 | | |
| G8 | Server-side authorization enforced; inputs validated at boundaries | Principle V, §9.2.7–8 | | |
| G9 | No secrets or real employee data; synthetic data only | Principle V | | |
| G10 | New dependencies / patterns justified and listed below | Principle III, §9.2.9 | | |
| G11 | Test strategy covers every acceptance scenario; Playwright for critical journeys | Principle VI | | |
| G12 | No premature infrastructure or abstraction | §9.2.10 | | |
| G13 | Integration architecture followed: shared application layer, channel rules, sign-in before MCP, confirmation, consent, limits on leave data sent to AI providers | §9.5 | | |

## Test Strategy *(mandatory — Principle VI)*

| Acceptance scenario / FR | Verification method (unit / integration / Playwright / manual) | Critical journey? |
|---|---|---|
| AS-1.1 | | |

**Integration-test approach validation** (§9.1): [Confirm or adjust the Vitest + isolated SQLite approach for this feature]

**Justified test limitations**: [None, or limitation + rationale for human acceptance]

## Dependencies & Deviations

<!-- Proposals until accepted by the Technical Lead in approvals.md (§9.3). -->

| Item | Type (dependency / pattern / data-model / deviation) | Justification |
|---|---|---|
| [None] | | |

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── spec.md              # Approved specification
├── plan.md              # This file (/speckit-plan)
├── research.md          # Phase 0 output (/speckit-plan)
├── data-model.md        # Phase 1 output (/speckit-plan)
├── quickstart.md        # Phase 1 output (/speckit-plan)
├── contracts/           # Phase 1 output (/speckit-plan)
├── tasks.md             # Phase 2 output (/speckit-tasks — NOT created by /speckit-plan)
├── approvals.md         # Human-only approval records (§4.3)
└── pilot-log.md         # Pilot observations, rework, effort, defects (§11.4)
```

### Source Code (repository root)

<!--
  Replace with the concrete layout for this feature. It must show the layer
  separation required by §9.2.2. The illustrative layout below is NOT an approved
  standard until the Technical Lead accepts it in an approved plan.
-->

```text
prisma/
├── schema.prisma
└── migrations/

src/
├── app/            # Presentation: Next.js routes, pages, UI components
├── application/    # Use cases / server actions orchestrating domain logic
├── domain/         # Business rules (framework-independent, unit-tested)
└── data/           # Prisma data-access

tests/
├── unit/           # Vitest
├── integration/    # Vitest + isolated SQLite test DB
└── e2e/            # Playwright
```

**Structure Decision**: [Document the selected structure and reference the real directories]

## Complexity Tracking

> **Fill ONLY if a Constitution Check gate requires a justified deviation. Entries are proposals until accepted by the Technical Lead in approvals.md (§9.3).**

| Deviation | Why needed | Simpler alternative rejected because |
|---|---|---|
| | | |
