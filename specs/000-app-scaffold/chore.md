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

- [ ] T001 Run `create-next-app@16.5.3` in a temporary directory with TypeScript, Tailwind, ESLint, App Router, `src/` directory, npm, import alias `@/*`, then copy the generated project into the repository root. Never overwrite existing repository files (`AGENTS.md`, `CLAUDE.md`, `.specify/`, `.claude/`, `specs/`); merge `.gitignore` instead of replacing it. Report any generated agent-instruction files rather than adding them. Remove sample assets not needed by the default page.
- [ ] T002 Confirm `tsconfig.json` has `"strict": true`; add `"engines": { "node": ">=20.9.0" }` to `package.json`.
- [ ] T003 Add Prettier and `eslint-config-prettier`; add `.prettierrc` and `.prettierignore`; wire Prettier into the ESLint config so they don't conflict.
- [ ] T004 Add Prisma 7.10.1 and the SQLite driver adapter (D3); create `prisma/schema.prisma` with SQLite datasource and client generator, no models; add `src/data/prisma.ts` exporting a single client instance.
- [ ] T005 Create `src/application/`, `src/domain/`, `src/data/` with README files describing each layer's responsibility (§3).
- [ ] T006 Add `.env.example` with `DATABASE_URL="file:./dev.db"`; ensure `.env*` (except `.env.example`), `*.db`, `node_modules/`, `.next/`, `coverage/`, `playwright-report/`, `test-results/` are in `.gitignore`.
- [ ] T007 Add Vitest with two projects or configs: `unit` (tests/unit) and `integration` (tests/integration).
- [ ] T008 Add a unit test in `tests/unit/` that verifies the test setup runs (no business logic exists to test).
- [ ] T009 Add an integration test helper and test in `tests/integration/` implementing D12: create a temp SQLite file, run migrations against it, connect through Prisma, run `SELECT 1`, delete the file.
- [ ] T010 Add Playwright (Chromium) with config that starts the app; add `tests/e2e/smoke.spec.ts` checking the home page loads.
- [ ] T011 Add npm scripts: `typecheck` (`tsc --noEmit`), `lint`, `format`, `format:check`, `test:unit`, `test:integration`, `test:e2e`, `build`, `db:validate` (`prisma validate`).
- [ ] T012 Update `AGENTS.md` "Repository state" with the real commands.
- [ ] T013 Run every script in T011 and record each command and its actual result in §5.

## 5. Validation Results *(filled in during T013)*

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | |
| Lint | `npm run lint` | |
| Format | `npm run format:check` | |
| Unit tests | `npm run test:unit` | |
| Integration tests | `npm run test:integration` | |
| End-to-end tests | `npm run test:e2e` | |
| Build | `npm run build` | |
| Prisma schema | `npm run db:validate` | |

**Integration-test approach outcome (D12, for Technical Lead review)**: [to be filled]

**Deviations from this chore record**: [None, or list — each requires Technical Lead decision]
