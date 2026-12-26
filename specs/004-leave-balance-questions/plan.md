# Implementation Plan: Leave Balance Questions

**Branch**: `004-leave-balance-questions` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

**Jira Story**: None – reason: no Jira story exists for this feature | **Change Class**: A (APR-001) | **Spec revision (approved SHA)**: `26d67c3e0f2ebcfcb24b0f78cc4c5e61dd895499` (APR-002)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

## Summary

A question box on every page answers "how many days do I have left?" in everyday language. An outside AI service only works out which leave types a question is about. LeaveFlow then reads the person's own balances and writes the answer itself, so the service never receives or produces a number. Nothing is stored.

**Recommended service**: Claude Haiku 5.5 through the Claude API, with standard retention: text is deleted within 30 days, or kept longer if flagged as a policy violation. GPT-6 Luna from OpenAI is practically equal. The comparison, its sources and a conflict-of-interest note are in [research.md](./research.md) (R1).

Details: [research.md](./research.md) (decisions R1–R9), [data-model.md](./data-model.md), [contracts/balance-questions.md](./contracts/balance-questions.md), [test-questions.md](./test-questions.md), [quickstart.md](./quickstart.md).

## Technical Context

**Application**: Next.js 16.5.3, App Router, single application (§9.2.1)

**Language**: TypeScript (strict mode — §9.2.6)

**UI Styling**: Tailwind CSS

**Storage**: SQLite via Prisma 7.10.1, read only; no schema change

**Outside service**: Claude API, model `claude-haiku-5-5`, through `@anthropic-ai/sdk` 1.25.0 (new; needs approval)

**Testing**: Vitest (unit), Vitest + isolated SQLite test DB (integration), Playwright (end-to-end), and a separate quality check with the real service (R9)

**Target Platform**: Current desktop browsers; layout usable on a phone (A-3)

**Performance Goals**: Answer visible within 5 seconds (SC-004); at most 4 of them waiting for the service (R5)

**Constraints**: Fictional users and synthetic data only; build and CI work without a key; question text is never stored or logged

**Scale/Scope**: 4 stand-in users; 300 characters per question; 5 earlier questions

## Constitution Check

*GATE: Advisory pre-assessment by /speckit-plan. The binding decision is the Technical Lead's, recorded in approvals.md against the committed plan revision, before `/speckit-tasks` runs. Assessed before research and again after design. Before research, G8, G10 and G11 could not be assessed; the other results did not change.*

| # | Gate | Constitution ref | Evidence | Pre-assessment (advisory: Meets / Gap / N/A) |
|---|---|---|---|---|
| G1 | Spec has recorded PO approval; plan references the approved SHA | Principle I, §4.3 | APR-002 at `26d67c3`; spec.md unchanged since | Meets |
| G2 | No unresolved [NEEDS CLARIFICATION] affecting this plan | Principle I, §10.3.2 | None in spec.md or in this plan | Meets |
| G3 | Stays within approved scope; no unapproved behavior | Principle III, §6.1 | Contract covers FR-001 to FR-014 only. Two readings of the spec are listed below for confirmation | Meets |
| G4 | Single Next.js app; presentation / application / domain / data-access layers separated | §9.2.1–2 | Project Structure below; `src/data` also covers the outside service (R8) | Meets |
| G5 | Business rules not embedded in UI components | §9.2.3 | Reply rules and limits in `src/domain/leave/`; the box only words replies | Meets |
| G6 | Data access via Prisma; schema changes via migrations | §9.2.4–5 | Existing Prisma query reused; no schema change | Meets |
| G7 | TypeScript strict mode maintained | §9.2.6 | `tsconfig.json` unchanged | Meets |
| G8 | Server-side authorization enforced; inputs validated at boundaries | Principle V, §9.2.7–8 | User taken from the cookie on the server; question, earlier questions and the AI's reading are all checked (contract, data model). Users are not authenticated, as the approved spec states | Meets, subject to Technical Lead review of R1, R3 and R6 |
| G9 | No secrets or real employee data; synthetic data only | Principle V | Key only in the Git-ignored `.env`; tests need none; fictional names in the question list | Meets |
| G10 | New dependencies / patterns justified and listed below | Principle III, §9.2.9 | One package and one outside service, listed below | Meets, subject to approval |
| G11 | Test strategy covers every acceptance scenario; Playwright for critical journeys | Principle VI | All 19 scenarios mapped below; every Story 1 scenario has Playwright coverage | Meets |
| G12 | No premature infrastructure or abstraction | §9.2.10 | No stored conversations, multi-provider layer or chat library | Meets |

## Test Strategy *(mandatory — Principle VI)*

**Unit** tests cover the reply rules and wording. **Integration** tests call the application layer with an isolated SQLite database. Both they and **Playwright** use a fake AI service on the same computer. The **quality check** asks the real service (R9).

| Acceptance scenario / FR | Verification method (unit / integration / Playwright / manual) | Critical journey? |
|---|---|---|
| AS-1.1 15 Annual days without requests | Integration + Playwright + quality check | Yes |
| AS-1.2 Pending request reduces the balance | Integration + Playwright | Yes |
| AS-1.3 Withdrawn request ignored | Integration + Playwright | Yes |
| AS-1.4 Half day: 14.5 | Unit (wording) + integration + Playwright | Yes |
| AS-1.5 Different wording | Playwright + quality check | Yes |
| AS-1.6 No type named: all three | Unit + Playwright + quality check | Yes |
| AS-1.7 Each person gets their own balance | Integration + Playwright | Yes |
| AS-1.8 "And sick?" | Integration (earlier question sent) + Playwright + quality check | Yes |
| AS-1.9 New request in another window | Playwright (two windows) | Yes |
| AS-1.10 Forgotten after reload or leaving | Playwright; Back button also manual | Yes |
| AS-1.11 Forgotten after switching user | Playwright | Yes |
| AS-1.12 Continues on another page | Playwright | Yes |
| AS-2.1 Unrelated question: help and balances | Unit + Playwright + quality check | No |
| AS-2.2 Not understood | Unit + integration + quality check | No |
| AS-2.3 Empty question | Integration + Playwright | No |
| AS-2.4 System problem, with and without balances | Integration + Playwright (with balances) | No |
| AS-3.1 Employee asks about someone else | Integration + Playwright + quality check | No |
| AS-3.2 Manager refused in the same way | Integration + quality check | No |
| AS-3.3 Misleading question reveals nothing | Integration (reply holds only own data) + quality check | No |
| FR-001 Box on every page | Playwright | No |
| FR-002 No, unknown or switched user | Integration | No |
| FR-003 Balance calculated for every question | Integration | No |
| FR-007 Box names the person | Playwright | No |
| FR-008 Requests unchanged after questions | Integration | No |
| FR-009 300 and 301 characters; 5 of 6 earlier questions | Integration | No |
| FR-010 Exactly what is sent; notice visible | Integration (recorded by the fake service) + Playwright | No |
| FR-011 Nothing stored or logged | Integration (log output) + code review (no write) | No |
| FR-012 Earlier answers unchanged and visible | Playwright | No |
| FR-013 Sentence form, zero, one and several types | Unit | No |
| FR-014 Timeout, error, missing key, cut-off or invalid reading | Integration | No |
| Other edge cases: unknown type, wrong statement, mixed question | Unit + quality check | No |
| SC-001 All numbers correct | Integration + Playwright | No |
| SC-002, SC-003 Agreed question list | Quality check | No |
| SC-004 Within 5 seconds | Quality check (service time) + manual walk-through (whole time) | No |
| A-3 Phone layout; A-4 button opens and closes the box | Manual; Playwright | No |

**Integration-test approach validation** (§9.1): The Vitest and isolated SQLite approach is confirmed unchanged. The fake AI service is added beside it; a trial showed that the SDK accepts one through a standard setting (R9).

**Justified test limitations**:

- CI never calls the real service, so it cannot detect that questions are understood less well. The quality check covers this, but someone must run it.
- Playwright switches off the browser feature that restores a page on Back, so the clearing step is triggered artificially there and checked by hand in the walk-through.

## Dependencies & Deviations

| Item | Type (dependency / pattern / data-model / deviation) | Justification |
|---|---|---|
| Claude API, model Claude Haiku 5.5, standard retention (R1) | New outside service, **security-sensitive** | Needed to understand everyday language. Needs an account, a key and a small running cost |
| `@anthropic-ai/sdk` 1.25.0, 8 packages in total (R4) | New dependency | Official package; time limits, errors and fixed answer format |
| AI returns a reading, never an answer (R2) | Pattern | Rules out invented numbers and leaks by design |
| Route handler `POST /balance-questions` (R6) | Pattern; exception to feature 003, R12 | A waiting question must not block other actions |
| Conversation in the root layout, tied to the user (R7) | Pattern | Continues across pages; never shown as another person's |
| `src/data` also covers outside services (R8) | Change to layer description | Keeps the existing import rule; no new top-level folder |
| Fake AI service for tests; `npm run eval:questions` (R9) | Change to test setup | CI without key or cost; SC-002 and SC-003 measurable |

**Readings of the specification to confirm** (they do not change it):

1. Help, meaning example questions and own balances, is also shown when someone asks only about another person or an unknown leave type, because FR-004 counts these as out of scope. It is not shown when a balance was answered.
2. "Vacation", "holiday" and "PTO" mean Annual leave. The Product Owner confirms this by agreeing to [test-questions.md](./test-questions.md).

## Project Structure

### Documentation (this feature)

```text
specs/004-leave-balance-questions/
├── spec.md              # Approved specification
├── plan.md              # This file
├── research.md          # Decisions R1–R9
├── data-model.md
├── test-questions.md    # List for SC-002 and SC-003; Product Owner agrees
├── quickstart.md
├── contracts/
│   └── balance-questions.md
├── checklists/
│   └── requirements.md
├── tasks.md             # Created by /speckit-tasks, not by /speckit-plan
├── approvals.md         # Human-only approval records (§4.3)
└── pilot-log.md         # Pilot observations (§11.4); created with the tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx                        # + question box
│   ├── balance-questions/route.ts        # Internal address; thin
│   └── _components/
│       ├── balance-questions.tsx         # Finds the user on the server
│       ├── balance-question-box.tsx      # Conversation in the browser
│       └── balance-reply.tsx             # Words the replies
├── application/balance-questions/
│   ├── parse-question.ts                 # Checks browser input
│   └── answer-question.ts                # Use case: steps in the contract
├── domain/leave/
│   ├── balances.ts                       # Reused; + balances of all three types
│   └── balance-questions.ts              # Limits, reading, reply rules
└── data/
    ├── question-reader.ts                # Calls the AI service, checks its reading
    └── README.md                         # + outside services

tests/
├── fake-ai-service.mjs                   # Used by integration and e2e tests
├── unit/                                 # Reply rules, wording
├── integration/                          # Use case, question reader, input
├── e2e/                                  # + question journeys; start-server.mjs changed
└── evaluation/                           # Quality check with the real service

package.json, package-lock.json           # + SDK, eval:questions
vitest.config.ts                          # + evaluation project, not run in CI
.env.example                              # + commented-out key name, no value
AGENTS.md                                 # Repository state and commands, at the end
```

**Structure Decision**: The existing layered layout is kept. The use case receives the user, the database client and the question reader as arguments, so that integration tests can call it without a running server.

## Complexity Tracking

No Constitution Check gate requires a deviation.
