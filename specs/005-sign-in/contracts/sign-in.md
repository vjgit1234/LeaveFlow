# Contract: Sign-in

**Plan**: [../plan.md](../plan.md) | **Data**: [../data-model.md](../data-model.md)

These addresses are used by LeaveFlow's own pages and by Google's redirect. They are not a public API.

## Addresses

| Address | Purpose | Result |
|---|---|---|
| `GET /sign-in?next=…&problem=…` | Sign-in page, the only page without sign-in | Page. A signed-in person is sent to the home page |
| `POST /sign-in/google` | Start | 303 to Google, or to `/sign-in?problem=unavailable` |
| `GET /sign-in/google/callback` | Google's reply | 303 to the page wanted, or to `/sign-in?problem=…` |
| `POST /sign-in/stand-in` | Development and tests only | 303 to the page wanted. **404 in a production build** |
| `POST /sign-out` | Sign out | 303 to `/sign-in`. 403 if sent from another website |

`next` must be a path within LeaveFlow. Otherwise the home page is used.

## Every other request

| Request without a valid sign-in | Result |
|---|---|
| Page | Redirect to `/sign-in`, with the page in `next` |
| Submit, change or withdraw | Refused with `NOT_SIGNED_IN`; nothing is recorded or changed |
| `POST /balance-questions` | `{ "kind": "NOT_SIGNED_IN" }`; nothing is sent to the AI service |

The browser then shows a link to sign in again. If a form or question box was opened by a different person, the existing `USER_SWITCHED` refusal applies (AS-3.4).

## Handling Google's reply

The steps run in this order and stop at the first problem.

| Step | If it fails | Message (`problem`) | Record |
|---|---|---|---|
| 1. This browser started a sign-in at most 10 minutes ago, and `state` matches | Not signed in | `failed` | None |
| 2. The person did not cancel | Not signed in | `cancelled` | None |
| 3. Google's reply passes all checks (R1) | Not signed in | `failed` | `FAILED` |
| 4. Google marks the address as confirmed | Not signed in | `no-access` | `EMAIL_NOT_CONFIRMED` |
| 5. The address is on the list | Not signed in | `no-access` | `NOT_LISTED` |
| 6. Session and record are saved together | Not signed in | `failed` | None |
| 7. Done | — | — | `SIGNED_IN` |

## Messages on the sign-in page

| `problem` | Message |
|---|---|
| `no-access` | This Google account has no access to LeaveFlow. Try another account, or ask your administrator. |
| `cancelled` | You were not signed in. You can try again. |
| `failed` | Signing in did not work. Please try again. |
| `unavailable` | Signing in with Google is not available at the moment. Please try again later. |

Unknown values show no message. The page never shows an email address or an internal detail. `no-access` does not say whether the address is unknown, removed or unconfirmed.

## Administrator commands

Listed in [research.md](../research.md), R7. Each prints what it did. On a problem it changes nothing, explains the problem and ends with exit code 1.

| Problem | When |
|---|---|
| Not a valid email address, name or role | `add`, `change` |
| This address is already on the list, or belongs to a removed person | `add` (only if on the list), `change --new-email` |
| No such person on the list | `change`, `remove` |
