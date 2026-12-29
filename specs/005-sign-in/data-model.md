# Data Model: Sign In with Google

**Plan**: [plan.md](./plan.md) | **Date**: 2026-12-29 | **Status**: Proposed — pending Technical Lead acceptance

One migration adds three tables and two enums. `LeaveRequest` and its data do not change.

## Person (the list)

| Field | Type | Rules |
|---|---|---|
| `id` | String, UUID | Never changes |
| `email` | String, unique | Lower case, no surrounding spaces, looks like an email address, at most 254 characters |
| `name` | String | 1 to 100 characters after trimming |
| `role` | `EMPLOYEE` or `MANAGER` | Exactly one (FR-003) |
| `removedAt` | DateTime, optional | Empty while the person is on the list |

- **Removing** sets `removedAt` and deletes the person's sessions. The row stays, so that managers still see the name with the requests (FR-012).
- **Adding a removed address again** clears `removedAt` and takes over the new name and role. The `id` stays the same, so the earlier requests belong to the person again.
- **Changing the address** keeps the `id` and the requests (Q14). It ends the person's sessions, because the old address may have been someone else's.
- **An address that is already in the table** is refused for another person, also if its owner was removed (A-5).

## Session (a sign-in)

| Field | Type | Rules |
|---|---|---|
| `tokenHash` | String, primary key | SHA-256 of the code in the cookie. The code itself is never stored |
| `personId` | String | ID of a `Person` or, in development and tests only, of a stand-in user |
| `email` | String, optional | Address used to sign in, for the sign-out entry. Empty for stand-in users |
| `expiresAt` | DateTime | 12 hours after signing in; never extended (FR-008) |

A session is valid if all of these are true at the moment of the request:

1. The hash is found and `expiresAt` is in the future.
2. The person is on the list, meaning that `removedAt` is empty. In development and tests, a stand-in user also counts.

The role is always read from `Person`, never from the session (FR-009).

## SignInEvent (the record)

| Field | Type | Rules |
|---|---|---|
| `id` | String, UUID | |
| `kind` | `SIGNED_IN`, `NOT_LISTED`, `EMAIL_NOT_CONFIRMED`, `FAILED` or `SIGNED_OUT` | The middle three are refusals |
| `email` | String, optional | As reported by Google |
| `at` | DateTime, indexed | Deleted after 90 days (FR-013) |

There is deliberately no link to `Person`: the record also covers people who are not on the list. Sign-ins of stand-in users are not recorded.

## LeaveRequest (unchanged)

`employeeId` now holds either a `Person.id` or, for existing test data, a stand-in ID such as `employee-1`. The two cannot be confused, because `Person.id` is always a UUID. There is no foreign key, because stand-in users have no row in `Person`.

**Whose requests a manager sees** (FR-010, FR-012): requests whose `employeeId` is a `Person` with the role `EMPLOYEE`, including removed people.

## State of a sign-in

```text
not signed in ──start──> at Google ──confirmed and listed──> signed in
      ^                      │                                   │
      │                      └──refused, cancelled, failed──┐    │
      └─────────────────────────────────────────────────────┴────┘
                         signed out, 12 hours over, removed, address changed
```
