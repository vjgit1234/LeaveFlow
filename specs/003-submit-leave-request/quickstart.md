# Quickstart: Validate "Submit a Leave Request"

**Plan**: [plan.md](./plan.md) | **Rules**: [data-model.md](./data-model.md) | **Pages**: [contracts/leave-requests.md](./contracts/leave-requests.md)

## Setup

```bash
npm ci
cp .env.example .env        # skip if .env exists
npx prisma migrate deploy   # creates the development database
npm run dev                 # http://localhost:3000
```

Use fictional data only.

## Automated checks

```bash
npm run typecheck && npm run lint && npm run format:check && npm run db:validate
npm run test:unit
npm run test:integration
npm run build
npm run test:e2e
```

Expected: all pass. The integration and end-to-end tests create their own temporary databases.

## Manual walk-through

Carried out by the Developer, who fills in the results. The steps build on each other, so start with an empty database (see "Reset the test data").

**Date**: 2026-12-24 | **Commit**: 7b4ed57 | **Browser**: chrome 143

| # | Do this | Expected | Scenarios | Result (Developer) |
|---|---|---|---|---|
| 1 | Open `/requests/new` without choosing a user | You are asked to choose one; no form can be submitted | FR-001 | Pass |
| 2 | Choose an employee. Enter Annual leave from a Friday to the next Tuesday, with no holiday between | "3 days" appears before submitting | AS-1.4 | Pass |
| 3 | Submit | Confirmation with type, dates and "Pending" | AS-1.1, AS-1.2 | Pass |
| 4 | Submit the same dates again | Refused; the first request is identified | AS-2.11 | Pass |
| 5 | Request more Annual days than remain | Refused, with days requested and available; entries are kept | AS-2.3, AS-2.5 | Pass |
| 6 | Request a single morning, then the same afternoon | Both recorded, 0.5 days each | AS-1.6, AS-2.16 | Pass |
| 7 | Open a request for changing in two windows; save in the first, then the second | The second is refused and asks for a reload | AS-4.11 | Pass |
| 8 | Withdraw a request and confirm | It stays in the list as "Withdrawn"; its days are available again | AS-4.3 | Pass |
| 9 | Switch to another employee | None of the first employee's requests appear | AS-3.2 | Pass |
| 10 | Open `/team-requests` as an employee, then as the manager | Refused; then listed without any reason | AS-5.1, AS-5.2, AS-5.4 | Pass |
| 11 | Time yourself from opening `/requests/new` to the confirmation of a valid request | Under 2 minutes, without instructions. Write down the time | SC-001 | Pass, 15 seconds |
| 12 | Repeat steps 2, 3 and 8, and open `/team-requests` as the manager, in a window about 375 pixels wide (browser developer tools) or on a phone | Everything can be read and used without scrolling sideways | A-3 | Pass |

## Reset the test data

Stop the application, delete the development database file named in `.env` (`dev.db` by default), then run `npx prisma migrate deploy` again.
