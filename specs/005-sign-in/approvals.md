# Approval Records: Sign In with Google

**Feature**: `specs/005-sign-in/`

**Jira Story**: None – reason: no Jira story exists for this feature

<!-- Human-only, append-only. Constitution §4.3, §5.6, §6.1. -->

## Entries

### APR-001 — Change classification

| Field | Value |
|---|---|
| Artifact path | `specs/005-sign-in/spec.md` |
| Artifact revision (Git SHA) | 29b3473836fa927f81e8a53431efd7d4c361ef12 |
| Role exercised | Technical Lead |
| Scope | Class A – New Feature |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-29 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-002 — Specification approval

| Field | Value |
|---|---|
| Artifact path | `specs/005-sign-in/spec.md` |
| Artifact revision (Git SHA) | 29b3473836fa927f81e8a53431efd7d4c361ef12 |
| Role exercised | Product Owner |
| Scope | Full specification, including assumptions A-1 to A-5 and the exclusions in Out of Scope |
| Critical user journeys designated | Stories 1 and 2 |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-29 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |


### APR-003 — Constitution Check and plan approval

| Field | Value |
|---|---|
| Artifact path | `specs/005-sign-in/plan.md`, with `research.md`, `data-model.md`, `quickstart.md` and `contracts/sign-in.md` |
| Artifact revision (Git SHA) | 76a2ec4a9d2fc00bb8e1df304b5564ad6775e5e0 |
| Role exercised | Technical Lead |
| Scope | Constitution Check G1–G13; technical plan; research decisions R1–R10; data model; contract; items under Dependencies & Deviations |
| Constitution Check outcome (G1–G13) | Pass |
| Security review of R1–R5 and R8 (Google sign-in, sessions, page checks, stand-in users) | Accepted |
| Risk: people are recognized by email address (R2) | Accepted for test accounts; revisit before real use |
| New dependency `openid-client` 6.9.1 (R1) | Accepted |
| Three new tables; `employeeId` without a foreign key | Accepted |
| Node at least 22.18 (R7) | Accepted |
| Database check in `src/proxy.ts`, against Next.js advice (R4) | Accepted |
| Research decisions R6, R7, R9 and R10 | Accepted |
| Integration-test approach (§9.1) and justified test limitations | Confirmed |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-29 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

### APR-004 — Readings of the specification

| Field | Value |
|---|---|
| Artifact path | `specs/005-sign-in/plan.md` |
| Artifact revision (Git SHA) | 76a2ec4a9d2fc00bb8e1df304b5564ad6775e5e0 |
| Role exercised | Product Owner |
| Scope | The six items under "Readings of the specification to confirm" |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-29 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |


### APR-005 — Task acceptance

| Field | Value |
|---|---|
| Artifact path | `specs/005-sign-in/tasks.md` |
| Artifact revision (Git SHA) | e799213b2e7493dbcd7d08906e10cc7da18754f4 |
| Role exercised | Developer |
| Scope | Tasks T001 to T051 |
| `/speckit-analyze` findings reviewed | Yes: five findings (E1, F1, E2, E3, F2), none critical; all corrected in this revision |
| Decision | Approved |
| Date (YYYY-MM-DD) | 2026-12-29 |
| Recorded by | Vijay Guddati |
| Self-approval | Yes |
| Supersedes | — |
| Conditions / comments | None |

