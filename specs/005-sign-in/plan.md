# Implementation Plan: Sign In with Google

**Branch**: `005-sign-in` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Jira Story**: None – reason: no Jira story exists for this feature | **Change Class**: A (APR-001) | **Spec revision (approved SHA)**: `29b3473836fa927f81e8a53431efd7d4c361ef12` (APR-002)

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field tracks workflow only; approvals.md is authoritative.

## Summary

People sign in with Google. LeaveFlow compares the confirmed email address with its own list, and remembers the sign-in in its database for 12 hours. Every page and action checks the sign-in and the list again on the server, so that removal, role changes and sign-out work at once. An administrator maintains the list with commands on the computer where LeaveFlow runs. The stand-in users remain for development and tests, and are absent from a production build.

Details: [research.md](./research.md) (decisions R1–R10), [data-model.md](./data-model.md), [contracts/sign-in.md](./contracts/sign-in.md), [quickstart.md](./quickstart.md).

## Technical Context

**Application**: Next.js 16.5.3, App Router, single application (§9.2.1)

**Language**: TypeScript (strict mode — §9.2.6)

**UI Styling**: Tailwind CSS

**Storage**: SQLite via Prisma 7.10.1; one migration with three new tables

**Outside service**: Google sign-in (OpenID Connect), through `openid-client` 6.9.1 (new; needs approval)

**Testing**: Vitest (unit), Vitest + isolated SQLite test DB (integration), Playwright (end-to-end), with a fake Google service

**Target Platform**: Current desktop browsers; layout usable on a phone (A-3)

**Performance Goals**: From choosing to sign in to LeaveFlow within 30 seconds (SC-003)

**Constraints**: Test accounts and synthetic data only; tests, build and CI work without a Google account or secret; no secret in code, logs or commits

**Scale/Scope**: A handful of test accounts; 4 stand-in users in development

## Constitution Check

*GATE: Advisory pre-assessment by /speckit-plan. The binding decision is the Technical Lead's, recorded in approvals.md against the committed plan revision, before `/speckit-tasks` runs. Assessed before research and again after design. Before research, G8, G10 and G11 could not be assessed; the other results did not change.*

| # | Gate | Constitution ref | Evidence | Pre-assessment (advisory: Meets / Gap / N/A) |
|---|---|---|---|---|
| G1 | Spec has recorded PO approval; plan references the approved SHA | Principle I, §4.3 | APR-002 at `29b3473`; spec.md unchanged since | Meets |
| G2 | No unresolved [NEEDS CLARIFICATION] affecting this plan | Principle I, §10.3.2 | None in spec.md or in this plan | Meets |
| G3 | Stays within approved scope; no unapproved behavior | Principle III, §6.1 | Contract covers FR-001 to FR-016 only. Six readings of the spec are listed below for confirmation | Meets, subject to confirmation |
| G4 | Single Next.js app; presentation / application / domain / data-access layers separated | §9.2.1–2 | Project Structure below. The commands use the application layer | Meets |
| G5 | Business rules not embedded in UI components | §9.2.3 | Rules in `src/domain/sign-in/` and `src/application/`; pages only word messages | Meets |
| G6 | Data access via Prisma; schema changes via migrations | §9.2.4–5 | One migration; also the commands use Prisma | Meets |
| G7 | TypeScript strict mode maintained | §9.2.6 | `tsconfig.json` unchanged | Meets |
| G8 | Server-side authorization enforced; inputs validated at boundaries | Principle V, §9.2.7–8 | Two server-side checks (R4); Google's reply, the page to open afterwards and command input are checked (contract) | Meets, subject to Technical Lead review of R1–R5 and R8 |
| G9 | No secrets or real employee data; synthetic data only | Principle V | Secret only in the Git-ignored `.env`; test accounts only; fake Google service in tests | Meets |
| G10 | New dependencies / patterns justified and listed below | Principle III, §9.2.9 | One package and one outside service, listed below | Meets, subject to approval |
| G11 | Test strategy covers every acceptance scenario; Playwright for critical journeys | Principle VI | All 23 scenarios mapped below. Every scenario of Stories 1 and 2 has Playwright coverage, except AS-2.8 and AS-2.9, which have no page | Meets, subject to acceptance of that limitation |
| G12 | No premature infrastructure or abstraction | §9.2.10 | No sign-in framework, no list page, no support for other providers | Meets |
| G13 | Integration architecture followed: shared application layer, channel rules, sign-in before MCP, confirmation, consent, limits on leave data sent to AI providers | §9.5 | Delivers the sign-in that §9.5.6 requires before MCP. Use cases receive the person as an argument, so other channels can use them later. No MCP, harness or new AI use | Meets |

## Test Strategy *(mandatory — Principle VI)*

**Unit** tests cover pure rules. **Integration** tests call the application layer with an isolated SQLite database and a chosen time. **Playwright** signs in through the fake Google service for this feature, and as stand-in users in the existing tests. The **walk-through** in [quickstart.md](./quickstart.md) uses the real Google.

| Acceptance scenario / FR | Verification method (unit / integration / Playwright / manual) | Critical journey? |
|---|---|---|
| AS-1.1 Listed person signs in | Integration + Playwright + manual | Yes |
| AS-1.2 Request recorded for the signed-in employee | Integration + Playwright + manual | Yes |
| AS-1.3 Each sees only their own | Integration + Playwright | Yes |
| AS-1.4 Employee refused at employees' requests | Integration + Playwright + manual | Yes |
| AS-1.5 Manager sees them without reasons | Integration + Playwright + manual | Yes |
| AS-1.6 Arrives at the page wanted | Unit (allowed paths) + Playwright + manual | Yes |
| AS-1.7 No way to act as someone else | Playwright (menu gone; old cookie has no effect) | Yes |
| AS-1.8 Two managers | Integration + Playwright | Yes |
| AS-1.9 Starting balances | Integration + Playwright | Yes |
| AS-2.1 Every page asks to sign in | Playwright (all pages, also the raw reply) + manual | Yes |
| AS-2.2 Actions and questions refused | Integration + Playwright (sent directly; fake AI service receives nothing) | Yes |
| AS-2.3 Not on the list | Integration + Playwright + manual | Yes |
| AS-2.4 Cancelled or problem at Google | Integration + Playwright + manual | Yes |
| AS-2.5 Removed while signed in | Integration + Playwright + manual | Yes |
| AS-2.6 Role changed while signed in | Integration + Playwright | Yes |
| AS-2.7 Removed employee's requests stay visible | Integration + Playwright + manual | Yes |
| AS-2.8 Record shows sign-ins, refusals, sign-outs | Integration (including the command's output) + manual | Yes; no page |
| AS-2.9 Entries deleted after 90 days | Integration (just under and just over 90 days) | Yes; no page |
| AS-3.1 Sign out | Integration + Playwright + manual | No |
| AS-3.2 Back button | Playwright + manual | No |
| AS-3.3 Second window after sign-out | Playwright (two windows) + manual | No |
| AS-3.4 Another person signs in, old window still open | Integration + Playwright (two windows) | No |
| AS-3.5 Sign-in ended by itself | Integration (just under and just over 12 hours) + Playwright (session ended in the database) | No |
| FR-002 Capital letters; unconfirmed address | Unit + integration | No |
| FR-003, FR-004 List commands and their problems | Integration (commands run as the administrator would) | No |
| FR-005 Browser cannot choose the identity | Integration | No |
| FR-006 No stand-in users in production | `check:build` in CI + integration + manual | No |
| FR-007 Name and sign-out on every page | Playwright | No |
| FR-012 Removed and added again; address changed | Integration + manual | No |
| FR-013 Record contents | Integration | No |
| FR-015 Only `openid email` is requested | Integration (address sent to Google) + code review | No |
| FR-016 Plain messages, no internal details | Playwright | No |
| Forged or repeated reply from Google; foreign sign-out; foreign page to open | Unit + integration | No |
| Google not available; empty list | Integration | No |
| SC-001, SC-002 | The integration and Playwright tests above | No |
| SC-003 Within 30 seconds | Manual | No |
| SC-004 Nothing visible after sign-out | Playwright + manual | No |
| A-3 Phone layout | Manual | No |

**Integration-test approach validation** (§9.1): The Vitest and isolated SQLite approach is confirmed unchanged. The fake Google service is added beside it; a trial showed that `openid-client` accepts it.

**Justified test limitations**:

- CI never contacts the real Google, so it cannot detect a change on Google's side or a wrong setting in the Google project. The walk-through covers this once.
- Playwright tests run the development version, because only that has stand-in users and accepts the fake Google service. The production build is covered by `check:build` and the walk-through.
- Playwright switches off the browser feature that restores a page on Back, so that step is also checked by hand.
- AS-2.8 and AS-2.9 belong to a critical journey but have no page, so Playwright cannot show them.

## Dependencies & Deviations

| Item | Type (dependency / pattern / data-model / deviation) | Justification |
|---|---|---|
| Google sign-in (R1) | New outside service, **security-sensitive** | Decided by the Product Owner. Google learns who signs in and when, but gets no leave data |
| `openid-client` 6.9.1, 3 packages in total, MIT license (R1) | New dependency, **security-sensitive** | Carries out the security checks of the sign-in standard |
| Recognition by email address (R2) | **Accepted risk**, security-sensitive | Required by FR-002. Google advises using its account number; revisit before real use |
| Tables `Person`, `Session` and `SignInEvent` (R3, R7, R9) | Data model | Needed for the list, immediate sign-out and the record |
| `employeeId` without a foreign key ([data-model.md](./data-model.md)) | Data model | Existing stand-in requests are kept (Q11) but have no row in `Person` |
| `src/proxy.ts` with a database read (R4) | Pattern; deviates from Next.js advice | Nothing but the sign-in page is shown without sign-in (FR-014) |
| Clean-up at startup and every 24 hours in `src/instrumentation.ts` (R9) | Pattern | Entries must be deleted after 90 days |
| Commands in `scripts/`; Node at least 22.18 instead of 22.13 (R7) | Pattern; changed requirement | The administrator maintains the list outside the application |
| Stand-in sign-in in development, `check:build` in CI (R8) | Change to test setup, **security-sensitive** | Tests work without Google; production cannot contain it |

**Readings of the specification to confirm** (they do not change it):

1. In development, the four stand-in users appear on the sign-in page. This is not the menu that FR-006 removes, and it does not exist in a production build.
2. Cancelling at Google is not a refusal, so it is not recorded. Neither is a sign-in that ends by itself after 12 hours, because nobody signed out.
3. Signing out ends the sign-in to LeaveFlow, not to Google. After signing out, the page advises people on a shared computer to sign out of Google as well.
4. Managers see requests by the person's current role. If an employee becomes a manager, other managers no longer see that person's requests.
5. The address of a removed person stays reserved: it can be added again for the same person, but not given to someone else through a change of address.
6. "Deleted after 90 days" allows up to one more day, or longer while LeaveFlow is switched off.

## Project Structure

### Documentation (this feature)

```text
specs/005-sign-in/
├── spec.md              # Approved specification
├── plan.md              # This file
├── research.md          # Decisions R1–R10
├── data-model.md
├── quickstart.md
├── contracts/
│   └── sign-in.md
├── checklists/
│   └── requirements.md
├── tasks.md             # Created by /speckit-tasks, not by /speckit-plan
├── approvals.md         # Human-only approval records (§4.3)
└── pilot-log.md         # Pilot observations (§11.4); created with the tasks
```

### Source Code (repository root)

```text
prisma/                                   # + three tables, one migration

src/
├── proxy.ts                              # Sends people without sign-in to /sign-in
├── instrumentation.ts                    # Starts the daily clean-up
├── app/
│   ├── layout.tsx, page.tsx              # Header and question box only when signed in
│   ├── sign-in/                          # Page; google/, google/callback/, stand-in/
│   ├── sign-out/route.ts
│   ├── _components/                      # Header with name and sign-out;
│   │                                     # stand-in menu and choose prompt removed
│   ├── requests/, team-requests/         # Use the signed-in person
│   └── balance-questions/route.ts        # Unchanged
├── application/
│   ├── sign-in/                          # Current person, start, finish, sign out, record
│   ├── people/                           # Maintaining the list
│   ├── stand-in-users.ts                 # Development and tests only
│   └── leave-requests/, balance-questions/   # Person instead of stand-in user
├── domain/sign-in/                       # 12 hours, 90 days, email address, allowed paths
└── data/
    ├── people.ts, sessions.ts, sign-in-events.ts
    └── google.ts                         # The only file that uses openid-client

scripts/                                  # people, sign-ins, check-build, import names

tests/
├── fake-google.mjs                       # Used by integration and e2e tests
├── unit/, integration/                   # + sign-in, list, record, commands
└── e2e/                                  # + sign-in journeys; actAs signs in as a stand-in

package.json, package-lock.json           # + openid-client, commands, Node version
.github/workflows/ci.yml                  # + check:build in the job "checks"
.env.example                              # + setting names, no values
AGENTS.md, src/data/README.md             # Repository state and commands, at the end
```

**Structure Decision**: The existing layered layout is kept. Use cases still receive the person, the database client and the time as arguments, so that integration tests can call them without a running server. Only `src/application/sign-in/` knows how a person was recognized.

## Complexity Tracking

No Constitution Check gate requires a deviation.
