# Chore: Application Scaffold

**Change Class**: Class D – Engineering Chore *(§3.1; no business behavior)*

**Jira Story**: None – reason: pre-feature engineering setup

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — §4.4)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — §4.3). Implementation does not begin until the Technical Lead approval and Developer task acceptance for this file's committed revision are recorded there.

## 1. Task and Rationale

Create the initial LeaveFlow application skeleton so that the first Class A feature can be implemented, tested, and delivered under the constitution.

- §12.4 requires CI checks (type check, lint, unit, integration, Playwright, build, Prisma validation) before the first feature is delivered. They need an application to run against.
- §9.1 requires the Technical Lead to validate the integration-test approach (Vitest against an isolated SQLite test database) against the actual application before it becomes a standard.
- §9.2 requires a layered structure. Establishing it once avoids each feature inventing its own.

**Out of scope**: any business behavior, data model entities, authentication, UI beyond the default page, CI configuration (separate chore, needs a GitHub remote), and deployment.

## 2. Technical Decisions *(require Technical Lead approval — §9.1, §9.2.9, §9.3)*

| ID | Decision | Choice | Rationale |
|---|---|---|---|
| D1 | Next.js version and router | Next.js 16.5.3, App Router | Latest stable. Server actions and server components support server-side authorization and the layer split (§9.2). |
| D2 | Prisma version | Prisma 7.10.1 (`prisma`, `@prisma/client`) | Latest stable. npm's `latest` tag is a pre-release (8.0.0-rc), which is avoided. |
| D3 | SQLite driver | `@prisma/adapter-better-sqlite3` 7.10.1 | Prisma 7 connects through a driver adapter. Exact package set to be confirmed during T004; any difference is reported before proceeding. |
| D4 | Lint and format | ESLint (Next.js config, `eslint-config-next` 16.5.3) + Prettier, with `eslint-config-prettier` | Most common Next.js setup. §9.1 names no tool; this adds one. |
| D5 | Package manager | npm 10 (installed) | No extra tooling. Lockfile `package-lock.json` committed. |
| D6 | Unit and integration testing | Vitest (current stable) | Named in §9.1. |
| D7 | End-to-end testing | Playwright (`@playwright/test`, current stable), Chromium only initially | Named in §9.1. More browsers can be added by a later decision. |
| D8 | Styling | Tailwind CSS (version installed by create-next-app 16.5.3) | Named in §9.1. |
| D9 | TypeScript | Strict mode, version installed by create-next-app 16.5.3 (must satisfy `eslint-config-next`: `>=4.8.4 <6.1.0`) | §9.2.6. |
| D10 | Runtime | Node.js 22 (installed); `engines` set to `>=20.9.0` (Next.js 16 requirement) | |
| D11 | Source layout | See §3 | §9.2.2 layer separation. |
| D12 | Integration-test approach | Each integration test run creates a fresh SQLite file under a temp directory, applies migrations, and deletes it afterwards. Never uses the development database. | Validates §9.1. Outcome recorded in §5 for Technical Lead review. |

"Current stable" means the version npm marks `latest` at install time, provided it is not a pre-release. Exact installed versions are pinned in `package-lock.json` and listed in the PR or final report.

## 3. Source Layout (D11)

```text
prisma/
├── schema.prisma          # datasource + generator only; no models yet
└── migrations/
src/
├── app/                   # Presentation: Next.js routes, pages, UI components
├── application/           # Use cases / server actions orchestrating domain logic
├── domain/                # Business rules (framework-independent)
└── data/                  # Prisma client and data access
tests/
├── unit/                  # Vitest
├── integration/           # Vitest + isolated SQLite (D12)
└── e2e/                   # Playwright
```

Rules: `src/app` must not import `src/data` directly; business rules live only in `src/domain` (§9.2.3). Empty layer folders get a short README stating their purpose.

## 4. Tasks *(require Developer acceptance before implementation)*

- [x] T001 Run `create-next-app@16.5.3` in a temporary directory with TypeScript, Tailwind, ESLint, App Router, `src/` directory, npm, import alias `@/*`, then copy the generated project into the repository root. Never overwrite existing repository files (`AGENTS.md`, `CLAUDE.md`, `.specify/`, `.claude/`, `specs/`); merge `.gitignore` instead of replacing it. Report any generated agent-instruction files rather than adding them. Remove sample assets not needed by the default page.
- [x] T002 Confirm `tsconfig.json` has `"strict": true`; add `"engines": { "node": ">=20.9.0" }` to `package.json`.
- [x] T003 Add Prettier and `eslint-config-prettier`; add `.prettierrc` and `.prettierignore`; wire Prettier into the ESLint config so they don't conflict.
- [x] T004 Add Prisma 7.10.1 and the SQLite driver adapter (D3); create `prisma/schema.prisma` with SQLite datasource and client generator, no models; add `src/data/prisma.ts` exporting a single client instance.
- [x] T005 Create `src/application/`, `src/domain/`, `src/data/` with README files describing each layer's responsibility (§3).
- [x] T006 Add `.env.example` with `DATABASE_URL="file:./dev.db"`; ensure `.env*` (except `.env.example`), `*.db`, `node_modules/`, `.next/`, `coverage/`, `playwright-report/`, `test-results/` are in `.gitignore`.
- [x] T007 Add Vitest with two projects or configs: `unit` (tests/unit) and `integration` (tests/integration).
- [x] T008 Add a unit test in `tests/unit/` that verifies the test setup runs (no business logic exists to test).
- [x] T009 Add an integration test helper and test in `tests/integration/` implementing D12: create a temp SQLite file, run migrations against it, connect through Prisma, run `SELECT 1`, delete the file.
- [x] T010 Add Playwright (Chromium) with config that starts the app; add `tests/e2e/smoke.spec.ts` checking the home page loads.
- [x] T011 Add npm scripts: `typecheck` (`tsc --noEmit`), `lint`, `format`, `format:check`, `test:unit`, `test:integration`, `test:e2e`, `build`, `db:validate` (`prisma validate`).
- [x] T012 Update `AGENTS.md` "Repository state" with the real commands.
- [x] T013 Run every script in T011 and record each command and its actual result in §5.

### Follow-up tasks *(added 2026-12-23; accepted in APR-004 and APR-005)*

Source: advisory AI review of the scaffold at `cd87eb8`. Implementation requires Developer acceptance of T014–T019 recorded in approvals.md (§4.5). T015 also requires Technical Lead approval because it changes D10.

- [x] T014 In `vitest.config.ts`, set `hookTimeout: 60_000` for the `integration` project. `prisma migrate deploy` runs inside `beforeAll`, where Vitest's default limit is 10 s; integration runs took 5.7 s and 8.6 s in total on 2026-12-23.
- [x] T015 **(changes D10 and T002; needs Technical Lead approval)** In `package.json`, change `engines.node` from `>=20.9.0` to `^22.13.0 || ^24.0.0`, and update `package-lock.json` to match. Vitest 5.1.2 requires `^22.12.0 || ^24.0.0 || >=26.0.0`; ESLint 10.17.0 requires `^20.19.0 || ^22.13.0 || >=24`.
- [x] T016 In `eslint.config.mjs`, add a `no-restricted-imports` rule for `src/app/**` that rejects imports from `src/data/`, by alias or relative path (§3). Confirm that lint fails on a sample violation and passes on the current code.
- [x] T017 In `tests/integration/test-database.ts`, delete the temporary directory if setup fails, and rethrow the original error. In `tests/integration/database.test.ts`, make `afterAll` safe when setup did not complete.
- [x] T018 In `tests/unit/setup.test.ts`, correct the comment that claims the test verifies the `@/` path alias, which it does not. Keep the existing test.
- [x] T019 In `src/app/globals.css`, use the configured Geist font (`--font-geist-sans`) for body text instead of Arial, keeping Arial, Helvetica and sans-serif as fallbacks.

After implementation, re-run every check in §5 and record the actual results.

## 5. Validation Results *(filled in during T013, 2026-12-22)*

Run on macOS 13.7.8, Node 22.23.4, npm 10.9.10. Each command was executed; results are as reported by the tool.

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass (exit 0, no errors) |
| Lint | `npm run lint` | Pass (exit 0, no findings) |
| Format | `npm run format:check` | Pass ("All matched files use Prettier code style!") |
| Unit tests | `npm run test:unit` | Pass (1 file, 1 test) |
| Integration tests | `npm run test:integration` | Pass (1 file, 2 tests) |
| End-to-end tests | `npm run test:e2e` | Pass (1 test, Chromium via installed Google Chrome — see DEV-3) |
| Build | `npm run build` | Pass (routes `/` and `/_not-found`, static) |
| Prisma schema | `npm run db:validate` | Pass ("The schema at prisma/schema.prisma is valid") |

**Installed versions**: next 16.5.3, react / react-dom 19.3.1, typescript 5.9.3, tailwindcss 4.3.3 (+ @tailwindcss/turbopack 4.3.3), eslint 10.17.0, eslint-config-next 16.5.3, prettier 3.10.3, eslint-config-prettier 10.2.0, prisma / @prisma/client / @prisma/adapter-better-sqlite3 7.10.1, vitest 5.1.2, @playwright/test 1.66.1, @types/node 22.20.8. Exact tree pinned in `package-lock.json`.

**Integration-test approach outcome (D12, for Technical Lead review)**: Works as designed. `tests/integration/test-database.ts` creates a SQLite file in a new OS temp directory, runs `prisma migrate deploy` against it, connects with `createPrismaClient()` from `src/data/client.ts`, and deletes the directory afterwards; no `leaveflow-test-*` directories remained after the run. A test asserts the URL is not the development database. The application singleton (`src/data/prisma.ts`) refuses to start without `DATABASE_URL`, so tests cannot fall back to the dev database by accident. **Limitation**: there are no migrations yet, so `migrate deploy` applied nothing; the migration step should be re-checked when the first feature adds a model.

**Deviations from this chore record** *(each requires Technical Lead decision — record in approvals.md)*:

| ID | Deviation | Reason | Status |
|---|---|---|---|
| DEV-1 | `next.config.ts` sets `agentRules: false` and `experimental.agentUpgrade: false`; Next.js-generated `AGENTS.md` not copied; Next.js docs pointer added to our `AGENTS.md` instead | Next.js 16.5 writes and re-adds instruction blocks in `AGENTS.md` on `next dev`; the upgrade block conflicts with §9.1. Verified `AGENTS.md` unchanged after `next dev` and `next build` | Chosen by Technical Lead in session 2026-12-22; record pending |
| DEV-2 | `@types/node` changed from `^20` (create-next-app default) to `^22` (installed 22.20.8) | Vitest 5.1.2 requires `@types/node` `^22 \|\| >=24`; matches installed Node 22 (D10) | Pending TL decision |
| DEV-3 | On macOS, Playwright uses the installed Google Chrome (`channel: "chrome"`) instead of Playwright's bundled Chromium; Linux/CI unchanged | Playwright 1.66.1 does not support its bundled Chromium on macOS 13 ("Playwright does not support chromium on mac13") | Pending TL decision |
| DEV-4 | `npm audit` reports 4 high-severity advisories, all through the `prisma` CLI (devDependency): `mysql2` ≤3.24.6 (GHSA-f763-mv98-7rv9) and `effect` ≤3.22.0 via `@prisma/config` | npm's suggested fix downgrades to Prisma 6, reversing D2. LeaveFlow uses SQLite; `mysql2` is not used at runtime. Options: accept until a Prisma 7.x fix, or revisit D2 | Pending TL decision |
| DEV-5 | Minor implementation details: `postinstall: prisma generate`; generated client in `src/generated/prisma` (gitignored); `src/data/` split into `client.ts` (factory) and `prisma.ts` (app singleton); `prisma init --no-skills` (Prisma otherwise installs agent skills into `.claude/`); `.env` loaded in `prisma.config.ts` via `process.loadEnvFile` instead of adding `dotenv`; `prisma7.config.ts` renamed to `prisma.config.ts`; create-next-app defaults kept (`cacheComponents`, `partialPrefetching`, Turbopack, `next/font/google` Geist fonts — the build downloads fonts, so CI needs network access) | Within D1–D12 intent; listed for visibility | Pending TL review |

### Follow-up validation (T014–T019, 2026-12-23)

Run on the working tree based on `b1f8687`, Node 22.23.4. The results above are from the original T013 run.

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | Pass |
| Format | `npm run format:check` | Pass |
| Unit tests | `npm run test:unit` | Pass (1 test) |
| Integration tests | `npm run test:integration` | Pass (2 tests, 10.48 s, run alongside five other checks) |
| End-to-end tests | `npm run test:e2e` | Pass (1 test, installed Google Chrome) |
| Build | `npm run build` | Pass |
| Prisma schema | `npm run db:validate` | Pass |
| T016 rule | ESLint on sample imports | Alias and relative imports of `src/data` from `src/app` rejected; `src/application` import from `src/app`, and `src/data` import from `src/application`, allowed |
| T017 cleanup | Integration tests with a forced migration failure | Failed as expected with the original error; no temporary directory left |
| T019 font | Computed body font in Chrome, production build | Geist, loaded |
