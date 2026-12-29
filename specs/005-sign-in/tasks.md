---

description: "Tasks for sign-in with Google"
---

# Tasks: Sign In with Google

**Input**: Design documents from `/specs/005-sign-in/`

**Prerequisites**: plan.md (approved), spec.md (approved), research.md, data-model.md, contracts/sign-in.md, quickstart.md

**Jira Story**: None – reason: no Jira story exists for this feature | **Approved spec SHA**: `29b3473836fa927f81e8a53431efd7d4c361ef12` (APR-002) | **Approved plan SHA**: `76a2ec4a9d2fc00bb8e1df304b5564ad6775e5e0` (APR-003; readings confirmed in APR-004)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4; "Approved" = accepted by the Developer)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

**Tests**: Mandatory (Constitution Principle VI, §10.3.1).

**Implementation gate**: Generating this file does not authorize implementation. Implementation begins only after the Developer records task acceptance for this exact revision in approvals.md (§10.3.7).

## Format: `[ID] [P?] [Story] Description (→ AS/FR refs)`

- **[P]**: Different files and no dependency on an unfinished task in the same group
- **[Story]**: The user story that the task belongs to
- **(→ refs)**: Scenarios, requirements, research decisions (R) or readings in plan.md implemented or verified
- "The contract" is contracts/sign-in.md. "The fake Google" is tests/fake-google.mjs.
- Until T048, nothing contacts the real Google. All people and addresses are fictional; test addresses end in `example.com`.
- Time is always passed in, so that tests can choose it.

---

## Phase 1: Setup

**Purpose**: The approved dependency, settings, and a replacement for Google

- [X] T001 Create specs/005-sign-in/pilot-log.md from .specify/templates/overrides/pilot-log-template.md. Add `openid-client` pinned to 6.9.1 and change `engines.node` to `^22.18.0 || ^24.0.0` in package.json and package-lock.json, and run `npm audit` (→ R1, R7)
- [X] T002 [P] Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `LEAVEFLOW_URL` to .env.example, commented out and without a secret, with a note that the secret belongs only in `.env` (→ R10)
- [X] T003 Create the fake Google in tests/fake-google.mjs: free local port, discovery, account page on which a test chooses an account or cancels, token address that checks the PKCE code, and signed replies. It can return an unconfirmed address, a wrong nonce, issuer, audience or expired reply, or an error, and records the requests (→ R8)
- [X] T004 [P] Create the import-name helper in scripts/import-names.mjs, so that Node can run commands that use `@/` (→ R7)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tables, rules, sessions and one way to find the current person. At the end, the application works as before, but with stand-in users signing in on the sign-in page

### Tests

- [X] T005 [P] Unit tests in tests/unit/sign-in-rules.test.ts: address in capitals and with spaces, invalid addresses; end of a sign-in just under, at and just over 12 hours; age of an entry around 90 days; allowed pages to open, and refused ones such as `//example.com`, `/\example.com`, `https://example.com`, control characters and the sign-in pages (→ AS-1.6, AS-2.9, AS-3.5, FR-002, FR-008, FR-013, R5)
- [X] T006 [P] Integration tests in tests/integration/current-person.test.ts: no, unknown and expired code; valid session; removed person; changed role; the database holds only the hash; stand-in user accepted in development and refused with `NODE_ENV=production`; the old cookie `leaveflow_stand_in_user` has no effect (→ AS-1.7, AS-2.5, AS-2.6, AS-3.5, FR-005, FR-006, FR-009, R3, R8)

### Implementation

- [X] T007 Add the three tables and two enums to prisma/schema.prisma with one migration in prisma/migrations/, following data-model.md `Person.id`, `Person.email`, `Person.name`, `Person.role`, `Person.removedAt`, `Session.tokenHash`, `Session.personId`, `Session.email`, `Session.expiresAt`, `SignInEvent.id`, `SignInEvent.kind`, `SignInEvent.email` and `SignInEvent.at`. Update the comment on `LeaveRequest.employeeId`; the table itself does not change (→ FR-003, FR-012, Q11)
- [X] T008 [P] Implement the rules tested in T005 in src/domain/sign-in/rules.ts, following data-model.md `Person.email`, `Person.name`, `Session.expiresAt` and `SignInEvent.at` (→ FR-002, FR-008, FR-013)
- [X] T009 Implement data access in src/data/people.ts, src/data/sessions.ts and src/data/sign-in-events.ts (→ R3, R9)
- [X] T010 Replace the type `StandInUser` in the use cases by `Person` (ID, name, role) from src/application/people/person.ts, and `NO_USER` by `NOT_SIGNED_IN`, in src/application/leave-requests/, src/application/balance-questions/ and src/app/. No rule changes (→ FR-003, FR-005)
- [X] T011 Implement src/application/sign-in/current-person.ts: `getCurrentPerson()` reads the cookie and checks session, end time and list; creating a session and its cookie as in R3. Use it everywhere instead of `getCurrentStandInUser()`. Reduce src/application/stand-in-users.ts to the list, used only outside production (→ FR-005, FR-008, FR-009, R3, R8)
- [X] T012 Read the Next.js guides on route handlers, forms and redirects in node_modules/next/dist/docs/, then create the sign-in page in src/app/sign-in/page.tsx with the messages in the contract, and `POST /sign-in/stand-in` in src/app/sign-in/stand-in/route.ts, both offering stand-in users only outside production. Every page redirects there, with itself in `next`, if there is no person, and the stand-in sign-in returns to it (→ AS-1.6, FR-006, FR-014, FR-016, reading 1)
- [X] T013 Show the header and question box only to a signed-in person in src/app/layout.tsx and src/app/_components/site-header.tsx, with the person's name. Remove src/app/_components/stand-in-user-menu.tsx, src/app/_components/choose-user-prompt.tsx and src/application/stand-in-user-actions.ts, and adapt the home page in src/app/page.tsx (→ AS-1.7, FR-006, FR-007)
- [X] T014 Implement `POST /sign-out` in src/app/sign-out/route.ts and src/application/sign-in/sign-out.ts: delete the session, clear the cookie, load the sign-in page, refuse requests from another website; add the button to src/app/_components/site-header.tsx. The remaining clearing of the browser follows in US3 (→ AS-3.1, FR-007, FR-008, R5)
- [X] T015 Change tests/e2e/start-server.mjs to start the fake Google and to give tests access to the temporary database, and `actAs` in tests/e2e/leave-request-helpers.ts to sign in as a stand-in user. Adapt the existing tests in tests/ to the new names. In tests/e2e/current-user.spec.ts, replace the steps with the removed menu by signing in as another person; every other expectation stays. List each changed expectation for the pull request (→ FR-006, §6.5)

**Checkpoint**: T005 and T006 pass, and all existing tests pass

---

## Phase 3: User Story 1 - Sign in as myself (Priority: P1) [CRITICAL JOURNEY: Yes]

**Goal**: A listed person signs in with Google and sees their own leave

**Independent Test**: Sign in as two listed test people, one after the other; each sees only their own requests and balances, with the access of their role

### Tests for User Story 1 *(mandatory)*

- [X] T016 [P] [US1] Integration tests in tests/integration/google-sign-in.test.ts with the fake Google: only `openid email` and the account chooser are requested, with the return address from `LEAVEFLOW_URL`; a listed person gets a session of 12 hours, also with capitals in the address; the name comes from the list; the page to open is kept and checked again; the cookies are `HttpOnly`, `SameSite=Lax`, limited in time as in R3 and R5, and `Secure` exactly when `LEAVEFLOW_URL` starts with `https` (→ AS-1.1, AS-1.6, FR-001, FR-002, FR-008, FR-015, R1, R3, R5, A-2)
- [X] T017 [P] [US1] Integration tests in tests/integration/manage-people.test.ts, running the commands as the administrator would: list, add, change and remove; every problem in the contract with exit code 1 and nothing changed; second entry with the same address in other capitals; removed and added again with the earlier requests; changed address keeps requests and ends sessions; address of a removed person refused for someone else (→ FR-003, FR-004, FR-012, A-5, reading 5)
- [X] T018 [P] [US1] Integration tests in tests/integration/listed-people-requests.test.ts: request recorded for the listed person; own requests and balances only; employee refused at the employees' requests; two managers see all listed employees, without reasons and without each other's; no stand-in requests for listed people, and none of listed people for the stand-in manager; an employee who becomes a manager is no longer shown (→ AS-1.2, AS-1.3, AS-1.4, AS-1.5, AS-1.8, AS-1.9, FR-005, FR-010, FR-011, SC-002, R8, reading 4)
- [X] T019 [US1] Playwright tests in tests/e2e/sign-in.spec.ts through the fake Google: sign in and see the name; submit a request and see it; a second person sees only their own requests and balances, starting with 15, 10 and 10 days; employee refused at the employees' requests; two managers; arriving at the page wanted, and at the home page otherwise; name and sign-out on every page; no menu, and no effect of the old cookie (→ AS-1.1, AS-1.2, AS-1.3, AS-1.4, AS-1.5, AS-1.6, AS-1.7, AS-1.8, AS-1.9, FR-007, A-4)

> T019 adds its own people to the list, so that the stand-in users' data that other test files expect stays untouched.

### Implementation for User Story 1

- [X] T020 [US1] Implement src/application/people/manage-people.ts and the command scripts/people.mts with the script `people` in package.json, following data-model.md `Person.email`, `Person.name`, `Person.role` and `Person.removedAt` (→ FR-003, FR-004, FR-012, R7)
- [X] T021 [US1] Implement src/data/google.ts, the only file that uses `openid-client`: settings read on first use, so that the build needs none; discovery with a time limit, not remembered after a failure; address to Google; checked reply. `GOOGLE_ISSUER` works only outside production (→ FR-015, R1, R8, R10)
- [X] T022 [US1] Implement src/application/sign-in/start-sign-in.ts and src/application/sign-in/finish-sign-in.ts in the order of the steps in the contract, with the 10-minute cookie that is used once (→ FR-001, FR-002, R2, R5)
- [X] T023 [US1] Implement the thin addresses `POST /sign-in/google` in src/app/sign-in/google/route.ts and `GET /sign-in/google/callback` in src/app/sign-in/google/callback/route.ts, and the Google button in src/app/sign-in/page.tsx. A signed-in person who opens `/sign-in` goes to the home page (→ AS-1.1, AS-1.6, R5)
- [X] T024 [US1] Show managers the requests of listed employees, including removed ones, in src/application/leave-requests/list-team-requests.ts; a stand-in manager sees only stand-in employees (→ AS-1.5, AS-1.8, AS-2.7, FR-010, FR-012, R8)

**Checkpoint**: Story 1 works; T016 to T019 pass, and the existing tests still pass

---

## Phase 4: User Story 2 - Keep out people who are not on the list (Priority: P1) [CRITICAL JOURNEY: Yes]

**Goal**: Without sign-in or without being on the list, nothing can be seen or done

**Independent Test**: Try every page and action without sign-in and with an account that is not on the list; nothing is shown, recorded or changed

### Tests for User Story 2 *(mandatory)*

- [X] T025 [P] [US2] Integration tests in tests/integration/refused-sign-in.test.ts with the fake Google: not on the list, removed, unconfirmed address; cancelled; wrong state, nonce, issuer or audience, expired and repeated reply; sign-in started more than 10 minutes ago; Google not reachable, while people who are already signed in can continue; missing settings; empty list; unreadable database. No session in any case, the message in the contract, and no address or internal detail in reply or log (→ AS-2.3, AS-2.4, FR-002, FR-016, R1, R5)
- [X] T026 [P] [US2] Integration tests in tests/integration/sign-in-record.test.ts: each kind of entry with time and address; no entry for cancelling, stand-in users, or a reply without a started sign-in; session and entry saved together or not at all; output of the command; entries just under and just over 90 days, and expired sessions, at clean-up; older entries never shown (→ AS-2.8, AS-2.9, FR-013, R9, reading 2)
- [X] T027 [P] [US2] Integration tests in tests/integration/not-signed-in.test.ts: submit, change, withdraw, own requests, employees' requests and balance question are refused with `NOT_SIGNED_IN`; nothing is recorded, changed or sent to the fake AI service (→ AS-2.2, FR-001, FR-005, SC-001)
- [X] T028 [US2] Playwright tests in tests/e2e/keep-out.spec.ts: every page without sign-in and with an invalid cookie leads to the sign-in page, and the raw reply holds nothing of the page; the same actions and balance question sent directly are refused; account not on the list, then another account; cancelled; problem at Google; removed and changed role while signed in; the removed employee's request still shown to the manager (→ AS-2.1, AS-2.2, AS-2.3, AS-2.4, AS-2.5, AS-2.6, AS-2.7, FR-014, FR-016, SC-001)

### Implementation for User Story 2

- [X] T029 [US2] Read the Next.js guide on proxy in node_modules/next/dist/docs/, then implement src/proxy.ts as in R4: checks page requests through `getCurrentPerson()`'s rules, passes on actions, and redirects with the page in `next`. The redirect in the pages from T012 stays as a second check (→ AS-2.1, AS-2.5, FR-001, FR-014)
- [X] T030 [US2] Record sign-ins, refusals and sign-outs in src/application/sign-in/record.ts, in the same transaction as the session, following data-model.md `SignInEvent.kind`, `SignInEvent.email` and `SignInEvent.at`; use it in finish-sign-in.ts and sign-out.ts (→ AS-2.8, FR-013, R9)
- [X] T031 [US2] Implement the command scripts/sign-ins.mts with the script `sign-ins` in package.json (→ AS-2.8, FR-013, R7)
- [X] T032 [US2] Implement the clean-up in src/application/sign-in/clean-up.ts, run at startup and every 24 hours from src/instrumentation.ts. A failure is logged without details and does not stop LeaveFlow (→ AS-2.9, FR-013, R9)
- [X] T033 [US2] Show a link to sign in again when an action or question is refused with `NOT_SIGNED_IN`, in src/app/requests/_components/problem-messages.tsx, src/app/_components/balance-reply.tsx and src/app/_components/balance-question-box.tsx (→ AS-3.5, FR-016)
- [X] T034 [US2] Create scripts/check-build.mjs with the script `check:build` in package.json, and add it after the build in the job `checks` in .github/workflows/ci.yml. It fails if a stand-in name or ID occurs in `.next/`, or if a text that must be there is missing, so that it cannot pass by searching the wrong place. It then starts the build with a temporary database and confirms that `POST /sign-in/stand-in` answers 404 and that a session for a stand-in user is not accepted (→ FR-006, R8)

**Checkpoint**: Stories 1 and 2 work; T025 to T028 pass

---

## Phase 5: User Story 3 - Sign out (Priority: P2) [CRITICAL JOURNEY: No]

**Goal**: After signing out, nothing of the person can be seen in that browser

**Independent Test**: Sign in, ask a balance question and sign out; nothing of that person can be seen, also with the Back button

### Tests for User Story 3 *(mandatory)*

- [X] T035 [P] [US3] Integration tests in tests/integration/sign-out.test.ts: the session no longer works, also with a copied cookie; signing out twice; request from another website refused; a form or question of the first person is refused after another person signed in (→ AS-3.1, AS-3.3, AS-3.4, FR-008, R5)
- [X] T036 [US3] Playwright tests in tests/e2e/sign-out.spec.ts: sign out, then Back several times, with no requests and no conversation; the page-restore event, triggered artificially; a second window goes to the sign-in page, and its actions are refused if it could not be told; another person signs in while an old window with a filled-in form is still open; session ended in the database, then submitting; advice about Google after signing out (→ AS-3.1, AS-3.2, AS-3.3, AS-3.4, AS-3.5, SC-004, reading 3)

### Implementation for User Story 3

- [X] T037 [US3] Read the Next.js guide on preserving UI state in node_modules/next/dist/docs/, then implement src/app/_components/session-guard.tsx: reload a restored page, and go to the sign-in page when told by another window. The sign-in page sends that message (→ AS-3.2, AS-3.3, SC-004, R6)
- [X] T038 [US3] Send `Clear-Site-Data: "cache"` with the sign-out reply in src/app/sign-out/route.ts, and show the advice about Google in src/app/sign-in/page.tsx after signing out (→ AS-3.2, R6, reading 3)

**Checkpoint**: All stories work

---

## Phase 6: Validation & Delivery Evidence *(mandatory)*

### Checks without the real Google

- [ ] T039 Update the repository state, layout, commands and setup in AGENTS.md, and the outside services in src/data/README.md. State that real employees and real leave data still need separate approval
- [ ] T040 [P] Run `npm run typecheck`, `npm run lint` and `npm run format:check`, and record the results
- [ ] T041 [P] Run `npm run test:unit` and `npm run test:integration`, and record the results
- [ ] T042 [P] Run `npm run db:validate` and `npm audit`. Apply the migration to a copy of a database with stand-in requests, confirm that they are unchanged, and record the results (→ Q11)
- [ ] T043 Run `npm run test:e2e` with no Google settings, and record the result (→ Stories 1 and 2 critical journeys)
- [ ] T044 Run `npm run build` and `npm run check:build` in a clean clone with no `.env` file, and record the results (→ FR-006, R10)
- [ ] T045 Confirm that all 23 acceptance scenarios have a passing test, and that no secret or real address is in the changes

### Checks with the real Google

- [ ] T046 **(human)** Technical administrator: carry out the Google setup in quickstart.md with test accounts only, and put the settings in `.env` without sharing the secret (→ Q2, R10)
- [ ] T047 Prepare the walk-through in quickstart.md for the Developer by checking the steps that need no Google account against the production build
- [ ] T048 **(human)** Developer: carry out the walk-through in quickstart.md, including the Back button, time to sign in and phone width, and give the results to the agent for specs/005-sign-in/pilot-log.md (→ AS-1.1, AS-2.3, AS-2.4, AS-2.8, AS-3.2, SC-003, SC-004, A-3)

### Delivery

- [ ] T049 Draft the pull request text with the scenario-to-test mapping, all recorded results, the changed expectations from T015, and the known limits in research.md
- [ ] T050 **(human)** Record `Self-review – Developer` (§5.3) in the pull request, including the security points in R1 to R5 and R8
- [ ] T051 Complete the facts in specs/005-sign-in/pilot-log.md; the Developer adds effort, ratings and judgments

> If code or configuration changes after T040 to T044, run them again and record the new results.
>
> Report only tests actually executed and their actual outcomes (§6.3.8). Results go into pilot-log.md and the pull request. quickstart.md stays unchanged, because it is part of the approved plan (APR-003).

---

## Dependencies & Execution Order

```text
Setup -> Foundational -> US1 -> US2 -> US3 -> Validation
```

- **Setup**: T003 needs T001, because signing the replies uses a package that comes with `openid-client`.
- **Foundational** blocks every story. T007 and T008 before T009; T009 and T010 before T011; T011 before T012 to T014; T015 last.
- **US1**: T020 before T016 to T019 can pass. T021, then T022, then T023.
- **US2** needs the sign-in from US1. T030 before T031 and T032. T034 needs T012.
- **US3** needs T014 and the page check from T029.
- **Validation**: T039 first, because formatting is checked afterwards. T046 before T048. T049 to T051 come last.
- **Delivery**: all three stories go into one pull request. LeaveFlow must not be delivered after US1 alone, because only US2 protects every page.

### Parallel opportunities

One agent works in the tree at a time (§6.2). [P] therefore marks tasks that can be done in any order within their group, or run together by tools:

- Setup: T002 with T004
- Foundational: T005 with T006
- US1: T016, T017 and T018
- US2: T025, T026 and T027
- Validation: T040, T041 and T042. T043 runs alone, because the browser tests are sensitive to load

### Within each story

Tests are written with the story and must pass before it is complete. Order: domain, data access, application, pages.

## Notes

- No page for the list, no other sign-in provider and no MCP server is built (spec.md, Out of Scope)
- Tests must not be removed, weakened or skipped to make an implementation pass (Principle VI, §6.5). T015 changes only what the approved specification replaces: choosing a stand-in user from the menu
- Ticking task checkboxes is progress tracking and does not invalidate acceptance (§4.5)
- Adding tasks needs renewed Developer acceptance; new scope returns to the approval gates (§4.5)
- Stop and escalate when the approved spec or plan no longer supports the implementation (§4.5, §6.3)
