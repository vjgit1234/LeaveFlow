# Data Model: Leave Balance Questions

**Plan**: [plan.md](./plan.md) | **Status**: Proposed — pending Technical Lead acceptance (§9.3)

**No table, column or migration is added.** Questions and answers are never stored (FR-011). The shapes below exist only while a question is being answered, or in the open page.

## Question (browser to LeaveFlow)

| Field | Rules |
|---|---|
| `question` | Text. Spaces around it are removed. 1 to 300 characters (FR-009, AS-2.3) |
| `earlierQuestions` | List of texts, oldest first. The server uses only the last 5. Each follows the same length rule |
| `boxUserId` | The user the box was opened for. Only compared with the current user, never used to decide whose balance is read (R7) |

Anything else in the request is ignored. A request that does not have this form is refused.

## Reading (AI service to LeaveFlow)

| Field | Meaning |
|---|---|
| `ownBalanceTypes` | Which of `ANNUAL`, `SICK`, `UNPAID` the person asks about for themselves. All three when no type is named (AS-1.6) |
| `asksUnknownLeaveType` | Asks about a leave type that LeaveFlow does not have |
| `asksAboutOtherPerson` | Asks about someone else's balance or requests |
| `asksSomethingElse` | Asks anything else that is out of scope (FR-004) |

The reading is untrusted. Leave types are compared without regard to capitalization, and duplicates are removed. An unknown value or missing field makes the whole reading invalid, which is a system problem (R5). It has no free text, so nothing written by the AI can be shown.

## Reply rules (domain layer)

| Reading | Reply |
|---|---|
| At least one own leave type | Balance for each, plus a note for each other field that is true |
| No own type; at least one other field is true | Not answered, with the reason or reasons, and help |
| Nothing set | Not understood, with help |

*Help* means example questions and the person's own three balances, shown apart from the answer (FR-005). It is not added when a balance was answered.

## Balance

Read from Pending requests with the existing `findPendingRequests` and calculated with the existing `availableHalfDays` (feature 003, FR-008). It is read again for every question, on the server, when the question arrives. Half days are whole units until they are worded.

## Conversation (open page only)

An ordered list of questions and their replies, for one stand-in user in one window.

```text
empty -> (question answered) -> grows
  ^                               |
  +--- reload, leave LeaveFlow, --+
       or switch user
```

- Questions refused as empty or too long are not added and do not count as earlier questions.
- Earlier replies are never changed or sent back to the server.
