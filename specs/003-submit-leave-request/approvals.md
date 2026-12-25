# Approval Records: Submit a Leave Request

**Feature**: `specs/003-submit-leave-request/`

**Jira Story**: None – reason: no Jira story exists for this feature

<!-- Human-only, append-only. Constitution §4.3, §5.6, §6.1. -->

## Entries

### APR-001 — Change classification

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/spec.md` |
| Artifact revision (Git SHA) | 958906d0a8e209bf413eb504e431f09d866d570d |
| Role exercised | Technical Lead |
| Scope | Class A – New Feature |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-23 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-002 — Specification approval

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/spec.md` |
| Artifact revision (Git SHA) | 958906d0a8e209bf413eb504e431f09d866d570d |
| Role exercised | Product Owner |
| Scope | Full specification, including assumptions A-1 to A-4 and the proposed exclusions in Out of Scope |
| Critical user journeys designated | "Story 1" |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-23 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-003 — Constitution Check and plan approval

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/plan.md`, with `research.md`, `data-model.md`, `quickstart.md` and `contracts/leave-requests.md` |
| Artifact revision (Git SHA) | c388853d8c656eb096c5e588d44ca303e0f37250 |
| Role exercised | Technical Lead |
| Scope | Constitution Check G1–G12; technical plan; research decisions R1–R15; data model; items under Dependencies & Deviations |
| Constitution Check outcome (G1–G12) | "G1–G12: Pass" |
| Security review of R1 (stand-in users) | Accepted |
| Research decisions R1–R15 | Accepted |
| Integration-test approach (§9.1, D12) | Confirmed |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-23 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | R1: Fictional users and data only; must not be exposed to real employees before sign-in exists |

### APR-004 — Task acceptance

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/tasks.md` |
| Artifact revision (Git SHA) | 0d70bf15f886500be17c6278c20a60083e3fe25a |
| Role exercised | Developer |
| Scope | Tasks T001–T064 |
| `/speckit-analyze` findings reviewed | "Yes; 0 critical, 0 high, 3 medium, 4 low. E1, C1, C2, C3 and A1 fixed; F1 and E2 accepted" |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-23 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-005 — Plan re-approval after quickstart update

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/plan.md`, with `research.md`, `data-model.md`, `quickstart.md` and `contracts/leave-requests.md` |
| Artifact revision (Git SHA) | 22888529073fb6cbbbf8fe47803623ce1f313864 |
| Role exercised | Technical Lead |
| Scope | Changes to `quickstart.md` since APR-003: result column, walk-through header, steps 11–12 and recorded results. Other artifacts unchanged |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |  
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | APR-003 |
| Conditions / comments | Carry over the R1 condition from APR-003: Fictional users and data only; must not be exposed to real employees before sign-in exists |

### APR-006 — Acceptance of fix tasks

| Field | Value |
|---|---|
| Artifact path | `specs/003-submit-leave-request/tasks.md` |
| Artifact revision (Git SHA) | 95d05a286b0e1bab163a0455584c3ca28547ba28 |
| Role exercised | Developer |
| Scope | Added tasks T065–T070 (Phase 9), their execution order, and the plan reference to APR-005. Tasks T001–T064 unchanged since APR-004 except for completion checkboxes |
| `/speckit-analyze` findings reviewed | "Yes; 0 critical, 0 high, 2 medium, 3 low. C1, E1, C2 and C3 to be handled during implementation; F1 accepted" |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-25 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |