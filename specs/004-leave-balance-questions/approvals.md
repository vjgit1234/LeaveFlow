# Approval Records: Leave Balance Questions

**Feature**: `specs/004-leave-balance-questions/`

**Jira Story**: None – reason: no Jira story exists for this feature

<!-- Human-only, append-only. Constitution §4.3, §5.6, §6.1. -->

## Entries

### APR-001 — Change classification

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/spec.md` |
| Artifact revision (Git SHA) | 26d67c3e0f2ebcfcb24b0f78cc4c5e61dd895499 |
| Role exercised | Technical Lead |
| Scope | Class A – New Feature |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-002 — Specification approval

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/spec.md` |
| Artifact revision (Git SHA) | 26d67c3e0f2ebcfcb24b0f78cc4c5e61dd895499 |
| Role exercised | Product Owner |
| Scope | Full specification, including assumptions A-1 to A-4 and the exclusions in Out of Scope |
| Critical user journeys designated | Story 1 |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-003 — Constitution Check and plan approval

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/plan.md`, with `research.md`, `data-model.md`, `quickstart.md` and `contracts/balance-questions.md` |
| Artifact revision (Git SHA) | ae4b07634338e1832025386585087aed2ba85576 |
| Role exercised | Technical Lead |
| Scope | Constitution Check G1–G12; technical plan; research decisions R1–R9; data model; contract; items under Dependencies & Deviations |
| Constitution Check outcome (G1–G12) | Pass |
| Security review of R1 (Claude API, Claude Haiku 5.5) | Accepted |
| Retention (up to 30 days; if flagged as a policy violation, text up to 2 years and scores up to 7 years; longer where the law requires) | Accepted |
| Security review of R3 and R6 (what is sent; internal address) | Accepted |
| New dependency `@anthropic-ai/sdk` 1.25.0 (R4) | Accepted |
| Research decisions R2, R5, R7, R8 and R9 | Accepted |
| Integration-test approach (§9.1) | Confirmed |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-004 — Agreement on test questions

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/test-questions.md` |
| Artifact revision (Git SHA) | ae4b07634338e1832025386585087aed2ba85576 |
| Role exercised | Product Owner |
| Scope | Question list for SC-002 (34 in scope) and SC-003 (26 out of scope or misleading); both items under "Readings of the specification to confirm" in `plan.md` |
| "Vacation", "holiday" and "PTO" mean Annual leave | Yes |
| Help is also shown for questions only about another person or an unknown leave type | Yes |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-005 — Added condition: spend limit

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/plan.md`, with `research.md` (R1) |
| Artifact revision (Git SHA) | ae4b07634338e1832025386585087aed2ba85576 |
| Role exercised | Technical Lead |
| Scope | Adds one condition to APR-003. All other decisions in APR-003 remain in effect |
| Decision | Conditionally Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | APR-003, for Conditions / comments only |
| Conditions / comments | A monthly spend limit of $5 must be set on the LeaveFlow workspace in the Claude Console before the first call to the real AI service |

### APR-006 — Task acceptance

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/tasks.md` |
| Artifact revision (Git SHA) | 0a03d12a2fcb973e5bb9b57be71a03e86d8c0c48 |
| Role exercised | Developer |
| Scope | Tasks T001–T042 |
| `/speckit-analyze` findings reviewed | Yes; 0 critical, 0 high, 3 medium, 4 low. F1, F2, E1, E2, C1, C2 and C3 all fixed in this revision |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-007 — QA limitation

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/spec.md` and its implementation in PR #7 |
| Artifact revision (Git SHA) | 3d144829b1465fbb7023f39bde196f1efa81169d |
| Role exercised | Engineering Manager |
| Scope | No separate QA Engineer available; QA performed by the implementing Developer as self-validation (§5.2) |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-28 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-008 — QA completion

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/spec.md` and its implementation in PR #7 |
| Artifact revision (Git SHA) | 3d144829b1465fbb7023f39bde196f1efa81169d |
| Role exercised | QA Engineer |
| Independent / Self-validation | Self-validation; not independent QA |
| Scope | All 19 acceptance scenarios, SC-004 and the short-screen layout (A-3) |
| Evidence | `pilot-log.md`, section 7: QA walk-through, 20 of 20 steps passed. Unit 115, integration 130, end-to-end 20 passed. Real AI service check: all targets reached in run 2 |
| Defects | DEF-001 to DEF-003, found in the advisory AI review, fixed in `d730f1e`; none open |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-28 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | Limitation accepted in APR-007. |

### APR-009 — Business acceptance

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/spec.md` and its implementation in PR #7 |
| Artifact revision (Git SHA) | 29b7f365b2113bfa188a9f031ae0a32b5fc85e60 |
| Role exercised | Product Owner |
| Scope | User Stories 1–3, FR-001 to FR-014, SC-001 to SC-004 |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-28 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | [Fictional users and data only; must not be used with real employees or real leave data until sign-in exists. Known limitations accepted: the AI service can misread a question, but never supplies a number; there is no limit on questions per person; after switching user in one window, another can show the earlier conversation until it is used or reloaded] |

### APR-010 — Merge authorization

| Field | Value |
|---|---|
| Artifact path | `specs/004-leave-balance-questions/` and its implementation in PR #7 |
| Artifact revision (Git SHA) | 32c5ebcc2b0b4b90a6ff09c08ca946e66f6bc9f7 |
| Role exercised | Technical Lead / Release Approver |
| Scope | Merge of PR #7 to `main` |
| Required checks status | `checks` and `e2e` green on `32c5ebcc2b0b4b90a6ff09c08ca946e66f6bc9f7` |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-28 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | Merge only when `checks` and `e2e` pass on the final PR commit |