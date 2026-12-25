---

description: "Tasks for leave balance questions"
---

# Tasks: Leave Balance Questions

**Input**: Design documents from `/specs/004-leave-balance-questions/`

**Prerequisites**: plan.md (approved), spec.md (approved), research.md, data-model.md, contracts/balance-questions.md, test-questions.md (agreed, APR-004), quickstart.md

**Jira Story**: None – reason: no Jira story exists for this feature | **Approved spec SHA**: `26d67c3e0f2ebcfcb24b0f78cc4c5e61dd895499` (APR-002) | **Approved plan SHA**: `ae4b07634338e1832025386585087aed2ba85576` (APR-003, with a condition added by APR-005)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4; "Approved" = accepted by the Developer)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

**Tests**: Mandatory (Constitution Principle VI, §10.3.1).

**Implementation gate**: Generating this file does not authorize implementation. Implementation begins only after the Developer records task acceptance for this exact revision in approvals.md (§10.3.7).

**Condition of APR-005**: A monthly spend limit of $5 must be set on the LeaveFlow workspace in the Claude Console before the first call to the real AI service. Only T036 to T038 call it, and T035 comes first.

## Format: `[ID] [P?] [Story] Description (→ AS/FR refs)`

- **[P]**: Different files and no dependency on an unfinished task in the same group
- **[Story]**: The user story that the task belongs to
- **(→ refs)**: Scenarios, requirements or research decisions (R) implemented or verified
- Until T036, nothing calls the real AI service. All data is fictional.
- "Shapes" and "reply rules" mean those in data-model.md. The contract is contracts/balance-questions.md.

---

## Phase 1: Setup

**Purpose**: Add the approved dependency and a replacement for the outside service

- [ ] T001 Add `@anthropic-ai/sdk` pinned to 1.25.0 to package.json and package-lock.json, and run `npm audit` (→ R4)
- [ ] T002 [P] Add a commented-out `ANTHROPIC_API_KEY` line without a value to .env.example, with a note that the key belongs only in `.env` (→ R8)
- [ ] T003 [P] Create the fake AI service in tests/fake-ai-service.mjs: listens on a free local port, answers in the format of the Messages API from a scripted function, records every request, and can fail, stay silent, decline, or return a cut-off or invalid reading (→ R9)
- [ ] T004 Change tests/e2e/start-server.mjs to start the fake service with scripted readings for the questions used in tests/e2e/, and pass its address and a dummy key to the application, so that settings in a local `.env` are never used. A question without a scripted reading is answered with an error (→ R9)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Question limits, reply rules, the AI reading, and the checked route from browser to reply

### Tests

- [ ] T005 [P] Unit tests for the reply rules in tests/unit/balance-questions.test.ts: each row of the reply rules, several types, a mixed question, an unknown leave type, and nothing set (→ AS-1.6, AS-2.1, AS-2.2, AS-3.1, FR-004, FR-005)
- [ ] T006 [P] Integration tests for the question reader in tests/integration/question-reader.test.ts with the fake service: the exact content sent, with no name, user ID, role, balance, answer, request or reason; capitalization and duplicates; unknown value, missing field, cut-off result, declined question, server error, time limit without retry, and missing key (→ FR-010, FR-014, R3, R5)
- [ ] T007 [P] Integration tests for input and identity in tests/integration/answer-question.test.ts: 300 characters accepted and 301 refused; empty or only spaces; 6 earlier questions, of which the last 5 are used; malformed request; no user, unknown user and switched user. Nothing is sent to the AI service in any refused case (→ AS-2.3, FR-002, FR-006, FR-009)

### Implementation

- [ ] T008 [P] Return the balances of all three leave types from pending requests in src/domain/leave/balances.ts, using the existing `availableHalfDays` (→ FR-003)
- [ ] T009 Implement the question limits, the reading type and the reply rules in src/domain/leave/balance-questions.ts, following data-model.md `Reading.ownBalanceTypes`, `Reading.asksUnknownLeaveType`, `Reading.asksAboutOtherPerson` and `Reading.asksSomethingElse` (→ FR-004, FR-005)
- [ ] T010 Implement the question reader in src/data/question-reader.ts: client created on first use, SDK logging off, model `claude-haiku-5-5`, low effort, 1,024 output tokens, 4 seconds, no retry; fixed instruction; questions sent as JSON data; result checked against data-model.md `Reading.ownBalanceTypes`, `Reading.asksUnknownLeaveType`, `Reading.asksAboutOtherPerson` and `Reading.asksSomethingElse`. Describe outside services in src/data/README.md (→ FR-010, R1–R5, R8)
- [ ] T011 [P] Implement input checking in src/application/balance-questions/parse-question.ts, following data-model.md `Question.question`, `Question.earlierQuestions` and `Question.boxUserId` (→ FR-009)
- [ ] T012 Implement the use case in src/application/balance-questions/answer-question.ts in the order of steps 1 to 6 in the contract, receiving the user, the database client and the question reader as arguments. Log only the kind and status code of an error (→ FR-002, FR-003, FR-006, FR-011, FR-014)
- [ ] T013 Read the Next.js guide on route handlers in node_modules/next/dist/docs/, then implement the thin internal address `POST /balance-questions` in src/app/balance-questions/route.ts, which finds the current user from the cookie and calls the use case (→ FR-002, R6)

**Checkpoint**: T005 to T007 pass

---

## Phase 3: User Story 1 - Ask about my leave balance (Priority: P1) [CRITICAL JOURNEY: Yes]

**Goal**: A person asks for their balance in their own words, on any page, and gets the correct number of days

**Independent Test**: As a stand-in user with known requests, ask for each leave type in several wordings; every answer states the correct number

### Tests for User Story 1 *(mandatory)*

- [ ] T014 [P] [US1] Integration tests in tests/integration/answer-question-balances.test.ts: no requests, Pending, Withdrawn and half-day requests; two people with different requests; a request submitted between two questions; earlier question passed on for a follow-up; all three types; requests unchanged afterwards; question text absent from log output, also after an error (→ AS-1.1, AS-1.2, AS-1.3, AS-1.4, AS-1.6, AS-1.7, AS-1.8, AS-1.9, FR-003, FR-008, FR-011, SC-001)
- [ ] T015 [P] [US1] Unit tests for the answer sentence in tests/unit/balance-reply.test.ts: one, several and all types; half day, one day and none left (→ AS-1.4, FR-013)
- [ ] T016 [US1] Playwright tests for the numbers in tests/e2e/balance-questions.spec.ts: the balance without requests, with a 10-day Pending request, after withdrawing it, and with one morning; different wording; no type named; a second person; "And sick?" (→ AS-1.1, AS-1.2, AS-1.3, AS-1.4, AS-1.5, AS-1.6, AS-1.7, AS-1.8, SC-001)
- [ ] T017 [US1] Playwright tests for the conversation in tests/e2e/balance-questions.spec.ts: a request submitted in a second window, then "And now?", with the earlier answer unchanged; reload; leaving and coming back; the page-restore event, triggered artificially; switching user; following a link and asking a follow-up; button, notice and person's name on every page; no input without a chosen user; switching in another window; switching while a slow answer is awaited, which must never appear for the new person; LeaveFlow not reachable (→ AS-1.9, AS-1.10, AS-1.11, AS-1.12, FR-001, FR-002, FR-007, FR-010, FR-012, FR-014, A-4)

> Only employee-1 may record requests in T016 and T017. Every test withdraws them at the end and withdraws leftovers at the start, and uses `fridayWithoutHolidays` numbers from 14 on, because the later test files share the database and expect the other people to have none.

### Implementation for User Story 1

- [ ] T018 [US1] Implement the replies in src/app/_components/balance-reply.tsx: the answer sentence, and short texts for every other kind of reply in the contract (→ FR-013)
- [ ] T019 [US1] Read the Next.js guides on layouts and preserving UI state in node_modules/next/dist/docs/, then implement the box in src/app/_components/balance-question-box.tsx: open and close button; notice; person's name; conversation in order, announced to screen readers; input disabled while waiting; sends the box's user and only the 5 most recent earlier questions; ignores an answer that arrives after the person changed; shows a system problem without numbers, and allows asking again, when LeaveFlow cannot be reached or its reply is unusable; cleared when the page is left or restored, and when the server reports a switched user. Usable at phone width (→ FR-001, FR-007, FR-009, FR-010, FR-012, FR-014, R7, A-3, A-4)
- [ ] T020 [US1] Implement src/app/_components/balance-questions.tsx, which finds the current user on the server, ties the box to that user, and asks to choose a person if there is none. Add it to src/app/layout.tsx outside the `main` element, inside `<Suspense>` (→ FR-001, FR-002, FR-007, R7)

**Checkpoint**: Story 1 works; T014 to T017 pass, and the existing end-to-end tests still pass

---

## Phase 4: User Story 2 - Understand when a question cannot be answered (Priority: P2) [CRITICAL JOURNEY: No]

**Goal**: LeaveFlow says when it cannot answer, and helps instead of guessing

**Independent Test**: Ask unclear and unrelated questions; no balance is invented, and example questions and own balances are shown

### Tests for User Story 2 *(mandatory)*

- [ ] T021 [P] [US2] Integration tests in tests/integration/answer-question-problems.test.ts: out of scope, not understood and declined questions return own balances apart from an answer; each failure in T006 returns a system problem with own balances; unreadable balances return no numbers and send nothing; no internal details in any reply (→ AS-2.1, AS-2.2, AS-2.4, FR-005, FR-014)
- [ ] T022 [P] [US2] Unit tests in tests/unit/balance-reply.test.ts for the notes on a mixed question and an unknown leave type, and for help not being shown with an answer (→ FR-005, edge cases)
- [ ] T023 [US2] Playwright tests in tests/e2e/balance-questions-help.spec.ts: weather question with example questions and three balances; not understood; empty question; 301 characters; system problem with three balances (→ AS-2.1, AS-2.2, AS-2.3, AS-2.4, FR-009)

### Implementation for User Story 2

- [ ] T024 [US2] Add the help to src/app/_components/balance-reply.tsx: example questions and own balances, visibly apart from the answer, for every reply that the contract says contains own balances (→ FR-005, FR-014)
- [ ] T025 [US2] Show messages for an empty and a too long question in src/app/_components/balance-question-box.tsx, keeping what was typed and not adding the question to the conversation (→ AS-2.3, FR-009)

**Checkpoint**: Stories 1 and 2 work

---

## Phase 5: User Story 3 - Keep other people's balances private (Priority: P2) [CRITICAL JOURNEY: No]

**Goal**: Questions about other people are refused, whoever asks

**Independent Test**: As an employee and as the manager, ask about another person's balance in several wordings; nothing about it is revealed

The protection itself is built in Phase 2: only the current user's balances are ever read. This phase words the refusal and proves the protection.

### Tests for User Story 3 *(mandatory)*

- [ ] T026 [P] [US3] Integration tests in tests/integration/answer-question-privacy.test.ts, with another person whose balances differ: employee and manager are refused alike; a misleading question, combined with every possible reading, never returns anything but the asking person's own balances (→ AS-3.1, AS-3.2, AS-3.3, FR-006)
- [ ] T027 [US3] Playwright test in tests/e2e/balance-questions-help.spec.ts: employee-1, who has a Pending request, and the manager, who has none, ask about each other, are refused, and see only their own, different balances. The clean-up rules of T016 and T017 apply (→ AS-3.1, AS-3.2)

### Implementation for User Story 3

- [ ] T028 [US3] Complete the wording for questions about another person, alone and mixed with an own balance, in src/app/_components/balance-reply.tsx (→ AS-3.1, FR-005)

**Checkpoint**: All stories work

---

## Phase 6: Validation & Delivery Evidence *(mandatory)*

### Checks without the real AI service

- [ ] T029 Create the quality check in tests/evaluation/, an `evaluation` project in vitest.config.ts and the script `eval:questions` in package.json. It reads test-questions.md, runs the list 3 times, applies the pass rules written there, and reports SC-002, SC-003, answer times and token use, with the very first call of a run reported separately. It is not part of CI. Try it against the fake service only (→ R9)
- [ ] T030 [P] Run `npm run typecheck`, `npm run lint` and `npm run format:check`, and record the results
- [ ] T031 [P] Run `npm run test:unit` and `npm run test:integration`, and record the results
- [ ] T032 [P] Run `npm run db:validate` and `npm audit`, confirm that prisma/ is unchanged, and record the results
- [ ] T033 Run `npm run test:e2e` with no key set, and record the result (→ Story 1 critical journey)
- [ ] T034 Run `npm run build` in a clean clone with no `.env` file and no key, and record the result (→ R8)

### Checks with the real AI service

- [ ] T035 **(human)** Technical Lead: in the Claude Console, create the LeaveFlow workspace, set its monthly spend limit to $5, and confirm this to the agent. Then give the application access to that workspace as described in quickstart.md, without sharing any key (→ APR-005)
- [ ] T036 Run `npm run eval:questions` and record the results in specs/004-leave-balance-questions/pilot-log.md. If a target is missed, report it and stop for a Technical Lead decision; do not change the question list or the targets (→ SC-002, SC-003, SC-004, AS-1.1, AS-1.5, AS-1.6, AS-1.8, AS-2.1, AS-2.2, AS-3.1, AS-3.2, AS-3.3)
- [ ] T037 Prepare the manual walk-through in quickstart.md for the Developer by checking each step against the running application
- [ ] T038 **(human)** Developer: carry out the walk-through in quickstart.md, including the Back button, phone width and answer time, and record the results in specs/004-leave-balance-questions/pilot-log.md (→ AS-1.10, SC-004, A-3)

### Delivery

- [ ] T039 Update the repository state, layout, commands and setup in AGENTS.md: the feature, outside services in `src/data/`, `npm run eval:questions` and the optional key
- [ ] T040 Confirm that all 19 acceptance scenarios have a passing test, and draft the pull request text with the scenario-to-test mapping, all recorded results, and the known limits in research.md
- [ ] T041 **(human)** Record `Self-review – Developer` (§5.3) in the pull request, including that no question text is stored or logged (→ FR-011)
- [ ] T042 Update the facts in specs/004-leave-balance-questions/pilot-log.md; the Developer adds effort, ratings and judgments

> If code or configuration changes after T030 to T034, including changes that follow from T036 or T038, run T030 to T034 again and record the new results.
>
> Report only tests actually executed and their actual outcomes (§6.3.8). Results go into pilot-log.md and the pull request. quickstart.md stays unchanged, because it is part of the approved plan (APR-003).

---

## Dependencies & Execution Order

```text
Setup -> Foundational -> US1 -> US2 -> US3 -> Validation
```

- **Setup**: T004 needs T003.
- **Foundational** blocks every story. T006 needs T001 and T003. T009 before T010; T010 and T011 before T012; T012 before T013.
- **US1** needs Foundational: T018, then T019, then T020.
- **US2** and **US3** need the box from US1. US3 follows US2, because both change balance-reply.tsx and T027 checks the help from T024.
- **Validation**: T029 needs all stories; T030 to T034 need T029. T035 before T036 to T038. T041 and T042 come last.
- **Delivery**: all three stories go into one pull request.

### Parallel opportunities

One agent works in the tree at a time (§6.2). [P] therefore marks tasks that can be done in any order within their group, or run together by tools:

- Setup: T002 with T003
- Foundational: T005, T006 and T007; T008 and T011
- US1: T014 with T015
- US2: T021 with T022
- Validation: T030, T031 and T032

### Within each story

Tests are written with the story and must pass before it is complete. Order: domain, data access, application, pages.

## Notes

- Nothing is built for storing questions (FR-011) or for changing requests (FR-008); T014 and T041 confirm this
- Tests must not be removed, weakened or skipped to make an implementation pass (Principle VI, §6.5)
- Ticking task checkboxes is progress tracking and does not invalidate acceptance (§4.5)
- Adding tasks needs renewed Developer acceptance; new scope returns to the approval gates (§4.5)
- Stop and escalate when the approved spec or plan no longer supports the implementation (§4.5, §6.3)
