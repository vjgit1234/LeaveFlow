# Pilot Log: Sign In with Google

**Feature**: `specs/005-sign-in/`

**Jira Story**: None – reason: no Jira story exists for this feature

**Change Class**: A

**Developer**: Vijay Guddati

**Started**: 2026-12-28 | **Merged to main**: Not yet (PR #10)

**Counts toward the three-feature milestone**: Not yet decided *(Yes only for a Class A feature that meets the Class A Definition of Done and is merged into main — §8.7)*

<!--
  PILOT LOG — Constitution §11.4, Principle IX.

  Purpose: record evidence for the pilot evaluation after three completed
  Class A features. The Engineering Manager and Technical Lead use it to decide
  Adopt / Amend / Extend.

  - Maintained by the Developer. Create it when the feature starts and update it
    at each phase, not from memory at the end.
  - AI agents may draft factual entries when asked, e.g. a rework item or test
    counts. Effort figures, ratings, and judgments are the Developer's.
  - Report actual numbers. Write "Unknown" rather than estimating without saying so.
  - This is not an approval record. Approvals belong in approvals.md (§9.4).
  - Use synthetic data only. Never include real employee data (Principle V).
-->

## 1. Effort and Timeline

| Phase | Start | End | Human effort (hours) | AI sessions | Notes |
|---|---|---|---|---|---|
| Specify | 2026-12-28 | 2026-12-29 | Unknown | Unknown | |
| Clarify | 2026-12-28 | 2026-12-29 | Unknown | Unknown | |
| Plan | 2026-12-29 | 2026-12-29 | Unknown | Unknown | |
| Tasks + Analyze | 2026-12-29 | 2026-12-29 | Unknown | Unknown | |
| Implement | 2026-12-29 | 2026-12-29 | Unknown | Unknown | |
| Validation + self-review | 2026-12-29 | 2026-12-29 | Unknown | Unknown | |
| Code review | | | | | |
| QA | | | | | |
| Business acceptance + merge | | | | | |
| **Total** | | | | | |

## 2. Approval Gate Adherence

| Gate | approvals.md entry | Recorded before the next step began? | Re-approvals needed | Notes |
|---|---|---|---|---|
| Change classification | APR-001 | Yes | None | |
| Spec approval (PO) | APR-002 | Yes | None | |
| Plan approval + Constitution Check (TL) | APR-003 | Yes | None | APR-004 (PO) confirms six readings of the specification |
| Task acceptance (Developer) | APR-005 | Yes | None | |
| QA completion | Not yet | | | |
| Business acceptance (PO) | Not yet | | | |
| Merge authorization (TL / Release Approver) | Not yet | | | |

**Gates skipped, bypassed, or recorded late** (with reason): [None, or list]

## 3. Specification Quality

| Measure | Value |
|---|---|
| `[NEEDS CLARIFICATION]` markers raised | 14 questions (Q1–Q14) |
| Markers resolved before spec approval | All |
| Spec changes after approval (each triggers re-approval — §4.5) | 0 |
| Requirements found missing or wrong during implementation, review, or QA | |
| `/speckit-analyze` findings (critical / high / medium / low) | 0 / 1 / 3 / 1, all fixed before task acceptance |

## 4. Rework Log

<!-- One row per piece of work redone. Cause categories: Spec gap · Plan gap · Task gap · AI code error · Developer error · Test gap · Review finding · Other -->

| ID | Date | Phase | What was reworked | Cause | Effort (hours) | Artifact or commit |
|---|---|---|---|---|---|---|
| RW-001 | 2026-12-29 | Implement | Session functions moved to their own file, because the check of the production build could not load Next.js-only imports | AI code error | Unknown | `0113bc5` |
| RW-002 | 2026-12-29 | Implement | The new Back button test did not wait for the page to change, and failed. The test was corrected; the application was right | AI code error | Unknown | `e779fca` |
| RW-003 | 2026-12-29 | Validation | A test of feature 004 expected the question box to stay open on a restored page, which T037 now loads again. The expectation was changed | Task gap | Unknown | `0e84f86` |
| RW-004 | 2026-12-29 | Code review | Fixed DEF-001 to DEF-003, with tests for each | Review finding | Unknown | `1460c3d` |
| RW-005 | 2026-12-29 | Code review | Fixed DEF-004, with a test | Review finding | Unknown | `5af0c67` |

## 5. Defects

<!-- Found in: Self-review · Code review · QA · Business acceptance · After merge -->

| ID | Found in | Severity | AI-introduced? (Yes / No / Unknown) | Root cause | Fixed in (commit) |
|---|---|---|---|---|---|
| DEF-001 | Code review (advisory AI review, 2026-12-29; not human review) | Important (rated by the AI review) | Yes | Windows were only told when nobody was signed in. After another person signed in from a sign-in page that was already open, an older window kept showing the previous person's name, leave data and conversation (FR-007) | `1460c3d` |
| DEF-002 | Code review (advisory AI review, 2026-12-29; not human review) | Important (rated by the AI review) | Yes | Signing in and out compared the browser's `Origin` with the `Host` header. Behind a reverse proxy that replaces `Host`, both would be refused (R5) | `1460c3d` |
| DEF-003 | Code review (advisory AI review, 2026-12-29; not human review) | Minor (rated by the AI review) | Yes | A new sign-in replaced the cookie, but the earlier sign-in stayed valid on the server until its 12 hours were over | `1460c3d` |
| DEF-004 | Code review (advisory AI review, 2026-12-29; not human review) | Not rated separately by the AI review | Yes | Following a link loaded the page but not the header, so after a role change the menu still showed the links of the old role (FR-009, AS-2.6). The server already applied the new role | `5af0c67` |

## 6. AI-Generated Code (§6.4)

| Measure | Value |
|---|---|
| Share of merged code generated by AI (Developer estimate, %) | |
| AI proposals rejected | |
| AI proposals modified before acceptance | |
| AI-proposed dependencies or patterns rejected | |

**Notable rejected or modified AI decisions**:

- [Decision — what AI proposed, what was done instead, why]

## 7. Testing

| Measure | Value |
|---|---|
| Acceptance scenarios covered by passing tests / total | 23 / 23 |
| Critical journeys with Playwright coverage / total | 2 / 2 |
| Unit tests (count) | 158 |
| Integration tests (count) | 220 |
| End-to-end tests (count) | 34 |
| Flaky or unreliable tests observed | |
| Test limitations accepted (with reference) | |

**Results of the checks without the real Google (T040–T045, T047)**, run by the AI agent on 2026-12-29:

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run format:check` | Passed |
| `npm run test:unit` | 158 passed |
| `npm run test:integration` (in three shards) | 213 passed |
| `npm run test:e2e` (fake Google, no Google settings in `.env`) | First run: 31 passed, 1 failed. After the test was changed (see below): 32 passed |
| `npm run db:validate` | Passed |
| `npm audit` | 0 vulnerabilities |
| Migration on a copy of the development database | Applied; all 9 stand-in requests unchanged |
| `npm ci`, `npm run build`, `npm run check:build` in a clean clone without `.env` (commit d7c6695) | Passed; 560 files searched. The check fails as intended when a stand-in name is planted in the build |
| Secrets and addresses in the changes | No secret; only `example.com` addresses |
| Walk-through steps 1, 4, 5, 6, 10, 12 and 13 on the production build, with a session made for the test instead of a Google sign-in | As expected. This does not replace the Developer's walk-through (T048) |

The failed test, "forgets the conversation when the page is left" (feature 004), expected the question box to stay open when the browser restores a page. Since T037 such a page is loaded again, so the test now waits for that, reopens the box and still requires an empty conversation.

**Walk-through with the real Google (T048)**: The Developer carried out all 13 steps of quickstart.md on the production build on 2026-12-29 (commit 0e84f86) and reported "1-13 pass". Browser: Chrome 143. The exact seconds to sign in are unknown.

Deviation from Q2: the account that was not on the list (step 7) was not a test account. It was refused, as expected, and its entry in the local record of sign-ins was deleted afterwards at the Developer's request.

**CI** (PR #10, commits ef51709 and 39cda5c): `checks` and `e2e` passed on 2026-12-29.

**Checks after the fixes for DEF-001 to DEF-003**, run by the AI agent on 2026-12-29 (commit 1460c3d):

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run format:check` | Passed |
| `npm run test:unit` | 158 passed |
| `npm run test:integration` | 220 passed |
| `npm run test:e2e` (fake Google) | 33 passed |
| `npm run db:validate` | Passed |
| `npm audit` | 0 vulnerabilities |
| `npm run build`, `npm run check:build` in a separate copy without `.env` | Passed; 560 files searched |

The new tests for the three defects failed before the fixes. The walk-through with the real Google (T048) was done before these fixes; the affected steps were repeated afterwards (see below). DEF-002 was tested with made-up request headers, not with a real reverse proxy.

The fix for DEF-001 adds to measure 4 of R6: signed-in windows now also tell each other who is signed in. `research.md` was not changed. The fix for DEF-003 adds no entry to the record of sign-ins, because FR-013 does not name such an event.

**Checks after the fix for DEF-004**, run by the AI agent on 2026-12-29 (commit 5af0c67): all checks in the table above were run again and passed, with 158 unit, 220 integration and 34 end-to-end tests, and 564 files searched in the build. The new test failed before the fix. The header is now loaded again after each change of page, which adds one request to the server each time.

**Walk-through with the real Google after the fixes for DEF-001 to DEF-004**: The Developer was asked to repeat steps 2, 5, 6, 7 and 11 of quickstart.md on the production build (commit c046061), and to check two more things: a different person signing in in each of two windows (DEF-001), and the menu after the manager's role was changed and changed back (DEF-004). The Developer reported "all pass" on 2026-12-30. The account that was not on the list (step 7) was a test account this time, as Q2 requires. DEF-002 and DEF-003 were checked by automated tests only.

**CI** (PR #10, commit c046061): `checks` and `e2e` passed.

## 8. Developer Understanding (§6.4)

Before merge, could the Developer explain each of these for every material part of the implementation?

| Question | Yes / Partly / No | Notes |
|---|---|---|
| What the code does | Yes | |
| Why this approach was selected | Yes | |
| How it satisfies the acceptance criteria | Yes | |
| Which tests were executed | Yes | |
| What limitations remain | Yes | |

## 9. Process Observations

**What worked well**:

- [observation]

**Friction or wasted effort**:

- [observation]

**Suggested constitution, template, or skill changes**:

- [suggestion — section affected]

## 10. Summary for the Pilot Evaluation

*Complete when the feature is merged.*

| Metric | Value |
|---|---|
| Total human effort (hours) | |
| Total rework effort (hours) and % of total | |
| Defects found before merge / after merge | |
| Defects introduced by AI-generated code | |
| Gates recorded late or bypassed | |
| Spec re-approvals | |
| Acceptance-scenario coverage | |
| Overall: was the process practical for this feature? (Yes / Partly / No) | |
