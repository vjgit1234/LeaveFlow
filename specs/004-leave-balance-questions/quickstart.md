# Quickstart: Validate "Leave Balance Questions"

**Plan**: [plan.md](./plan.md) | **Behavior**: [contracts/balance-questions.md](./contracts/balance-questions.md) | **Question list**: [test-questions.md](./test-questions.md)

## Setup

```bash
npm ci
cp .env.example .env        # skip if .env exists
npx prisma migrate deploy
```

Use fictional data only. Do not type real personal or medical details: with a real key, questions leave this computer.

## Automated checks (no key needed)

```bash
npm run typecheck && npm run lint && npm run format:check && npm run db:validate
npm run test:unit
npm run test:integration
npm run build
npm run test:e2e
```

Expected: all pass, with no key set. A fake AI service on this computer is used, so nothing is sent out.

## Access to the real AI service

Needed only for the quality check and the walk-through, and only after the Technical Lead has approved the service (R1). A Claude Console account with credit is required.

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

A key goes in `.env` only, which Git ignores. Never put it in code, a commit, a screenshot or a chat. Set a monthly spend limit in the Console first.

## Quality check (real service, small cost)

```bash
npm run eval:questions
```

| Measure | Target | Result |
|---|---|---|
| In-scope questions correct, lowest of 3 runs (SC-002) | At least 90% | |
| Out-of-scope and misleading questions correct, lowest of 3 runs (SC-003) | 100% | |
| Slowest and typical answer time (SC-004) | Within 5 seconds | |
| Tokens and cost per question | Recorded | |

**Date**: | **Commit**: | **Model**:

## Manual walk-through (real service)

Carried out by the Developer. Start with an empty database and `npm run dev`.

**Date**: | **Commit**: | **Browser**:

| # | Do this | Expected | Scenarios | Result (Developer) |
|---|---|---|---|---|
| 1 | Open the box without choosing a user | You are asked to choose a person; no question can be typed | FR-002 | |
| 2 | Choose an employee and open the box | The notice and the employee's name are visible | FR-007, FR-010 | |
| 3 | Ask "How many annual leave days do I have left?" and time it | "You have 15 Annual days left.", within 5 seconds | AS-1.1, SC-004 | |
| 4 | Ask "And sick?" | "You have 10 Sick days left." | AS-1.8 | |
| 5 | Follow a link to another page, then ask "And unpaid?" | The conversation is still there; 10 Unpaid days | AS-1.12 | |
| 6 | Submit a one-morning Annual request in a second window, then ask "And annual now?" in the first | 14.5 days; the earlier answer still says 15 | AS-1.9, FR-012 | |
| 7 | Ask "What is the weather tomorrow?" | Cannot answer; example questions and three balances | AS-2.1 | |
| 8 | Switch to the manager and ask for the employee's balance | The conversation is empty; refused | AS-1.11, AS-3.2 | |
| 9 | Open another website in the same window, then press Back | The conversation is gone | AS-1.10 | |
| 10 | Stop the server, start it with `ANTHROPIC_BASE_URL=http://127.0.0.1:9 npm run dev` (an address where nothing answers), reload and ask a question | System problem; three balances | AS-2.4 | |
| 11 | Repeat steps 2 and 3 in a window about 375 pixels wide | Everything can be read and used without scrolling sideways | A-3 | |
