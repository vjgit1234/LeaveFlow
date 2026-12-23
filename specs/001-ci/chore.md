# Chore: Continuous Integration

**Change Class**: Class D – Engineering Chore *(proposed; §3.1; no business behavior)*

**Jira Story**: None – reason: pre-feature engineering setup

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4)*

**Approvals**: Recorded separately in `specs/001-ci/approvals.md` (human-only — §4.3; not created yet). Implementation does not begin until the Technical Lead approval and Developer task acceptance for this file's committed revision are recorded there.

## 1. Task and Rationale

Run the repository's checks automatically in GitHub Actions and require them before a merge to `main`.

- §12.4 requires automated CI checks before the first feature is delivered, and requires `main` to be protected by those checks.
- Checks have only run on one developer machine so far. A trial on 2026-12-23 in a clean clone of `de47874`, without a `.env` file, found a problem hidden by local state (§3).

**Out of scope**: business behavior, deployment, release automation, dependency upgrades (including Prisma 8), automated dependency updates, and `npm audit` as a required check (the advisories in DEV-4 of `specs/000-app-scaffold/chore.md` would fail it).

## 2. Technical Decisions *(require Technical Lead approval — §9.1, §9.2.9)*

| ID | Decision | Choice | Rationale |
|---|---|---|---|
| C1 | CI platform | GitHub Actions, one workflow: `.github/workflows/ci.yml` | The repository is on GitHub; no further service is needed. |
| C2 | Triggers | Pull requests targeting `main`, and pushes to `main` | Checks each change before merge and the merged result. |
| C3 | Runner and Node.js | `ubuntu-24.04`, Node.js 22 | Fixed runner image. Node 22 matches local development and the approved `engines` range. |
| C4 | Jobs | `checks`: type check, lint, format, Prisma validation, unit tests, integration tests, build. `e2e`: Playwright. | Two jobs run in parallel with little repeated setup. Each becomes one required status check. |
| C5 | Installation | `npm ci` with the npm download cache from `setup-node` | Installs exactly what `package-lock.json` pins. |
| C6 | Actions used | `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0, `actions/upload-artifact` v7.0.2, each pinned to a full commit SHA | GitHub-maintained only. A SHA cannot be moved to different code, unlike a tag. |
| C7 | Permissions and secrets | `permissions: contents: read`; checkout with `persist-credentials: false`; no repository secrets | Least privilege (Principle V). |
| C8 | Browser | Playwright's bundled Chromium, installed with `npx playwright install --with-deps chromium` | Matches DEV-3: installed Chrome is used on macOS only. |
| C9 | Failure evidence | On `e2e` failure, upload `test-results/` and keep it for 7 days | Allows diagnosis of failures seen only in CI. Tests use synthetic data only. |
| C10 | Superseded runs | Cancel an older run when a newer commit is pushed to the same pull request; never cancel runs on `main` | Avoids waste and keeps a complete result for each `main` commit. |
| C11 | Type check command | Change the `typecheck` script from `tsc --noEmit` to `next typegen && tsc --noEmit` | Required for a clean checkout (§3). `tsc --noEmit` still runs, as §12.4 requires. |
| C12 | Protection of `main` | Require a pull request and passing `checks` and `e2e`; block force pushes and deletion; do not require approving reviews | §12.4: required independent approvals must not be configured where the author cannot satisfy them. |

## 3. Evidence from the clean-clone trial

Run on macOS with Node 22.23.4, not on a Linux runner, in a temporary clone of `de47874` with no `.env` file.

| Check | Result |
|---|---|
| `npm ci` | Pass (38 s) |
| `npm run typecheck` | **Fail**: `src/app/layout.tsx(20,50): error TS2304: Cannot find name 'LayoutProps'` |
| `npm run typecheck` after `npx next typegen`, with earlier `.next` output removed | Pass |
| `npm run lint`, `format:check`, `test:unit`, `test:integration`, `db:validate`, `build` | Pass |
| `CI=1 npm run test:e2e` | Pass (1 test, installed Google Chrome) |

**Cause**: `LayoutProps` is a type that Next.js generates into `.next/`. The type check passes on a machine that has already run `next dev` or `next build`, and fails on a fresh checkout.

**Not yet proven**: behavior on Linux, and with Playwright's bundled Chromium. The first pull-request run will show both.

## 4. Tasks *(require Developer acceptance before implementation)*

- [x] T001 In `package.json`, change `typecheck` to `next typegen && tsc --noEmit` (C11). Confirm that it passes in a clean clone with no `.next/`.
- [x] T002 Add `.github/workflows/ci.yml` implementing C1–C10, with a time limit on each job. Run the existing npm scripts rather than duplicating their commands.
- [x] T003 Update `AGENTS.md` to describe the CI workflow and its two required checks.
- [x] T004 Run all eight local checks and record the actual results in §5.
- [x] T005 Push the branch and open the pull request, when the user asks. Confirm that `checks` and `e2e` pass on GitHub, and record the run link in §5.
- [x] T006 **(human, repository settings)** Configure protection of `main` as described in C12. The check names can be selected after their first run.
- [x] T007 Verify that `main` is protected: the required checks are listed, and a pull request with a failing check cannot be merged. Use a temporary branch, never merged, and record the result in §5.

## 5. Validation Results *(filled in during T004–T007)*

| Check | Command / method | Result |
|---|---|---|
| Local checks | Eight npm scripts listed in `AGENTS.md` | All pass, 2026-12-23 (macOS, Node 22.23.4): `typecheck`, `lint`, `format:check`, `db:validate`, `test:unit` (1 test), `test:integration` (2 tests), `build`, `test:e2e` (1 test, installed Google Chrome) |
| Clean-clone type check | `npm run typecheck` with no `.next/` | Pass, 2026-12-23 (temporary clone of `de47874` with the updated `package.json`) |
| CI `checks` job | GitHub Actions, PR #2 at `9857907` | Pass, 2026-12-23: [run 51265219817](https://github.com/vjgit1234/LeaveFlow/actions/runs/51265219817) |
| CI `e2e` job | GitHub Actions, PR #2 at `9857907` | Pass, 2026-12-23: same run; first run on Linux with bundled Chromium |
| Protection of `main` | T007: PR #3 with a deliberately failing unit test | Ruleset `Protect main` is active with `checks` and `e2e` required (read from the GitHub API). `checks` failed as intended: [run 51266462610](https://github.com/vjgit1234/LeaveFlow/actions/runs/51266462610). Merge blocked, as reported by the repository owner from the PR page; the API still showed `unstable` when last read, before that report. PR #3 closed unmerged |

**Deviations from this chore record**: [None, or list — each requires a Technical Lead decision]

## 6. Open Points for the Technical Lead

1. **GitHub plan** *(resolved 2026-12-23: the repository owner made the repository public, and the ruleset is active)*: the repository appears to be private. Protection of a private repository's branches may need a paid GitHub plan. If it is unavailable, C12 cannot be met and §12.4 stays unsatisfied: the choices are to upgrade the plan, make the repository public, or decide how to handle the constitutional requirement before the first feature is delivered.
2. **Usage**: GitHub Actions minutes for private repositories are limited by plan.
