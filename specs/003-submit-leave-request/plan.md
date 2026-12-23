# Implementation Plan: Submit a Leave Request

**Branch**: `003-submit-leave-request` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Jira Story**: None – reason: no Jira story exists for this feature | **Change Class**: A | **Spec revision (approved SHA)**: `958906d0a8e209bf413eb504e431f09d866d570d` (APR-002)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

## Summary

Stand-in users can submit, list, change and withdraw their own leave requests, and the manager can view the employees' requests without reasons. Leave rules are pure functions in the domain layer. Application-layer operations identify the user, check permission, validate input, and apply the rules inside one database transaction. Pages are server-rendered, with a small client-side form. One new table, `LeaveRequest`, and no new dependencies.

Details: [research.md](./research.md) (decisions R1–R15), [data-model.md](./data-model.md), [contracts/leave-requests.md](./contracts/leave-requests.md), [quickstart.md](./quickstart.md).

## Technical Context

**Application**: Next.js 16.5.3, App Router, single application (§9.2.1)

**Language**: TypeScript (strict mode — §9.2.6)

**UI Styling**: Tailwind CSS

**Storage**: SQLite via Prisma 7.10.1; schema changes through Prisma migrations (§9.2.4–5)

**Testing**: Vitest (unit), Vitest + isolated SQLite test DB (integration), Playwright (end-to-end)

**Target Platform**: Current desktop browsers; layout usable on a phone (A-3)

**Performance Goals**: The result of a submission is shown within 2 seconds in normal pilot use (SC-004)

**Constraints**: Fictional users and synthetic data only; one server process; "today" is the date in US Eastern time

**Scale/Scope**: 4 stand-in users, 5 pages, at most tens of requests per user

## Constitution Check

*GATE: Advisory pre-assessment by /speckit-plan. The binding decision is the Technical Lead's, recorded in approvals.md against the committed plan revision, before `/speckit-tasks` runs. Assessed before research and again after design; the results were the same except for G8 and G11, which could only be assessed after design.*

| # | Gate | Constitution ref | Evidence | Pre-assessment (advisory: Meets / Gap / N/A) |
|---|---|---|---|---|
| G1 | Spec has recorded PO approval; plan references the approved SHA | Principle I, §4.3 | APR-002 at `958906d`; spec.md unchanged since | Meets |
| G2 | No unresolved [NEEDS CLARIFICATION] affecting this plan | Principle I, §10.3.2 | None in spec.md or in this plan | Meets |
| G3 | Stays within approved scope; no unapproved behavior | Principle III, §6.1 | Contract covers FR-001 to FR-021 only. R2 (refusing a form after the user was switched) protects FR-001 and needs Technical Lead attention | Meets |
| G4 | Single Next.js app; presentation / application / domain / data-access layers separated | §9.2.1–2 | Project Structure below; lint blocks `src/app` from importing `src/data` | Meets |
| G5 | Business rules not embedded in UI components | §9.2.3 | Rules only in `src/domain/leave/`; the form calls the domain function (R7) | Meets |
| G6 | Data access via Prisma; schema changes via migrations | §9.2.4–5 | One table through one migration (R15) | Meets |
| G7 | TypeScript strict mode maintained | §9.2.6 | `tsconfig.json` unchanged | Meets |
| G8 | Server-side authorization enforced; inputs validated at boundaries | Principle V, §9.2.7–8 | Every operation finds the user and checks permission on the server (contract); parsing in R11. Users are not authenticated (R1), as the approved spec states | Meets, subject to Technical Lead review of R1 |
| G9 | No secrets or real employee data; synthetic data only | Principle V | Fictional users in code; no secrets added; reasons are not logged | Meets |
| G10 | New dependencies / patterns justified and listed below | Principle III, §9.2.9 | No new dependencies; patterns listed below | Meets |
| G11 | Test strategy covers every acceptance scenario; Playwright for critical journeys | Principle VI | All 46 scenarios mapped below; Story 1 has Playwright coverage | Meets |
| G12 | No premature infrastructure or abstraction | §9.2.10 | No user or balance tables, API, caching or validation library (R3, R11, R12) | Meets |

## Test Strategy *(mandatory — Principle VI)*

**Unit** tests cover domain rules with a fixed "today". **Integration** tests call the application layer against an isolated SQLite database. **Playwright** covers the critical journey and behavior that exists only in the browser.

| Acceptance scenario / FR | Verification method (unit / integration / Playwright / manual) | Critical journey? |
|---|---|---|
| AS-1.1 Valid request recorded and confirmed | Integration + Playwright | Yes |
| AS-1.2 Confirmation shows type, dates, status | Playwright | Yes |
| AS-1.3 Recorded for the right employee | Integration + Playwright | Yes |
| AS-1.4 Friday to Tuesday = 3 days | Unit + Playwright (shown before submitting) | Yes |
| AS-1.5 Week with a holiday = 4 days | Unit + Playwright | Yes |
| AS-1.6 Half day = 0.5 | Unit + Playwright | Yes |
| AS-1.7 Holiday observed on Monday 5 July 2027 | Unit + Playwright | Yes |
| AS-1.8 Sick leave from 7 days ago | Unit + integration + Playwright | Yes |
| AS-1.9 Empty reason accepted | Integration + Playwright | Yes |
| AS-1.10 No half day over several dates | Unit (rule) + Playwright (form) | Yes |
| AS-2.1 Missing detail identified | Integration | No |
| AS-2.2 End before start | Unit + integration | No |
| AS-2.3 Entries kept after refusal | Playwright | No |
| AS-2.4 Corrected request recorded | Playwright | No |
| AS-2.5 16 of 15 days refused | Unit + integration | No |
| AS-2.6 Exactly 15 days accepted | Unit + integration | No |
| AS-2.7 Pending requests reduce balance | Integration | No |
| AS-2.8 Balances separate per type | Integration | No |
| AS-2.9 Annual or Unpaid from yesterday refused | Unit | No |
| AS-2.10 Sick from 8 days ago refused | Unit | No |
| AS-2.11 Overlap refused and identified | Unit + integration | No |
| AS-2.12 Withdrawn request ignored | Integration | No |
| AS-2.13 No countable days refused | Unit | No |
| AS-2.14 More than 12 months ahead refused | Unit | No |
| AS-2.15 Reason over 500 characters refused | Integration | No |
| AS-2.16 Morning and afternoon share a date | Unit + integration | No |
| AS-2.17 Same half or full day overlaps | Unit | No |
| AS-2.18 One day with 0.5 available refused | Unit | No |
| AS-3.1 Own list shows all details | Integration + Playwright | No |
| AS-3.2 Other employees' requests hidden | Integration | No |
| AS-3.3 Empty list message | Playwright | No |
| AS-4.1 Change keeps one Pending request | Integration + Playwright | No |
| AS-4.2 Refused change leaves original | Integration | No |
| AS-4.3 Withdrawn stays listed; days returned | Integration + Playwright | No |
| AS-4.4 Declined withdrawal changes nothing | Playwright | No |
| AS-4.5 Another employee's request protected | Integration | No |
| AS-4.6 Withdraw after start date | Integration | No |
| AS-4.7 Withdrawn cannot be changed | Integration | No |
| AS-4.8 Own days not counted when changing | Integration | No |
| AS-4.9 Started request keeps its start date | Unit + integration | No |
| AS-4.10 Past Sick to Annual refused | Unit + integration | No |
| AS-4.11 Outdated version refused | Integration + Playwright | No |
| AS-5.1 Manager sees employees' requests | Integration + Playwright | No |
| AS-5.2 Reason never revealed | Integration (query and view) + Playwright | No |
| AS-5.3 Manager cannot change or withdraw | Integration | No |
| AS-5.4 Employee refused | Integration + Playwright | No |
| FR-001 No, unknown or switched user | Integration | No |
| FR-005 "Today" in US Eastern time; 29 February | Unit | No |
| FR-006 All 11 holidays and weekend rules | Unit | No |
| FR-008, FR-012 Simultaneous and duplicate submissions | Integration | No |
| FR-013 Failure to save leaves nothing behind | Integration | No |
| SC-001 Under 2 minutes; A-3 phone layout | Manual walk-through | No |
| SC-004 Result within 2 seconds | Playwright (time from submit to confirmation) | No |

**Integration-test approach validation** (§9.1): The Vitest and isolated SQLite approach is confirmed for this feature. A trial applied a real migration through the existing helper and ran concurrent transactions against it (R8, R15). This addresses condition D12 from the scaffold chore; it is rechecked with the actual migration.

**Justified test limitations**: SC-001 is checked by hand, because time to complete depends on a person. All other scenarios are automated.

## Dependencies & Deviations

| Item | Type (dependency / pattern / data-model / deviation) | Justification |
|---|---|---|
| Stand-in user cookie without authentication (R1) | Pattern, **security-sensitive** | Required by the approved spec. Suitable for fictional data only |
| Refusing a form after the user was switched (R2) | Pattern | Stops requests being recorded for the wrong person |
| `LeaveRequest` table; users and balances in code (R3) | Data model | Simplest design for fixed values; the sign-in feature will need a migration |
| Dates stored as text; days stored as half-day units (R4, R6) | Data model | Avoids time zone shifts and fractions |
| Rules applied inside one transaction, with a version number (R8, R10) | Pattern | Prevents overlaps, exceeded balances and lost changes |
| Server actions and request-time rendering; no API (R12) | Pattern | Standard Next.js approach |
| Database client created on first use (R13) | Change to existing code | Without it, the CI build fails |
| Playwright starts its own server and temporary database, one test at a time (R14) | Change to test setup | Protects the development database and works in CI |

New dependencies: none.

## Project Structure

### Documentation (this feature)

```text
specs/003-submit-leave-request/
├── spec.md              # Approved specification
├── plan.md              # This file
├── research.md          # Decisions R1–R15
├── data-model.md
├── quickstart.md
├── contracts/
│   └── leave-requests.md
├── checklists/
│   └── requirements.md
├── tasks.md             # Created by /speckit-tasks, not by /speckit-plan
├── approvals.md         # Human-only approval records (§4.3)
└── pilot-log.md         # Pilot observations (§11.4); created with the tasks
```

### Source Code (repository root)

```text
prisma/
├── schema.prisma                    # + LeaveRequest and its enums
└── migrations/                      # + first migration

src/
├── app/
│   ├── layout.tsx                   # + stand-in user menu and navigation
│   ├── page.tsx                     # Links replace the scaffold text
│   ├── requests/
│   │   ├── page.tsx                 # Own requests
│   │   ├── new/page.tsx
│   │   ├── [id]/edit/page.tsx
│   │   └── _components/             # Request form, withdraw control, messages
│   └── team-requests/page.tsx       # Manager view
├── application/
│   ├── stand-in-users.ts            # Fictional users; choose and find current
│   └── leave-requests/              # Server actions, use cases, input parsing, views
├── domain/leave/
│   ├── calendar-date.ts             # Date arithmetic; today in US Eastern time
│   ├── federal-holidays.ts
│   ├── leave-days.ts                # Half days used
│   ├── balances.ts
│   └── request-rules.ts             # All rules; returns typed problems
└── data/
    ├── prisma.ts                    # Client created on first use
    └── leave-requests.ts            # Queries and transactional writes

tests/
├── unit/                            # Domain rules
├── integration/                     # Application layer with isolated SQLite
└── e2e/                             # Story journeys; server start script

playwright.config.ts                 # Own server and temporary database
```

**Structure Decision**: The existing layered layout (scaffold decision D11) is kept. Server actions are thin: they read the cookie and the form, then call use cases that take the current user and "today" as arguments. Integration tests can therefore call the use cases without a running server.

## Complexity Tracking

No Constitution Check gate requires a deviation.
