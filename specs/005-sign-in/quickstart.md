# Quickstart: Validate "Sign In with Google"

**Plan**: [plan.md](./plan.md) | **Behavior**: [contracts/sign-in.md](./contracts/sign-in.md)

## Automated checks (no Google account needed)

```bash
npm ci
npx prisma migrate deploy
npm run typecheck && npm run lint && npm run format:check && npm run db:validate
npm run test:unit
npm run test:integration
npm run build
npm run check:build    # no stand-in users in the production build
npm run test:e2e
```

Expected: all pass. A fake Google service on this computer is used.

## Google setup (once, for the walk-through)

Use only Google accounts created for testing, with fictional names (Q2). You need at least three: an employee, a manager, and one that is not on the list. Use a test account for the Google project as well, because Google can show its address to people who sign in.

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project, for example "LeaveFlow test".
2. Under **Google Auth Platform**, enter the app name, choose the audience **External** and leave the publishing status on **Testing**.
3. Add the test accounts as test users.
4. Create a client of the type **Web application** with this redirect address: `http://localhost:3000/sign-in/google/callback`
5. Put the client ID, the client secret and `LEAVEFLOW_URL=http://localhost:3000` in `.env`. Never put the secret in code, a commit, a screenshot or a chat.
6. Fill the list:

```bash
npm run people -- add --email <test employee> --name "Erin Fictional" --role employee
npm run people -- add --email <test manager> --name "Max Invented" --role manager
npm run people -- list
```

## Manual walk-through (real Google, production build)

Carried out by the Developer with `npm run build && npm start`.

**Date**: | **Commit**: | **Browser**:

| # | Do this | Expected | Scenarios | Result (Developer) |
|---|---|---|---|---|
| 1 | Open `/requests/new` without signing in | Only the sign-in page, without stand-in users | AS-2.1, FR-006, FR-014 | |
| 2 | Sign in as the employee | The request form opens; the header shows the name from the list. Under 30 seconds if already signed in to Google | AS-1.1, AS-1.6, SC-003 | |
| 3 | Ask for the balance, submit a request, and open My requests | 15 Annual days at first; only this request is listed | AS-1.2, AS-1.3, AS-1.9 | |
| 4 | Open `/team-requests` | Refused | AS-1.4 | |
| 5 | Open a second window, then sign out in the first | Both windows show the sign-in page | AS-3.1, AS-3.3 | |
| 6 | Press Back several times | No requests and no conversation | AS-3.2, SC-004 | |
| 7 | Sign in with the account that is not on the list | "No access"; another account can be chosen | AS-2.3 | |
| 8 | Start signing in and cancel at Google | A message that you can try again | AS-2.4 | |
| 9 | Sign in as the manager and open the employees' requests | The employee's request, without a reason; no stand-in requests | AS-1.5 | |
| 10 | Remove the employee with the command while they are signed in in another browser, then click anything there | Sign-in page. The manager still sees the request | AS-2.5, AS-2.7 | |
| 11 | Add the employee again and sign in | The earlier request is back | FR-012 | |
| 12 | Run `npm run sign-ins` | Sign-ins, the refusal and sign-outs, with time and address | AS-2.8 | |
| 13 | Narrow the window to the width of a phone | Sign-in page and header stay usable | A-3 | |
