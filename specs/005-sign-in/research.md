# Research: Sign In with Google

**Plan**: [plan.md](./plan.md) | **Date**: 2026-12-29

Every decision here has **Status: Proposed — pending Technical Lead acceptance** (Constitution §9.3).

Evidence marked *Trial* comes from a temporary copy of LeaveFlow with Next.js 16.5.3 on Node 22.23.4, and a fake Google service on the same computer. No Google account was used, the real Google was never contacted for a sign-in, and no trial code is in the repository.

## R1. How to talk to Google *(security-sensitive, new dependency and outside service)*

- **Proposed decision**: Use Google's standard server-side sign-in (OpenID Connect, authorization code flow with PKCE) through the package `openid-client`, pinned to 6.9.1. Ask only for `openid email`, and always show Google's account chooser (`prompt=select_account`).
- **Rationale**: The package checks the reply from Google: issuer, audience, expiry, `state`, `nonce` and PKCE. Mistakes in such checks are a common cause of break-ins, so they should not be written by hand. `openid email` is enough, because the name comes from the list (A-2, FR-015). The account chooser lets a refused person pick another account (AS-2.3).
- **Evidence** *(Trial)*: Installing it added 3 packages in total (`openid-client`, `jose`, `oauth4webapi`); `npm audit` found 0 vulnerabilities. The complete flow worked against the fake service. A forged `state` and a cancelled sign-in were both rejected with an error that can be caught.
- **Alternatives considered**:

| Alternative | Why not |
|---|---|
| Auth.js (`next-auth`) | Version 5 is still a beta. It brings its own session handling, which would have to be adapted for FR-009 and FR-013 |
| Better Auth | Seventeen direct dependencies and many features that are out of scope |
| `google-auth-library` | Aimed at all Google services; leaves `state` and `nonce` to us |
| Own code with `fetch` | No dependency, but we would write and maintain the security checks |
| Google's sign-in button (script in the browser) | Loads Google's script into LeaveFlow's pages |

## R2. Recognizing a person *(security-sensitive)*

- **Proposed decision**: Compare the email address in Google's signed reply with the list, in lower case and without surrounding spaces, and only if Google marks it as confirmed. This is what FR-002 requires.
- **Risk to accept**: Google advises against using the email address as the identifier, because an address can move to another account. Its permanent account number (`sub`) never does. With test accounts the risk is small. **Before real use**, the specification should be extended so that the account number is also remembered.
- **Alternative considered**: Remembering the account number now. It adds a rule that the approved specification does not contain: what happens when the address matches but the account does not.

## R3. Remembering a sign-in *(security-sensitive)*

- **Proposed decision**: After Google's reply, create a row in a new table `Session` and put a random 256-bit code in a cookie. The database holds only a SHA-256 hash of the code. For every page and action, LeaveFlow looks up the session, its end time and the person on the list.
- **Cookie**: `HttpOnly`, `SameSite=Lax`, path `/`, 12 hours, and `Secure` whenever LeaveFlow's address starts with `https`.
- **Rationale**: Removal and role changes work at the next action (FR-009), sign-out works in all windows at once (AS-3.3), and a copied database reveals no usable sign-ins. The 12 hours are fixed at sign-in and never extended (FR-008).
- **Alternative considered**: A signed cookie without a table (iron-session, JWT). Signing out could not really end it, because a copied cookie would stay valid.

## R4. Checking every request

- **Proposed decision**: Two checks, both on the server and both through `getCurrentPerson()` in the application layer.
  1. `src/proxy.ts` checks page requests before anything is shown, and redirects to the sign-in page. It covers every address except the sign-in pages and static files, so a new page is protected by default.
  2. Every use case still receives the current person and refuses if there is none, as today. This is the check that authorization relies on.
- **Rationale**: Pages send their fixed parts first and leave data later. Without the first check, someone who is not signed in would briefly see page headings, which FR-014 forbids.
- **Deviation from Next.js advice**: Its guide says that the proxy should not be the *only* check and is not meant for slow reads. The second check covers the first point. *Trial*: complete page responses took 25–62 ms, including the database read, with a local SQLite file.
- **Evidence** *(Trial, production build)*: Reading the database through Prisma in the proxy works. Without a session, `/requests` was redirected to the sign-in page; with one it opened.

## R5. Protecting the way to Google and back *(security-sensitive)*

- **Proposed decision**:
  - `state`, `nonce`, the PKCE code and the page to open afterwards are kept in an `HttpOnly` cookie for at most 10 minutes and are deleted after one use.
  - The return address comes from the setting `LEAVEFLOW_URL`, never from the request.
  - The page to open afterwards must be a path within LeaveFlow. It is checked when it is stored and again when it is used. Anything else becomes the home page.
  - Signing out is a POST. It is refused if the browser says that it comes from another website.
- **Known limitation**: With two sign-ins started at the same time in one browser, only the later one succeeds. The other gets the message to try again.

## R6. Clearing the browser after sign-out

- **Proposed decision**: Four measures together, for AS-3.2 to AS-3.4 and SC-004:
  1. Sign-out is a normal form that loads a new page. Next.js otherwise keeps up to 3 earlier pages in memory, and its guide recommends a full page load for this case.
  2. The reply carries `Clear-Site-Data: "cache"`, and pages already carry `no-store` (*Trial*).
  3. A page that the browser restores through Back reloads itself, so that the server checks it again. Feature 004 already does this for the conversation.
  4. The sign-in page tells other LeaveFlow windows of the same browser to go to the sign-in page (`BroadcastChannel`).
- **Not yet proven**: The combination was not part of the trial. Playwright switches off the browser's page restore, so the Back button is also checked by hand.
- **Limitation**: Signing out of LeaveFlow does not sign out of Google. On a shared computer, the next person could choose the same Google account again. The sign-in page therefore says so in one sentence after signing out (reading 3 in the plan).

## R7. The list and the administrator's commands

- **Proposed decision**: A table `Person`, maintained with commands on the computer where LeaveFlow runs:

| Command | Purpose |
|---|---|
| `npm run people -- list` | Show the list |
| `npm run people -- add --email … --name … --role employee` | Add a person, or add a removed one again |
| `npm run people -- change --email … [--new-email …] [--name …] [--role …]` | Change a person |
| `npm run people -- remove --email …` | Remove a person; requests are kept |
| `npm run sign-ins` | Show the record of sign-ins |

- **Rationale**: The commands use the same application layer and checks as everything else (§9.5.1). Protection is access to the computer and its database file; there is no address on the network that could be attacked (FR-004).
- **How they run**: Node runs TypeScript directly. A small file (about 15 lines) teaches it the `@/` import names. *Trial*: a command read the database through the existing data layer without a new package. It needs Node 22.18 or later, so `engines` in `package.json` changes from `^22.13.0` to `^22.18.0`.
- **Alternatives considered**: `tsx` (one more development package with a native part); a list in a file (would need its own checks, and removed people's names and links would be lost); Prisma Studio (bypasses all checks).

## R8. Stand-in users and tests *(security-sensitive)*

- **Proposed decision**: In development, the sign-in page also offers the four stand-in users. Choosing one creates a normal session, so that everything after it is the same as with Google. The menu in the header disappears.
- **Kept out of production**: This code is inside a check on `NODE_ENV` that Next.js resolves while building, so that it is absent from the production build and no setting can bring it back. A session for a stand-in user is also not recognized there. CI searches the finished build for the stand-in names and fails if it finds one.
- **Evidence** *(Trial)*: A name behind this check did not occur in the production build. Building with `NODE_ENV=development` was refused by Next.js.
- **Separate data**: A stand-in manager sees only stand-in employees. A manager who signed in with Google sees only people on the list, never stand-in requests.
- **Google in tests**: A fake Google service (`tests/fake-google.mjs`) signs replies in the same way as the real one. The setting that points to it, `GOOGLE_ISSUER`, is ignored in a production build. Tests and CI need no Google account or secret.

## R9. The record of sign-ins

- **Proposed decision**: A table `SignInEvent` with what happened, the time and the email address, if Google reported one. The entry for a sign-in or sign-out is written in the same transaction as the session, so neither exists without the other.
- **Deleting after 90 days**: When LeaveFlow starts, and then every 24 hours while it runs (`src/instrumentation.ts`). Expired sessions are deleted at the same time. *Trial*: reading the database at startup works.
- **Limitation**: Entries can be up to one day older than 90 days, or older while LeaveFlow is switched off. The command never shows entries older than 90 days.
- **Against flooding**: A failed reply is recorded only if the same browser started a sign-in here before.

## R10. Settings

| Setting in `.env` | Content | Secret? |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Identifies LeaveFlow at Google | No |
| `GOOGLE_CLIENT_SECRET` | LeaveFlow's password at Google | **Yes** |
| `LEAVEFLOW_URL` | LeaveFlow's own address, such as `http://localhost:3000` | No |

If one is missing, sign-in with Google says that it is not available. Tests, build and CI work without them.

**Google project**: Its publishing status stays "Testing". This is not a reliable barrier: according to Google, apps that ask only for the email address are not limited to the registered test users. **The list is the barrier.**

## Sources (read 2026-12-29)

- Google: [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [audience and publishing status](https://support.google.com/cloud/answer/15549945)
- Next.js 16.5.3, in `node_modules/next/dist/docs/app/`: `guides/authentication-with-cache-components.md`, `guides/preserving-ui-state.md`, `guides/data-security.md`, `api-reference/file-conventions/proxy.md`, `api-reference/file-conventions/instrumentation.md`
- npm registry: versions, licenses and dependencies of the packages in R1 and R7
