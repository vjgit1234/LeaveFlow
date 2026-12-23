# Research: Submit a Leave Request

**Plan**: [plan.md](./plan.md) | **Date**: 2026-12-23

Every decision here has **Status: Proposed — pending Technical Lead acceptance** (Constitution §9.3). No new dependency is proposed.

Evidence marked *Spike* comes from a trial in a temporary clone (Next.js 16.5.3, Prisma 7.10.1, Node 22.23.4). No spike code is in the repository.

## R1. Identifying the stand-in user *(security-sensitive)*

- **Proposed decision**: The menu calls a server action that stores the chosen user's ID in a cookie (`HttpOnly`, `SameSite=Lax`, `Path=/`). On every request, the application layer reads the cookie and looks the ID up in the list of stand-in users. An unknown or missing ID means that no user is chosen. The role always comes from the list, never from the browser. There is no default user.
- **Rationale**: Every use case gets its user from one server-side function, which the later sign-in feature can replace.
- **Limitation**: This is not authentication. Anyone who can open the application can act as any user, as the spec states. The application must not be exposed to real employees or real data.
- **Alternatives considered**: User ID in the URL or a form field (easy to leak or mix up); a signed cookie (adds a secret, but proves nothing while anyone may choose any user).

## R2. Switching user while a form is open

- **Proposed decision**: Each form carries the ID of the user it was opened for. The server refuses the submission if that differs from the current stand-in user, and asks the person to reload. The form value is only compared; it never decides who the request belongs to.
- **Rationale**: Browser windows share the cookie. Without this check, a form opened as one employee and submitted after switching in another window would be recorded for the wrong person (FR-001, SC-002).
- **Alternatives considered**: Ignoring the case (records can be attributed to the wrong user).

## R3. Where stand-in users and starting balances live

- **Proposed decision**: Constants in code: four fictional users in `src/application/stand-in-users.ts`, and the starting balances in `src/domain/leave/`. Available days are calculated from the Pending requests.
- **Rationale**: Both are fixed in this feature, and there is nothing to edit. No tables or seed data are needed (Principle III).
- **Consequence**: `LeaveRequest.employeeId` has no foreign key. The later sign-in feature will need a users table and a migration.
- **Alternatives considered**: `User` and `LeaveBalance` tables with seed data (more code and setup for values that cannot change yet).

## R4. Dates and "today"

- **Proposed decision**: Store and pass leave dates as `YYYY-MM-DD` text. Calculate with them in UTC so that daylight saving has no effect. "Today" comes from the built-in `Intl.DateTimeFormat` with `America/New_York`. Domain functions receive "today" as an argument and never read the clock.
- **Rationale**: Leave dates have no time of day. Text dates sort and compare correctly, and tests can choose any "today".
- **Alternatives considered**: `DateTime` columns (time zone shifts); a date library (new dependency); `Temporal` (not available in Node 22).

## R5. Federal holidays

- **Proposed decision**: Calculate the 11 holidays by rule for any year: New Year's Day, Martin Luther King Jr. Day, Washington's Birthday, Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving Day and Christmas Day. Apply the weekend rule in FR-006, including a New Year's Day observed on 31 December of the previous year.
- **Rationale**: No yearly upkeep and no dependency. One-off holidays declared by the President and Inauguration Day are not among the 11.
- **Alternatives considered**: A list per year (must be maintained); a holiday library (new dependency).

## R6. Counting days

- **Proposed decision**: Count in whole numbers of half days: full day = 2, morning or afternoon = 1. Convert to days only for display. Count weekdays arithmetically rather than looping over each day.
- **Rationale**: Avoids fractions in stored data and sums. Arithmetic keeps very long date ranges, such as an end date in the year 9999, from tying up the server.

## R7. Showing days used before submitting

- **Proposed decision**: The form uses the same domain function as the server to show the days used while dates are entered. The server calculates again on submission and ignores any value from the browser (FR-014).
- **Rationale**: One implementation of the rule, kept in the domain layer (§9.2.3), and an immediate result.
- **Alternatives considered**: A server call for each change (slower and more code).

## R8. Preventing overlaps and exceeded balances under concurrency

- **Proposed decision**: Within one `prisma.$transaction`, read the employee's Pending requests, apply all rules, then write. Every write in this feature uses this path.
- **Evidence** *(Spike)*: Eight simultaneous submissions of 5 days against a 15-day limit gave exactly three accepted. The adapter runs transactions one at a time within a process.
- **Limitation**: With two separate database clients writing at once, both attempts failed with a timeout, and neither was recorded. The rules were not broken, but the user would have to retry. This is acceptable because LeaveFlow runs as a single process.
- **Alternatives considered**: Database triggers or constraints (complex rules in SQL, outside the domain layer).

## R9. Double submission (FR-012)

- **Proposed decision**: Disable the button while a submission is in progress. On the server, rely on the overlap rule: an identical second request always overlaps the first Pending one, so it is refused in the same transaction.
- **Rationale**: Duplicates cannot be recorded, with no extra mechanism.
- **Limitation**: If a duplicate still reaches the server, the second response reports an overlap although the first request was recorded.
- **Alternatives considered**: A unique submission key (extra column and rules for reused forms).

## R10. Outdated versions (FR-021)

- **Proposed decision**: An integer `version` on each request, increased on every write. The edit form sends the version that it loaded. The update applies only if the ID, the owner, the status "Pending" and the version all match.
- **Note**: Withdrawing requires a Pending request but not a matching version, because FR-021 covers saving changes only.

## R11. Reading and validating input

- **Proposed decision**: Hand-written parsing functions in the application layer that turn form data into typed values or a list of problems.
- **Rationale**: There are five fields. A validation library such as Zod would be a new dependency (Principle III).

## R12. Pages and server actions

- **Proposed decision**: Server components read data through the application layer; server actions make changes. Personal data is read at request time inside `<Suspense>` and never cached, as Next.js requires with `cacheComponents` enabled. `revalidatePath` refreshes lists after a change. No HTTP API is added.
- **Refusals**: Another person's request is reported as "not found", which does not reveal that it exists. An employee opening the manager's page sees a refusal message and no data. The experimental `forbidden()` function is not used.

## R13. Database client start-up

- **Proposed decision**: Change `src/data/prisma.ts` to create the client on first use instead of at import.
- **Evidence** *(Spike)*: Once a page uses the database, `next build` without `DATABASE_URL` fails with "DATABASE_URL is not set". CI has no `.env` file, so the required `checks` job would fail.
- **Alternatives considered**: Setting a dummy `DATABASE_URL` in CI (hides the problem and leaves the build dependent on the environment).

## R14. Database for end-to-end tests

- **Proposed decision**: Playwright starts the application through a small script that creates a temporary SQLite file, applies the migrations and sets `DATABASE_URL`. Playwright always starts its own server instead of reusing one, and runs tests one at a time.
- **Rationale**: Tests never touch the development database, and work in CI without configuration. Tests share four users, so parallel runs would interfere with each other.
- **Consequence**: `playwright.config.ts` changes. The CI workflow does not.

## R15. Migration recheck (condition D12)

- **Proposed decision**: The first migration is created with `prisma migrate dev` and applied by the existing integration-test helper. The outcome is recorded in the pull request.
- **Evidence** *(Spike)*: The helper applied a real migration with the current dependency overrides, and queries ran against the new table.
