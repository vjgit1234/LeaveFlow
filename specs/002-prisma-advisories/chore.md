# Chore: Resolve Prisma Security Advisories

**Change Class**: Class D – Engineering Chore *(proposed; §3.1; no business behavior)*

**Jira Story**: None – reason: pre-feature engineering setup

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4)*

**Approvals**: Recorded separately in `specs/002-prisma-advisories/approvals.md` (human-only — §4.3; not created yet). Implementation does not begin until the Technical Lead approval and Developer task acceptance for this file's committed revision are recorded there.

## 1. Task and Rationale

Clear the 4 high-severity `npm audit` findings accepted with a condition in DEV-4 of `specs/000-app-scaffold/chore.md` (APR-003: "recheck for a Prisma fix before the first feature is delivered").

The findings come from two packages used by the Prisma CLI, a development dependency:

| Package | Installed | Vulnerable | Advisory |
|---|---|---|---|
| `effect` (through `@prisma/config`) | 3.20.0 | `<=3.22.0` | GHSA-7589-6fvf-x4pw |
| `mysql2` (through `prisma`) | 3.24.4 | `<=3.24.6` | GHSA-f763-mv98-7rv9 |

The other two findings are `@prisma/config` and `prisma`, reported because they depend on these packages.

This chore started as an evaluation of Prisma 8, which `npm audit` offers as the fix. The evaluation (§3) does not support upgrading now.

**Out of scope**: business behavior, data models, migrating to Prisma 8, and other dependency updates.

## 2. Technical Decisions *(require Technical Lead approval — §9.1, §9.2.9)*

| ID | Decision | Choice | Rationale |
|---|---|---|---|
| P1 | Prisma version | Stay on Prisma 7.10.1 (D2 unchanged) | SQLite support in Prisma 8 is Early Access, while §9.1 requires SQLite. Prisma states that Prisma 7 receives bug and security fixes until 22 June 2028. |
| P2 | Fix for the advisories | In `package.json`, add npm `overrides` with exact versions: `effect` 3.22.6 and `mysql2` 3.27.0 | Clears all 4 findings with no change to Prisma or application code. |
| P3 | Lifetime of the overrides | Temporary. Remove them when a Prisma 7 release depends on fixed versions. Check at each Prisma update. | Overrides select versions that Prisma did not pin or necessarily test. |
| P4 | Prisma 8 | Reconsider when its SQLite support is Generally Available, as a separate chore | See §3. |

**Risk of P2**: `@prisma/config` 7.10.1 pins `effect` 3.20.0 and `prisma` 7.10.1 pins `mysql2` 3.24.4, so these combinations are not ones Prisma declares. Both overrides stay within the same major version. In this project only the Prisma CLI brings in either package, and LeaveFlow does not use MySQL. The trial ran `generate`, `validate` and `migrate deploy` successfully, but no migrations exist yet.

## 3. Evidence (2026-12-23)

Trials ran in temporary clones of `02d26f3` (macOS, Node 22.23.4). The repository's own dependencies were not changed.

### Prisma 8.0.1

- Released on 2026-12-22, one day before this evaluation.
- It is a different architecture, not a version bump. `@prisma/client` and `@prisma/adapter-better-sqlite3` have no 8.0.1 release; SQLite uses a new package, `@prisma/orm-sqlite`, at `8.0.1-ea.0`.
- `prisma generate`, `prisma validate` and `prisma migrate deploy` are rejected as Prisma 7 commands. The schema workflow, client code, integration-test helper, npm scripts and CI would all need rework.
- With only the `prisma` package upgraded, `npm audit` still reported 1 high-severity finding, in `tar`, with a fix available through `npm audit fix`.
- Prisma's documentation lists PostgreSQL as Generally Available and SQLite as Early Access, described as "Published so you can try it, and it may have known bugs".

Sources: [supported databases](https://www.prisma.io/docs/orm/supported-databases), [versioning and support](https://www.prisma.io/docs/versioning-and-support).

### Prisma 7.10.1 with overrides (P2)

| Check | Result |
|---|---|
| `npm audit` | 0 vulnerabilities |
| `npm ci` from the updated lockfile, after removing `node_modules` | Pass |
| `typecheck`, `lint`, `format:check`, `test:unit`, `test:integration`, `db:validate`, `build`, `test:e2e` | All pass |
| Lockfile changes | `effect` and `mysql2` updated; `named-placeholders` removed, as `mysql2` no longer needs it |

## 4. Tasks *(require Developer acceptance before implementation)*

- [x] T001 In `package.json`, add the `overrides` in P2, and update `package-lock.json` with `npm install`. Confirm that the lockfile changes match §3.
- [x] T002 In `AGENTS.md`, note that the overrides are temporary, why they exist, and when to remove them (P3).
- [x] T003 Run `npm ci`, `npm audit` and all eight local checks, and record the actual results in §5.
- [x] T004 Push the branch and open the pull request, when the user asks. Confirm that `checks` and `e2e` pass, and record the run link in §5.

## 5. Validation Results *(filled in during T003–T004)*

| Check | Command / method | Result |
|---|---|---|
| Clean install | `npm ci` | Pass, 2026-12-23 (macOS, Node 22.23.4). Lockfile identical to the trial in §3 |
| Audit | `npm audit` | 0 vulnerabilities, 2026-12-23 |
| Local checks | Eight npm scripts listed in `AGENTS.md` | All pass, 2026-12-23: `typecheck`, `lint`, `format:check`, `db:validate`, `test:unit` (1 test), `test:integration` (2 tests), `build`, `test:e2e` (1 test, installed Google Chrome) |
| CI | GitHub Actions, PR #4 at `ce60fe2` | `checks` and `e2e` pass, 2026-12-23: [run 51277821974](https://github.com/vjgit1234/LeaveFlow/actions/runs/51277821974) |

**Deviations from this chore record**: None
