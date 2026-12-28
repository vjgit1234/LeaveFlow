# Contract: Leave Balance Questions

**Plan**: [../plan.md](../plan.md) | **Shapes**: [../data-model.md](../data-model.md) | **Status**: Proposed — pending Technical Lead acceptance (§9.3)

## Question box (every page)

| Part | Behavior |
|---|---|
| Button | Opens and closes the box (A-4). Closing does not end the conversation |
| Whose balance | Names the current stand-in user (FR-007) |
| Conversation | All questions and replies in order; new replies are announced to screen readers |
| Input | One question at a time; the button to ask is disabled while waiting |
| Notice | Always visible with the box: "The text of your questions is sent to an outside AI service. Do not enter personal or medical details." (FR-010) |

Without a chosen stand-in user, the box asks the person to choose one and has no input.

## Internal address

`POST /balance-questions` accepts and returns JSON. It is for the question box only, not a public API.

The server works in this order and stops at the first refusal:

1. Find the current stand-in user from the cookie.
2. Compare it with the user the box was opened for.
3. Check the question and earlier questions.
4. Read the person's own balances.
5. Send the texts to the AI service and check its reading.
6. Decide the reply.

Nothing is sent to the AI service unless steps 1 to 4 succeed.

| Reply | Contains | Requirement |
|---|---|---|
| Answer | Leave types with days; notes on parts not answered | FR-003, FR-013 |
| Cannot answer | Reasons; own balances | FR-004, FR-005, AS-3.1 |
| Not understood | Own balances | FR-005 |
| System problem | Own balances, or none if they cannot be read | FR-014 |
| Refused: no user | — | FR-002 |
| Refused: user switched | — | FR-006, FR-007 |
| Refused: empty, too long, or invalid request | Length limit where relevant | FR-009, AS-2.3 |

Replies are typed values. The presentation layer words them. No operation changes a request or a balance (FR-008).

## Wording

| Case | Example |
|---|---|
| One type | "You have 5 Annual days left." |
| Several | "You have 15 Annual days, 10 Sick days and 10 Unpaid days left." |
| Half day, one day | "You have 14.5 Annual days left." / "You have 1 Annual day left." |
| None left | "You have no Annual days left." |
| Unknown type | "LeaveFlow does not have that type of leave." |
| Another person | "I can only answer questions about your own balance." |
| Something else | "I can only tell you how many days of leave you have left." |
| Balance answered, but not the rest | "You have 10 Sick days left. I cannot answer the rest of your question." |
| Not understood | "I did not understand that question." |
| System problem | "Your question could not be answered because of a system problem. Please try again later." |
| User switched | "The person was changed in another window. Reload the page to continue." |

Example questions: "How many annual leave days do I have left?", "How much sick leave is left?", "What are my balances?"

## Outside AI service

| | |
|---|---|
| Sent | Fixed instruction, fixed answer format, the question, up to 5 earlier questions |
| Never sent | Name, user ID, role, balances, answers, requests, reasons |
| Received | A reading, as defined in the data model |
| Limits | 4 seconds, no retry (R5) |
