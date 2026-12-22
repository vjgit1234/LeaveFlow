---

description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`

**Prerequisites**: plan.md (approved, required), spec.md (approved, required), research.md, data-model.md, contracts/

**Jira Story**: [JIRA-ID] | **Approved spec SHA**: [SHA] | **Approved plan SHA**: [SHA]

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4; "Approved" = accepted by the Developer)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field below tracks workflow only; approvals.md is authoritative.

**Tests**: Tests are MANDATORY (Constitution Principle VI, §10.3.1). Every acceptance scenario needs a verification task. Domain rules need unit tests. Layer interactions need integration tests where the plan requires them. Critical user journeys need Playwright tests. The upstream "tests are optional" default does NOT apply to LeaveFlow.

**Implementation gate**: Generating this file does not authorize implementation. Implementation begins only after the Developer records task acceptance for this exact revision in approvals.md (§10.3.7).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description (→ AS/FR refs)`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- **(→ refs)**: Acceptance scenarios / functional requirements the task implements or verifies (traceability — Principle VII)
- Include exact file paths from plan.md

<!--
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  /speckit-tasks MUST replace them with actual tasks derived from the APPROVED
  spec.md and plan.md, using the real paths from plan.md's Project Structure.

  Rules:
  - Do not add tasks for behavior absent from the approved spec.
  - Every acceptance scenario (AS-x.y) must be referenced by at least one test task.
  - Every story marked CRITICAL JOURNEY must have a Playwright task.
  - If a needed task would change approved scope or design, STOP and raise it;
    do not add it silently (§4.5).
  - Tests must verify approved behavior, not implementation details (§6.5).

  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure (only if not already present)

- [ ] T001 Create project structure per plan.md
- [ ] T002 [P] Configure test tooling required by the plan (Vitest, Playwright, isolated SQLite test DB)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [ ] T003 Add Prisma schema changes and migration in prisma/ (→ data-model.md)
- [ ] T004 [P] Implement server-side authorization check for [role/action] in src/application/[file].ts
- [ ] T005 [P] Unit tests for authorization rules in tests/unit/[file].test.ts

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 - [Title] (Priority: P1) [CRITICAL JOURNEY: Yes/No]

**Goal**: [What this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1 *(mandatory)*

> Test-first is recommended but not mandated by the constitution. These tasks are required before the story is complete.

- [ ] T006 [P] [US1] Unit tests for [domain rule] in tests/unit/[name].test.ts (→ AS-1.1, FR-001)
- [ ] T007 [P] [US1] Integration test for [application ↔ data interaction] in tests/integration/[name].test.ts (→ AS-1.2)
- [ ] T008 [P] [US1] Playwright test for [critical journey] in tests/e2e/[name].spec.ts (→ AS-1.1, AS-1.2) *(required if CRITICAL JOURNEY)*

### Implementation for User Story 1

- [ ] T009 [P] [US1] Implement [domain rule] in src/domain/[file].ts (→ FR-001)
- [ ] T010 [US1] Implement data access in src/data/[file].ts
- [ ] T011 [US1] Implement [use case / server action] with input validation in src/application/[file].ts
- [ ] T012 [US1] Implement UI in src/app/[route]/ (no business rules in components — §9.2.3)

**Checkpoint**: User Story 1 functional; its tests pass

---

## Phase 4: User Story 2 - [Title] (Priority: P2) [CRITICAL JOURNEY: Yes/No]

**Goal**: [What this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 2 *(mandatory)*

- [ ] T013 [P] [US2] Unit tests for [domain rule] in tests/unit/[name].test.ts (→ AS-2.1)
- [ ] T014 [P] [US2] Integration test for [interaction] in tests/integration/[name].test.ts (→ AS-2.1)

### Implementation for User Story 2

- [ ] T015 [US2] Implement [domain rule / use case] in src/[layer]/[file].ts
- [ ] T016 [US2] Implement UI in src/app/[route]/

**Checkpoint**: User Stories 1 AND 2 work independently

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Validation & Delivery Evidence *(mandatory)*

**Purpose**: Produce the evidence required by the Definition of Done (§8) and PR rules (§12.2)

- [ ] TXXX Run `tsc --noEmit` and record the result
- [ ] TXXX Run lint and record the result
- [ ] TXXX Run Vitest unit and integration suites and record the results
- [ ] TXXX Run Playwright suite for critical journeys and record the results
- [ ] TXXX Run Next.js production build and record the result
- [ ] TXXX Validate Prisma migrations (where applicable) and record the result
- [ ] TXXX Confirm every acceptance scenario has passing verification (AS → test mapping)
- [ ] TXXX Record Developer self-review (§5.3) in the PR
- [ ] TXXX Update `specs/[###-feature-name]/pilot-log.md` (effort, rework, defects, observations; create from `.specify/templates/overrides/pilot-log-template.md` if missing)

> Report only tests actually executed and their actual outcomes (§6.3.8).

---

## Dependencies & Execution Order

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **User Stories (Phase 3+)**: Depend on Foundational; proceed in priority order (P1 → P2 → P3) unless the plan states otherwise
- **Validation (Final Phase)**: Depends on all user stories being complete

### Within Each User Story

- Tests for each acceptance scenario are required before the story is complete (test-first recommended)
- Domain → data access → application → UI
- Story complete and tests passing before moving to the next priority

### Parallel Work

- Tasks marked [P] touch different files and have no dependencies
- Only one AI agent may modify the working tree at a time (§6.2)

---

## Notes

- Tests must not be removed, weakened, or skipped to make an implementation pass (Principle VI, §6.5)
- Ticking task checkboxes is progress tracking and does not invalidate acceptance (§4.5)
- Appending tasks within approved scope (including `/speckit-converge` output) requires renewed Developer acceptance; new scope returns to the approval gates (§4.5)
- Stop and escalate when the approved spec or plan no longer supports the implementation (§4.5, §6.3)
