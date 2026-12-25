---

description: "Tasks for submitting a leave request"
---

# Tasks: Submit a Leave Request

**Input**: Design documents from `/specs/003-submit-leave-request/`

**Prerequisites**: plan.md (approved), spec.md (approved), research.md, data-model.md, contracts/leave-requests.md, quickstart.md

**Jira Story**: None – reason: no Jira story exists for this feature | **Approved spec SHA**: `958906d0a8e209bf413eb504e431f09d866d570d` (APR-002) | **Approved plan SHA**: `22888529073fb6cbbbf8fe47803623ce1f313864` (APR-005, supersedes APR-003)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4; "Approved" = accepted by the Developer)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

**Tests**: Mandatory (Constitution Principle VI, §10.3.1).

**Implementation gate**: Generating this file does not authorize implementation. Implementation begins only after the Developer records task acceptance for this exact revision in approvals.md (§10.3.7).

## Format: `[ID] [P?] [Story] Description (→ AS/FR refs)`

- **[P]**: Different files and no dependency on an unfinished task in the same group
- **[Story]**: The user story that the task belongs to
- **(→ refs)**: Scenarios, requirements or research decisions (R) implemented or verified
- Domain tests use a fixed "today". Integration tests pass the current user and "today" to the use cases as arguments. All data is fictional.

---

## Phase 1: Setup

**Purpose**: Prepare the existing scaffold for a feature that uses the database

- [X] T001 [P] Change src/data/prisma.ts to create the client on first use through an exported function, and update src/data/README.md to match. Confirm that `npm run build` passes with no `DATABASE_URL` once a page uses the database (final confirmation in T060) (→ R13)
- [X] T002 [P] Add tests/e2e/start-server.mjs, which creates a temporary SQLite database, applies the migrations, starts the application on the given port with `DATABASE_URL` set, and removes the database when stopped. Change playwright.config.ts to use it, never reuse a running server, and run one test at a time (→ R14)
- [X] T003 [P] Create specs/003-submit-leave-request/pilot-log.md from .specify/templates/overrides/pilot-log-template.md with factual entries only, leaving effort, ratings and judgments for the Developer (→ §11.4)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data model, date rules and stand-in users needed by every story

### Tests

- [X] T004 [P] Unit tests for calendar dates in tests/unit/calendar-date.test.ts: rejecting dates that do not exist, day arithmetic across month and year ends and 29 February, the same date next year (28 February from 29 February), and "today" in US Eastern time on both sides of midnight and of daylight saving changes (→ FR-005, R4)
- [X] T005 [P] Unit tests for holidays in tests/unit/federal-holidays.test.ts: all 11 holidays in at least two years, Saturday and Sunday observance, and New Year's Day observed on 31 December (→ FR-006, R5)
- [X] T006 [P] Unit tests for days used in tests/unit/leave-days.test.ts: Friday to Tuesday = 3 days; a week with a holiday = 4; a morning or afternoon = 0.5; 5–9 July 2027 = 4; weekend or holiday only = 0; a range ending in the year 9999 finishes quickly (→ AS-1.4, AS-1.5, AS-1.6, AS-1.7, FR-006, R6)
- [X] T007 [P] Integration tests for the current stand-in user in tests/integration/stand-in-users.test.ts: a known ID gives the user with the role from the list; a missing or unknown ID gives no user; there are three employees and one manager (→ FR-001, R1)

### Implementation

- [X] T008 Add the `LeaveRequest` model and its enums to prisma/schema.prisma and create the first migration in prisma/migrations/ with `prisma migrate dev`. Follow data-model.md for `LeaveRequest.id`, `LeaveRequest.employeeId`, `LeaveRequest.leaveType`, `LeaveRequest.startDate`, `LeaveRequest.endDate`, `LeaveRequest.dayPart`, `LeaveRequest.halfDaysUsed`, `LeaveRequest.reason`, `LeaveRequest.status`, `LeaveRequest.version`, `LeaveRequest.submittedAt` and `LeaveRequest.updatedAt` (→ R3, R4, R6, R15)
- [X] T009 [P] Implement calendar dates and US Eastern "today" in src/domain/leave/calendar-date.ts (→ FR-005, R4)
- [X] T010 Implement the 11 federal holidays and observed days in src/domain/leave/federal-holidays.ts (→ FR-006, R5)
- [X] T011 Implement half days used, calculated arithmetically, in src/domain/leave/leave-days.ts (→ FR-003, FR-006, R6)
- [X] T012 [P] Implement the four fictional users, the lookup of the current user, and the "choose stand-in user" server action with its cookie in src/application/stand-in-users.ts, splitting the action into src/application/stand-in-user-actions.ts (→ FR-001, R1)
- [X] T013 Add the stand-in user menu and navigation to src/app/layout.tsx with components in src/app/_components/, reading the cookie inside `<Suspense>`. Show the employees' requests link only to the manager. Replace the scaffold text in src/app/page.tsx with links, keeping the "LeaveFlow" heading and title checked by tests/e2e/smoke.spec.ts (→ FR-001, R12)

**Checkpoint**: A stand-in user can be chosen; date and holiday tests pass

---

## Phase 3: User Story 1 - Submit a leave request (Priority: P1) [CRITICAL JOURNEY: Yes]

**Goal**: A stand-in user submits a request and sees it confirmed as Pending

**Independent Test**: Submit valid requests as different users; each is confirmed and recorded for the right person

### Tests for User Story 1 *(mandatory)*

- [X] T014 [P] [US1] Integration tests for submitting in tests/integration/submit-request.test.ts: details recorded once with status Pending; two users keep separate requests; Sick leave from 7 days ago; empty reason stored as null; refused with no user, an unknown user, or a form opened for a different user; a failed save leaves no record and returns no internal details (→ AS-1.1, AS-1.3, AS-1.8, AS-1.9, FR-001, FR-010, FR-013, R2)
- [X] T015 [P] [US1] Playwright test of the critical journey in tests/e2e/submit-request.spec.ts: choose a user; see 3 days for Friday to Tuesday, 4 for a holiday week, 4 for 5–9 July 2027 and 0.5 for a half day before submitting; no half-day choice for several dates; submit, including Sick leave from 7 days ago and an empty reason; see type, dates and Pending; each request appears only for its own user; the form asks people not to enter medical details; the result appears within 2 seconds of submitting, measured after one earlier submission so that development-server compilation is not timed. Use dates relative to today for every submitted request; 5–9 July 2027 is only entered to read the days shown, not submitted (→ AS-1.1 to AS-1.10, FR-004, SC-004)

### Implementation for User Story 1

- [X] T016 [P] [US1] Implement the parsing of form data into typed details or a list of problems in src/application/leave-requests/parse-details.ts, following data-model.md for `LeaveRequest.leaveType`, `LeaveRequest.startDate`, `LeaveRequest.endDate`, `LeaveRequest.dayPart` and `LeaveRequest.reason` (→ FR-002, FR-003, FR-004, FR-014, R11)
- [X] T017 [P] [US1] Implement data access in src/data/leave-requests.ts: read a user's Pending requests and create a request, both usable inside one transaction (→ R8)
- [X] T018 [P] [US1] Define the own request view and the typed problems in src/application/leave-requests/views.ts (→ contracts/leave-requests.md)
- [X] T019 [US1] Implement the submit use case in src/application/leave-requests/submit-request.ts: check the user and the form's user, calculate the days used, and save in a transaction, following data-model.md for `LeaveRequest.employeeId`, `LeaveRequest.halfDaysUsed` and `LeaveRequest.status`. Log unexpected errors without request details (→ FR-001, FR-010, FR-013, R2, R8)
- [X] T020 [US1] Add the submit server action in src/application/leave-requests/actions.ts: read the cookie and form, call the use case with the current US Eastern date, and refresh the lists (→ R12)
- [X] T021 [US1] Build the request form in src/app/requests/_components/request-form.tsx: day part offered only for a single date, days used shown through the domain function, the note asking people not to enter medical details, and a button disabled while submitting (→ FR-003, FR-004, FR-006, FR-012, R7)
- [X] T022 [US1] Build src/app/requests/new/page.tsx with the form, the confirmation, and a prompt when no user is chosen (→ AS-1.2, FR-001, FR-010)

**Checkpoint**: Valid requests can be submitted. Rules that refuse requests arrive in Phase 4, so Story 1 must not be delivered without Story 2

---

## Phase 4: User Story 2 - Correct an invalid request (Priority: P2) [CRITICAL JOURNEY: No]

**Goal**: Requests that break a rule are refused with a clear explanation, and entries are kept

**Independent Test**: Submit requests that each break one rule; each is refused with the right message, and nothing is recorded

### Tests for User Story 2 *(mandatory)*

- [X] T023 [P] [US2] Unit tests for all rules in tests/unit/request-rules.test.ts: end before start; half day over several dates; start date limits for each type, both just inside and just outside; 12-month limit; no countable days; overlaps, including morning and afternoon; balances at, above and below the limit, including 0.5 available; several problems reported together (→ AS-1.8, AS-1.10, AS-2.2, AS-2.5, AS-2.6, AS-2.9, AS-2.10, AS-2.11, AS-2.13, AS-2.14, AS-2.16, AS-2.17, AS-2.18, FR-005, FR-007, FR-008)
- [X] T024 [P] [US2] Integration tests in tests/integration/submit-request-rules.test.ts: each missing detail identified; end before start; 16 of 15 days refused and exactly 15 accepted; Pending requests reduce the balance; separate balance per type; overlap identified; withdrawn request ignored; morning and afternoon share a date; reason of 500 characters accepted and 501 refused; no record after any refusal (→ AS-2.1, AS-2.2, AS-2.5, AS-2.6, AS-2.7, AS-2.8, AS-2.11, AS-2.12, AS-2.15, AS-2.16, FR-013, FR-014)
- [X] T025 [P] [US2] Integration tests for simultaneous submissions in tests/integration/submit-request-concurrency.test.ts: identical requests are recorded once, and different requests never together exceed the balance (→ FR-008, FR-012, R8, R9)
- [X] T026 [P] [US2] Playwright test in tests/e2e/correct-request.spec.ts: a refused request shows its problem and keeps every entry; after correction it is recorded (→ AS-2.3, AS-2.4)

### Implementation for User Story 2

- [X] T027 [P] [US2] Implement starting and available balances in src/domain/leave/balances.ts (→ FR-008, R3)
- [X] T028 [US2] Implement all rules in src/domain/leave/request-rules.ts, returning typed problems as listed in data-model.md under "Rules applied when submitting or changing" (→ FR-003, FR-005, FR-006, FR-007, FR-008, FR-009)
- [X] T029 [US2] Apply the rules inside the transaction in src/application/leave-requests/submit-request.ts (→ FR-014, R8)
- [X] T030 [US2] Word every problem in plain language in src/app/requests/_components/problem-messages.tsx, and show the messages and the kept entries in src/app/requests/_components/request-form.tsx (→ AS-2.3, FR-007, FR-008, FR-013)

**Checkpoint**: Stories 1 and 2 work together; every submission rule is enforced on the server

---

## Phase 5: User Story 3 - See my requests (Priority: P2) [CRITICAL JOURNEY: No]

**Goal**: A stand-in user sees all of their own requests, and nobody else's

**Independent Test**: Submit as two users; each list shows only that user's requests

### Tests for User Story 3 *(mandatory)*

- [X] T031 [P] [US3] Integration tests in tests/integration/list-own-requests.test.ts: all details shown, newest submission first; other users' requests left out; refused with no user (→ AS-3.1, AS-3.2, FR-001, FR-015)
- [X] T032 [P] [US3] Playwright test in tests/e2e/my-requests.spec.ts: the empty list message, then a submitted request with its details (→ AS-3.1, AS-3.3)

### Implementation for User Story 3

- [X] T033 [US3] Add the query for a user's own requests to src/data/leave-requests.ts (→ FR-015)
- [X] T034 [US3] Implement the use case in src/application/leave-requests/list-own-requests.ts (→ FR-015)
- [X] T035 [US3] Build src/app/requests/page.tsx, usable at phone width (→ AS-3.1, AS-3.3, FR-010)

**Checkpoint**: Own requests are listed

---

## Phase 6: User Story 4 - Change or withdraw a request (Priority: P3) [CRITICAL JOURNEY: No]

**Goal**: A stand-in user changes or withdraws their own Pending request

**Independent Test**: Change and then withdraw a request; another user can do neither

### Tests for User Story 4 *(mandatory)*

- [X] T036 [P] [US4] Unit tests for the start date rules when changing in tests/unit/request-rules-change.test.ts: unchanged start and type allowed; new start or new type must satisfy the rules; the request's own days and dates not counted against it (→ AS-4.8, AS-4.9, AS-4.10, FR-005, FR-007, FR-008)
- [X] T037 [P] [US4] Integration tests for changing in tests/integration/change-request.test.ts: same request updated and still Pending; refused change leaves the original; another user's request reported as not found; withdrawn request refused; 10 to 12 of 15 days allowed; started request keeps its start date; past Sick to Annual refused; outdated version refused; form opened for a different user refused; the manager cannot change an employee's request; a change and a new submission made at the same time never together exceed the balance or overlap (→ AS-4.1, AS-4.2, AS-4.5, AS-4.7, AS-4.8, AS-4.9, AS-4.10, AS-4.11, AS-5.3, FR-007, FR-008, FR-016, FR-018, FR-021, R2, R8)
- [X] T038 [P] [US4] Integration tests for withdrawing in tests/integration/withdraw-request.test.ts: status Withdrawn, record kept, days available again; allowed after the start date; refused a second time, for another user's request, and for the manager on an employee's request (→ AS-4.3, AS-4.5, AS-4.6, AS-4.7, AS-5.3, FR-017, FR-018, FR-020)
- [X] T039 [P] [US4] Playwright test in tests/e2e/change-withdraw-request.spec.ts: change a request; save an outdated version from a second window; decline and then confirm a withdrawal; a withdrawn request offers no actions, and opening its edit page shows no form (→ AS-4.1, AS-4.3, AS-4.4, AS-4.7, AS-4.11)

### Implementation for User Story 4

- [X] T040 [US4] Support changing in src/domain/leave/request-rules.ts: the start date exception, and leaving out the request itself from overlap and balance (→ FR-005, FR-007, FR-008)
- [X] T041 [US4] Add reading one own request, conditional update and conditional withdrawal to src/data/leave-requests.ts, following data-model.md for `LeaveRequest.version` and `LeaveRequest.status` (→ FR-018, FR-021, R10)
- [X] T042 [US4] Implement get and change in src/application/leave-requests/change-request.ts, applying the rules and saving inside one transaction (→ FR-016, FR-018, FR-021, R8)
- [X] T043 [US4] Implement withdraw in src/application/leave-requests/withdraw-request.ts (→ FR-017, FR-018)
- [X] T044 [US4] Add the change and withdraw server actions to src/application/leave-requests/actions.ts (→ R12)
- [X] T045 [US4] Build src/app/requests/[id]/edit/page.tsx with the filled-in form, extending src/app/requests/_components/request-form.tsx and src/app/requests/_components/problem-messages.tsx for changes, outdated versions and requests that are not found. For a Withdrawn request, say that it can no longer be changed and show no form (→ AS-4.1, AS-4.2, AS-4.7, AS-4.11)
- [X] T046 [US4] Build the withdraw control with its confirmation in src/app/requests/_components/withdraw-control.tsx, and add the change and withdraw actions for Pending requests to src/app/requests/page.tsx (→ AS-4.3, AS-4.4, AS-4.7)

**Checkpoint**: Own requests can be changed and withdrawn

---

## Phase 7: User Story 5 - View employees' requests as the manager (Priority: P3) [CRITICAL JOURNEY: No]

**Goal**: The manager sees the employees' requests, read-only and without reasons

**Independent Test**: Submit as two employees, one with a reason; the manager sees both without it, and an employee is refused

### Tests for User Story 5 *(mandatory)*

- [X] T047 [P] [US5] Integration tests in tests/integration/list-team-requests.test.ts: the three employees' requests listed with all allowed details, including Withdrawn requests; the manager's own requests left out; no reason, or sign of one, in the result; an employee or no user refused (→ AS-5.1, AS-5.2, AS-5.4, FR-019)
- [X] T048 [P] [US5] Playwright test in tests/e2e/team-requests.spec.ts: the manager sees requests, the reason text appears nowhere in the page source, and there are no change or withdraw actions; an employee opening the page is refused (→ AS-5.1, AS-5.2, AS-5.4)

### Implementation for User Story 5

- [X] T049 [US5] Add the team query, which does not select `LeaveRequest.reason`, to src/data/leave-requests.ts, and the team request view to src/application/leave-requests/views.ts (→ FR-019)
- [X] T050 [US5] Implement the use case with its manager check in src/application/leave-requests/list-team-requests.ts (→ FR-019)
- [X] T051 [US5] Build src/app/team-requests/page.tsx (→ AS-5.1, AS-5.4)

**Checkpoint**: All five stories work

---

## Phase 8: Validation & Delivery Evidence *(mandatory)*

**Purpose**: Produce the evidence required by the Definition of Done (§8) and the PR rules (§12.2)

- [X] T052 Update AGENTS.md: repository state, and development database setup with `npx prisma migrate deploy`
- [X] T053 Run `npm run typecheck` and record the result in the pull request
- [X] T054 Run `npm run lint` and `npm run format:check` and record the results in the pull request
- [X] T055 Run `npm run test:unit` and record the result in the pull request
- [X] T056 Run `npm run test:integration` and record the result in the pull request
- [X] T057 Run `npm run test:e2e` and record the result in the pull request (→ Story 1 critical journey)
- [X] T058 Run `npm run db:validate`, apply prisma/migrations/ to an empty database, and record the result, including the recheck of condition D12, in the pull request (→ R15)
- [X] T059 Run `npm audit` and record the result in the pull request
- [X] T060 Run `npm run build` in a clean clone with no `.env` file and record the result in the pull request (→ R13)
- [X] T061 Confirm that all 46 acceptance scenarios have a passing test and record the scenario-to-test mapping in the pull request
- [X] T062 Prepare the manual walk-through in specs/003-submit-leave-request/quickstart.md for the Developer, who carries it out, including a phone-width check and the time to submit a request, and records the result (→ SC-001, A-3)
- [ ] T063 **(human)** Record `Self-review – Developer` (§5.3) in the pull request
- [ ] T064 Update the facts in specs/003-submit-leave-request/pilot-log.md; the Developer adds effort, ratings and judgments

> Report only tests actually executed and their actual outcomes (§6.3.8).

QA, Product Owner business acceptance and merge authorization follow as human decisions recorded in approvals.md (§4.1, §8).

---

## Phase 9: Fixes from the AI Code Review

**Purpose**: Make clear who a request is recorded for. An advisory AI review of the branch on 2026-12-25 found two defects with one cause: only the menu in the header names the current user, and it can be wrong. No change to the approved spec or plan is needed.

- **Finding 1**: Choosing another person in the menu without pressing "Switch" shows "Acting as" with that person, but requests are still recorded for the previous one.
- **Finding 2**: After switching in one browser window, another window keeps the old name in its header, while its pages and forms belong to the new person. The check in R2 does not catch this, because the form was opened after the switch.

**Gate**: These tasks were added after APR-004. Work on them begins only after the Developer accepts this revision in approvals.md (§4.5).

### Tests

- [X] T065 [US1] Add Playwright tests in tests/e2e/current-user.spec.ts: (a) choose another person without pressing "Switch", then open the request form through the link: it names the person the request will be recorded for, and the submitted request is in that person's list; (b) switch in one window, then open the form and "My requests" through links in a second window: both name the new person. Run them before T066 and T067 and confirm that they fail (→ FR-001, SC-002, AS-1.3, AS-3.2, R2)

### Implementation

- [X] T066 [US1] Name the current user on the pages, using the same server-side user that the page's data and `formUserId` come from: "Submitting as [name]" on src/app/requests/new/page.tsx, "Changing as [name]" on src/app/requests/[id]/edit/page.tsx, and "Requests of [name]" on src/app/requests/page.tsx, including when the list is empty. Usable at phone width (→ FR-001, SC-002, R2, A-3)
- [X] T067 [US1] Change the menu label in src/app/_components/stand-in-user-menu.tsx from "Acting as" to "Switch to", so that the menu no longer claims who the current user is, and update the label in tests/e2e/leave-request-helpers.ts without changing what the existing tests check (→ FR-001)

### Validation

- [X] T068 Run the checks in T053 to T060 again on the fixed code, and record the results in the pull request in place of the earlier ones
- [X] T069 Record both findings as defects, with the fixing commit, in specs/003-submit-leave-request/pilot-log.md, and update its test counts
- [X] T070 **(human)** Repeat walk-through steps 2, 3, 9 and 12 of specs/003-submit-leave-request/quickstart.md on the fixed code, and record the results in the pull request

**Checkpoint**: Every page that shows or records a person's own requests names that person. T063 and T064 follow this phase

---

## Dependencies & Execution Order

```text
Setup -> Foundational -> US1 -> US2 -> US4 -> Validation
                          |            ^
                          +---> US3 ---+
                          +---> US5 -------> Validation
```

- **Foundational** blocks every story. T010 needs T009; T011 needs T010; T013 needs T012.
- **US1** needs Foundational. **US2** needs US1.
- **US3** and **US5** need US1, which creates the requests they list. US5 does not need US3 or US4, but AS-5.3 is verified in US4 (T037, T038), where changing and withdrawing are built.
- **US4** needs US2 (rules) and US3 (the list that holds its actions).
- **Phase 9** follows T062: T065, then T066 and T067, then T068 to T070. T063 and T064 come last, so that they cover the fixed code.
- **Delivery**: all five stories go into one pull request.

### Parallel opportunities

One agent works in the tree at a time (§6.2). [P] therefore marks tasks that can be done in any order within their group, or run together by tools:

- Setup: T001, T002, T003
- Foundational tests: T004 to T007; then T009 and T012
- US1: T014 with T015; T016, T017 and T018
- US2: T023 to T026; T027
- US3: T031 with T032
- US4: T036 to T039
- US5: T047 with T048
- Validation: T053 to T056, T058 and T059 can run at the same time. T057 and T060 run separately, because both use Next.js build output or ports

### Within each story

Tests are written with the story and must pass before it is complete. Order: domain, data access, application, pages.

## Notes

- FR-011 (no notifications) has no task, because nothing is built for it; the self-review confirms that none were added
- Tests must not be removed, weakened or skipped to make an implementation pass (Principle VI, §6.5)
- Ticking task checkboxes is progress tracking and does not invalidate acceptance (§4.5)
- Adding tasks needs renewed Developer acceptance; new scope returns to the approval gates (§4.5)
- Stop and escalate when the approved spec or plan no longer supports the implementation (§4.5, §6.3)
