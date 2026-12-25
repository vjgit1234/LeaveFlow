# Pilot Log: Submit a Leave Request

**Feature**: `specs/003-submit-leave-request/`

**Jira Story**: None – reason: no Jira story exists for this feature

**Change Class**: A

**Developer**: Vijay Guddati

**Started**: 2026-12-23 | **Merged to main**: 2026-12-25 (PR #5, merge commit `6f2d13d`)

**Counts toward the three-feature milestone**: Yes – first of three *(Yes only for a Class A feature that meets the Class A Definition of Done and is merged into main — §8.7)*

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
| Specify | 2026-12-23 | 2026-12-23 | Unknown | Unknown | |
| Clarify | 2026-12-23 | 2026-12-23 | Unknown | Unknown | |
| Plan | 2026-12-23 | 2026-12-23 | Unknown | Unknown | |
| Tasks + Analyze | 2026-12-23 | 2026-12-23 | Unknown | Unknown | |
| Implement | 2026-12-23 | 2026-12-24 | Unknown | Unknown | |
| Validation + self-review | 2026-12-24 | 2026-12-25 | Unknown | Unknown | |
| Code review | 2026-12-25 | 2026-12-25 | Unknown | Unknown | Self-review – Developer and an advisory AI review; no independent review |
| QA | 2026-12-25 | 2026-12-25 | Unknown | Unknown | Self-validation; limitation accepted in APR-007 |
| Business acceptance + merge | 2026-12-25 | 2026-12-25 | Unknown | Unknown | |
| **Total** | 2026-12-23 | 2026-12-25 | Unknown | Unknown | |

## 2. Approval Gate Adherence

| Gate | approvals.md entry | Recorded before the next step began? | Re-approvals needed | Notes |
|---|---|---|---|---|
| Change classification | APR-001 | Yes | None | |
| Spec approval (PO) | APR-002 | Yes | None | |
| Plan approval + Constitution Check (TL) | APR-003, superseded by APR-005 | Yes (APR-003) | 1 (APR-005, 2026-12-25) | `quickstart.md` changed after APR-003 (result column, walk-through header, steps 11–12, recorded results), first in `7b4ed57` on 2026-12-24. Re-approved at `2288852`; the other plan artifacts did not change |
| Task acceptance (Developer) | APR-004; APR-006 for the added tasks T065–T070 | Yes | None; APR-006 accepts added tasks | First version of APR-004 still had a placeholder; completed before implementation began |
| QA completion | APR-008, with the QA limitation in APR-007 | Before the merge; same commit as APR-009 and APR-010 (`4fb87a5`) | None | Self-validation, not independent QA |
| Business acceptance (PO) | APR-009 | Before the merge; same commit as APR-010 (`4fb87a5`) | None | |
| Merge authorization (TL / Release Approver) | APR-010 | Yes | None | `checks` and `e2e` passed on the final commit `4fb87a5` before the merge |

**Gates skipped, bypassed, or recorded late** (with reason): None bypassed; plan re-approval recorded one day after `quickstart.md` changed (APR-005)

## 3. Specification Quality

| Measure | Value |
|---|---|
| `[NEEDS CLARIFICATION]` markers raised | 20 questions (Q1–Q20) |
| Markers resolved before spec approval | All |
| Spec changes after approval (each triggers re-approval — §4.5) | 0 |
| Requirements found missing or wrong during implementation, review, or QA | Unknown |
| `/speckit-analyze` findings (critical / high / medium / low) | 0 / 0 / 3 / 4 |

## 4. Rework Log

<!-- One row per piece of work redone. Cause categories: Spec gap · Plan gap · Task gap · AI code error · Developer error · Test gap · Review finding · Other -->

| ID | Date | Phase | What was reworked | Cause | Effort (hours) | Artifact or commit |
|---|---|---|---|---|---|---|
| RW-001 | 2026-12-23 | Implement | Holiday counting was too slow for a range ending in the year 9999; replaced the loop over years with arithmetic. Found by a unit test before commit | AI code error | Unknown | T011 |
| RW-002 | 2026-12-24 | Implement | The "New request" link did nothing while the confirmation of a submitted request was showing. Found when a browser test failed intermittently; introduced in `0a582e6` | AI code error | Unknown | `35aa309` |
| RW-003 | 2026-12-25 | Validation | The pages did not name the person a request is recorded for (DEF-001, DEF-002); added the name to the form and the list, and changed the menu label | Review finding | Unknown | `c766603` |

## 5. Defects

<!-- Found in: Self-review · Code review · QA · Business acceptance · After merge -->

| ID | Found in | Severity | AI-introduced? (Yes / No / Unknown) | Root cause | Fixed in (commit) |
|---|---|---|---|---|---|
| DEF-001 | Code review (advisory AI review, 2026-12-25; not human review) | Important (rated by the AI review) | Yes | Only the header menu named the current user. Choosing a person without pressing "Switch" showed that person, while requests were still recorded for the previous one | `c766603` |
| DEF-002 | Code review (advisory AI review, 2026-12-25; not human review) | Important (rated by the AI review) | Yes | Same cause as DEF-001. After switching in one browser window, another window kept the old name in its header, while its pages and forms belonged to the new person | `c766603` |

## 6. AI-Generated Code (§6.4)

| Measure | Value |
|---|---|
| Share of merged code generated by AI (Developer estimate, %) | Unknown |
| AI proposals rejected | Unknown |
| AI proposals modified before acceptance | Unknown |
| AI-proposed dependencies or patterns rejected | Unknown |

**Notable rejected or modified AI decisions**:

- Unknown

## 7. Testing

| Measure | Value |
|---|---|
| Acceptance scenarios covered by passing tests / total | 46 / 46 |
| Critical journeys with Playwright coverage / total | 1 / 1 |
| Unit tests (count) | 90 |
| Integration tests (count) | 68 |
| End-to-end tests (count) | 9 |
| Flaky or unreliable tests observed | 1 intermittent failure, caused by RW-002 and by a test step that did not wait for a page. Both fixed; 2 full runs passed since |
| Test limitations accepted (with reference) | SC-001 and the phone layout are checked by hand (plan.md, Test Strategy). Result: see the manual walk-through |
| Manual walk-through (quickstart.md) | 12 of 12 steps passed, carried out by the Developer on 2026-12-24 at `7b4ed57` in Chrome 143. Submitting a request took 15 seconds (SC-001: under 2 minutes); the phone-width check passed (A-3) |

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

- Unknown

**Friction or wasted effort**:

- Unknown

**Suggested constitution, template, or skill changes**:

- Unknown

## 10. Summary for the Pilot Evaluation

*Complete when the feature is merged.*

| Metric | Value |
|---|---|
| Total human effort (hours) | Unknown |
| Total rework effort (hours) and % of total | Unknown |
| Defects found before merge / after merge | 2 / 0 as of 2026-12-25 |
| Defects introduced by AI-generated code | 2 (DEF-001, DEF-002) |
| Gates recorded late or bypassed | None bypassed; plan re-approval recorded one day after `quickstart.md` changed (APR-005) |
| Spec re-approvals | 0 (the plan was re-approved once, in APR-005) |
| Acceptance-scenario coverage | 46 / 46 |
| Overall: was the process practical for this feature? (Yes / Partly / No) | Yes |
