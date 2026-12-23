# Contract: Leave Requests

**Plan**: [../plan.md](../plan.md) | **Status**: Proposed — pending Technical Lead acceptance (§9.3)

LeaveFlow exposes no public API. These are the pages, and the application-layer operations that they use.

## Pages

| Path | Who | Content |
|---|---|---|
| All pages | Anyone | Stand-in user menu and navigation |
| `/` | Anyone | "LeaveFlow" heading and links to the pages below |
| `/requests` | Any stand-in user | Their own requests, with links to change and withdraw Pending ones |
| `/requests/new` | Any stand-in user | Request form; shows the confirmation after submitting |
| `/requests/[id]/edit` | Owner of a Pending request | The same form, filled in |
| `/team-requests` | Manager | The three employees' requests, read-only |

Without a chosen stand-in user, the pages ask the person to choose one and show no requests.

## Operations

Every operation finds the current stand-in user on the server, and checks permission before doing anything else. None accepts a user ID as proof of who is acting.

| Operation | Input | Success | Refusals |
|---|---|---|---|
| Choose stand-in user | User ID | User stored in cookie | Unknown user |
| Submit request | Details, form user ID | Own request view | No user; user switched; list of rule problems; could not be saved |
| List own requests | — | Own request views, newest submission first | No user |
| Get own request | Request ID | Own request view | No user; not found (also when owned by someone else) |
| Change request | Request ID, version, details, form user ID | Own request view | As for submit, plus: not found; no longer Pending; outdated version |
| Withdraw request | Request ID, form user ID | Own request view | No user; user switched; not found; no longer Pending; could not be saved |
| List employees' requests | — | Team request views, newest submission first | No user; not the manager |

*Details*: leave type, start date, end date, day part, optional reason.

Requirements covered: submit (FR-001 to FR-010, FR-012 to FR-014), list own (FR-015), change (FR-016, FR-018, FR-021), withdraw (FR-017, FR-018), list employees' (FR-019). By design there is no length limit (FR-009), notification (FR-011) or delete operation (FR-020).

## Views

| Field | Own request view | Team request view |
|---|---|---|
| Employee name | — | Yes |
| Leave type, dates, day part, days used, status | Yes | Yes |
| Request ID and version | Yes | No |
| Reason | Yes | **Never**, and no sign that one exists (FR-019) |

The team query does not select the reason from the database, so it cannot reach the page by mistake.

## Problems

Rule problems are returned as typed values, not as finished text, and the presentation layer words them in plain language. Values that a message needs are included: days requested and available for a balance problem, and the type and dates of the other request for an overlap. After a refusal, the form keeps what was entered (AS-2.3).

Unexpected errors are logged on the server without the reason or other request details. The person is told only that the request was not saved.
