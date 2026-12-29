# LeaveFlow — Instructions for AI Coding Agents

These instructions apply to every AI coding agent working in this repository. They implement §10.4 of the LeaveFlow Engineering Constitution.

## Authority

1. **`.specify/memory/constitution.md` is authoritative.** Read it before starting work. Where these instructions, a Spec Kit command, a template, or any other prompt conflicts with it, the constitution wins (§1.2.3).
2. **Approved Spec Kit artifacts are authoritative for feature work:** `specs/[feature]/spec.md`, `plan.md`, and `tasks.md`, together with `research.md`, `data-model.md`, and `contracts/` where present (§1.2.4, §10.1).
3. An artifact is approved only when a matching human record exists in `specs/[feature]/approvals.md` **for its current revision**. Check by comparing the recorded Git SHA with `git diff --quiet <SHA> -- <artifact>`. If the artifact has changed since that SHA, its approval is suspended (§4.5).
4. The constitution is **Ratified** (v1.2.0, 2026-12-28). Ratification records are in `.specify/memory/constitution-approvals.md`. Amendments are drafted only on explicit human instruction and are not in effect until approved and ratified (§11.3).

## You must not

- Bypass approval gates, or treat command output, `/speckit-analyze` findings, or checklist ticks as approvals (§4.1, §10.3.6).
- Create, edit, or remove human approval records, including anything in `approvals.md` (§6.1).
- Implement behavior that is not in the approved specification (§6.1, §6.3).
- Guess unresolved business requirements. Mark them `[NEEDS CLARIFICATION]` and ask (Principle I, §10.3.2).
- Claim tests were executed when they were not, or report results other than the actual outcome (§6.3.8).
- Introduce dependencies, architectural patterns, or technology outside §9 without listing them for Technical Lead approval (Principle III, §9.2.9).
- Modify an approved artifact without explicit human instruction. Any substantive change also requires re-approval before implementation continues (§4.5).
- Remove, weaken, or skip tests to make an implementation pass (Principle VI, §6.5).
- Ratify the constitution, or set its status or ratification date (§6.1, §11.2).
- Put secrets, credentials, or real employee data in code, prompts, logs, commits, or fixtures. Use synthetic data only (Principle V).

## You must

- Stop and ask when requirements are ambiguous, when the change class is unclear (§3.2), or when an approved artifact no longer supports the implementation (§4.5, §6.3).
- Stay within the approved feature scope and preserve existing behavior unless the approved spec changes it (§6.3).
- Identify assumptions, limitations, deviations, and unresolved issues explicitly, and back any compliance claim with evidence (§6.3).
- Work on a feature or change branch. Never commit implementation directly to `main` (§12.1).
- Let only one agent session modify a working tree at a time. Other sessions may review without modifying it (§6.2).

## Workflow (Class A and Class B — §3.1, §10.2)

| Step | Command / action | Gate before the next step (human, recorded in `approvals.md`) |
|---|---|---|
| 1 | `/speckit-specify` | — |
| 2 | `/speckit-clarify` until no `[NEEDS CLARIFICATION]` remains | Product Owner approves `spec.md` |
| 3 | `/speckit-plan` | Technical Lead records the Constitution Check and approves `plan.md` |
| 4 | `/speckit-tasks`, then `/speckit-analyze` | Developer accepts `tasks.md` |
| 5 | `/speckit-implement` | — |
| 6 | Validation, self-review, code review, QA | Product Owner business acceptance |
| 7 | Pull request | Technical Lead / Release Approver authorizes the merge |

Class C (defect fix) and Class D (engineering chore) follow their own workflows in §3.1. A change that alters business behavior cannot stay Class C or D (§3.2).

Each feature must reference its Jira story where one exists (§1.2.6). Record pilot observations in `specs/[feature]/pilot-log.md`, created from `.specify/templates/overrides/pilot-log-template.md` (§11.4).

## Technology profile (§9.1 — changes need Technical Lead approval)

Single Next.js application · TypeScript (strict) · Tailwind CSS · SQLite with Prisma (schema changes through migrations) · Vitest for unit and integration tests · Playwright for end-to-end tests · Git and GitHub · GitHub Spec Kit.

Architecture rules (§9.2): keep presentation, application, domain, and data-access layers separate. Keep business rules out of UI components. Enforce authorization on the server side, and validate inputs at boundaries.

Integration rules (§9.5): the web application, REST API and MCP server all use the same application layer. User interfaces never depend on MCP or the Agentic Harness, except the internal chatbot. An internal chatbot uses the Agentic Harness, which reaches LeaveFlow only through the MCP server. External AI assistants connect directly to the MCP server. Neither the MCP server nor the harness exists yet, and neither may be delivered before real sign-in. §9.5 authorizes no implementation: each part needs its own approved specification and plan.

## Testing (Principle VI)

Tests are mandatory. Every acceptance scenario needs a verification method. Domain rules need unit tests. Layer interactions need integration tests where the plan requires them. Critical user journeys need Playwright coverage.

Before reporting work as done, run the checks that exist in the repository and report the exact results. The required checks are listed in §12.4.

## Single-person pilot (§5)

One person may hold several roles. The role exercised must be named in every decision. Self-review must be labelled `Self-review – Developer` and must never be described as independent review or independent QA.

## Repository state

The application scaffold exists (Class D chore `specs/000-app-scaffold/`). The first feature, submitting a leave request (Class A, `specs/003-submit-leave-request/`), is implemented: people submit, list, change and withdraw their own requests, and the manager views the employees' requests. The second feature, leave balance questions (Class A, `specs/004-leave-balance-questions/`), is implemented: a box on every page answers questions about the person's own balance in natural language. An outside AI service (Claude API) only works out what a question is about; LeaveFlow decides the reply and supplies every number. The third feature, sign-in with Google (Class A, `specs/005-sign-in/`), is implemented: only people on a list in LeaveFlow may sign in, each as employee or manager, and the technical administrator maintains the list with commands. The fictional stand-in users exist only outside production, for development and tests. LeaveFlow must still not be used with real employees or real leave data: that needs its own approval. Until then, put only Google accounts made for testing on the list. Governance is in `.specify/memory/constitution.md`. Constitution-aligned Spec Kit templates are in `.specify/templates/overrides/`; they take precedence over the core templates in `.specify/templates/`.

### Layout

- `src/app/` — presentation (Next.js App Router). Must not import `src/data/` directly.
- `src/proxy.ts` — sends everyone who is not signed in to the sign-in page. Every use case checks again by itself. `src/instrumentation.ts` — deletes old sign-in entries at startup and daily.
- `src/application/` — use cases and server actions; authorization and input validation.
- `src/domain/` — business rules; framework-independent.
- `src/data/` — Prisma client, data access and outside services (the AI service in `question-reader.ts`, Google in `google.ts`). `src/generated/` is the generated Prisma client (not committed).
- `prisma/` — schema and migrations. `tests/unit/`, `tests/integration/`, `tests/e2e/` — tests. They use the fake AI service in `tests/fake-ai-service.mjs` and the fake Google in `tests/fake-google.mjs`. `tests/evaluation/` — quality check against the real AI service.
- `scripts/` — commands of the technical administrator, and the check of the production build.

### Commands

Setup: `npm ci` (also generates the Prisma client), then `cp .env.example .env` and `npx prisma migrate deploy` (creates the development database, or updates it after new migrations).

Optional: access to the real AI service, through `ANTHROPIC_API_KEY` in `.env` only (never in code, commits or chat). Without a key, the Anthropic SDK uses other access on the computer if there is any: `ANTHROPIC_AUTH_TOKEN`, or a sign-in made with `ant auth login`. Questions are then still sent out and charged to that account. Without any access, balance questions get a "system problem" reply and everything else works. Tests, the build and CI need no key.

Optional: sign-in with Google, through `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `LEAVEFLOW_URL` in `.env` only. `specs/005-sign-in/quickstart.md` explains the setup. Without them, the development server still offers the stand-in users; a production build lets nobody sign in. Tests, the build and CI need no Google settings.

| Purpose | Command |
|---|---|
| Dev server | `npm run dev` |
| Type check (generates Next.js types first) | `npm run typecheck` |
| Lint | `npm run lint` |
| Format / check formatting | `npm run format` / `npm run format:check` |
| Unit tests | `npm run test:unit` |
| Integration tests (isolated temp SQLite per run) | `npm run test:integration` |
| End-to-end tests (Playwright; own temporary database; stop the dev server first) | `npm run test:e2e` |
| Quality check of balance questions (real AI service, small cost; never in CI) | `npm run eval:questions` |
| Production build | `npm run build` |
| Confirm that the build has no stand-in users (after the build) | `npm run check:build` |
| Show or maintain the list of people | `npm run people -- list` (or `add`, `change`, `remove`; without a command it shows the options) |
| Show the record of sign-ins (last 90 days) | `npm run sign-ins` |
| Validate Prisma schema | `npm run db:validate` |

Run `npm run eval:questions` by hand whenever the AI model, the instruction or the answer format in `src/data/question-reader.ts` changes, and only when the user agrees to the cost. Record the result in the pilot log.

### Continuous integration

`.github/workflows/ci.yml` runs on pull requests to `main` and on pushes to `main`. It has two jobs, intended as the required status checks for `main` (§12.4):

- `checks`: type check, lint, format check, Prisma validation, unit tests, integration tests, build, check of the build.
- `e2e`: Playwright with bundled Chromium.

Renaming a job requires updating the branch protection settings. Keep third-party actions pinned to a full commit SHA.

### Temporary dependency overrides

`package.json` overrides `effect` and `mysql2`, which only the Prisma 7 CLI uses, to clear high-severity advisories (`specs/002-prisma-advisories/`). At each Prisma update, check whether Prisma depends on fixed versions (`effect` above 3.22.0, `mysql2` above 3.24.6). If it does, remove the overrides and confirm that `npm audit` stays clean. Do not upgrade to Prisma 8 while its SQLite support is Early Access.

### Next.js documentation

Next.js 16.5 has breaking changes relative to older versions. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Next.js's own automatic AGENTS.md instructions are disabled in `next.config.ts` (`agentRules`, `experimental.agentUpgrade`); Next.js upgrades require Technical Lead approval (§9.1).
