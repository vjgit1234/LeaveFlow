# Feature Specification: Sign In with Google

**Feature Branch**: `005-sign-in`

**Jira Story**: None – reason: no Jira story exists for this feature (stated by the user, 2026-12-28)

**Change Class**: Class A – New Feature *(proposed; to be confirmed by Technical Lead; see Constitution §3)*

**Created**: 2026-12-28

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — see Constitution §4.4)*

**Approvals**: Recorded separately in `approvals.md` in this directory (human-only — Constitution §4.3; not created yet). The Status field tracks workflow only; approvals.md is authoritative.

**Input**: User description: "Google sign-in, listed people only, start the 005 spec"

## Background

Today, anyone who opens LeaveFlow chooses one of four fictional stand-in users from a menu ([feature 003](../003-submit-leave-request/spec.md), FR-001). Nothing proves who is choosing, so LeaveFlow must not be used with real employees or real leave data.

This feature replaces that choice with sign-in. It is also required before AI assistants may be connected to LeaveFlow (Constitution §9.5.6).

In this specification:

- **The list** means the people who may use LeaveFlow, each with an email address, a name and a role.
- **A listed person** is someone on the list.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in as myself (Priority: P1) [CRITICAL JOURNEY: Yes]

A listed person opens LeaveFlow, signs in with their Google account, and sees their own leave.

**Actor / Role**: Employee or manager

**Why this priority**: It is the purpose of the feature. Every other rule about who may see what depends on it.

**Independent Test**: Sign in as two listed test people, one after the other. Verify that each sees only their own requests and balances, and has the access that belongs to their role.

**Acceptance Scenarios**:

1. **AS-1.1** **Given** a listed person is not signed in, **When** they sign in with the Google account whose email address is on the list, **Then** LeaveFlow opens and shows their name.
2. **AS-1.2** **Given** a listed employee has signed in, **When** they submit a leave request, **Then** it is recorded for them, and they see it among their own requests.
3. **AS-1.3** **Given** two listed employees, **When** each signs in and looks at their requests and balances, **Then** each sees only their own.
4. **AS-1.4** **Given** a listed employee has signed in, **When** they open the employees' requests, **Then** they are refused.
5. **AS-1.5** **Given** a listed manager has signed in, **When** they open the employees' requests, **Then** they see them as in feature 003, without reasons.
6. **AS-1.6** **Given** a person is not signed in, **When** they follow a link to a LeaveFlow page and then sign in, **Then** they arrive at that page, if their role may open it.
7. **AS-1.7** **Given** a person has signed in, **When** they use any page, **Then** there is no way to choose to act as someone else.
8. **AS-1.8** **Given** two listed managers, each with a request of their own, **When** each opens the employees' requests, **Then** both see the requests of all listed employees, and neither sees the other manager's.
9. **AS-1.9** **Given** a person was just added to the list, **When** they first sign in, **Then** their balances are Annual 15, Sick 10 and Unpaid 10 days.

---

### User Story 2 - Keep out people who are not on the list (Priority: P1) [CRITICAL JOURNEY: Yes]

Someone who is not on the list, or has not signed in, cannot see or do anything in LeaveFlow.

**Actor / Role**: Anyone who can open the application

**Why this priority**: Sign-in protects nothing unless everyone else is refused.

**Independent Test**: Try to use every page and action without signing in, and with a Google account that is not on the list. Verify that nothing is shown, recorded or changed.

**Acceptance Scenarios**:

1. **AS-2.1** **Given** a person is not signed in, **When** they open any page that shows or changes leave data, **Then** they are asked to sign in and no leave data is shown.
2. **AS-2.2** **Given** a person is not signed in, **When** a request to submit, change or withdraw leave, or a balance question, is sent anyway, **Then** it is refused, and nothing is recorded, changed or sent to the outside AI service.
3. **AS-2.3** **Given** a person's Google account is not on the list, **When** they sign in with it, **Then** LeaveFlow says that this account has no access and offers to try another account. It does not reveal who is on the list.
4. **AS-2.4** **Given** a person cancels at Google, or Google reports a problem, **When** they return to LeaveFlow, **Then** they are not signed in, and are told in plain language that they can try again.
5. **AS-2.5** **Given** a person is signed in, **When** they are removed from the list, **Then** they are refused the next time they open a page or do anything.
6. **AS-2.6** **Given** a person is signed in, **When** their role on the list changes, **Then** the new role applies the next time they open a page or do anything.
7. **AS-2.7** **Given** an employee with requests was removed from the list, **When** a manager opens the employees' requests, **Then** the removed employee's requests are still shown.
8. **AS-2.8** **Given** people have signed in, been refused and signed out, **When** the technical administrator looks at the record, **Then** it shows each of these with its time and, if Google reported one, the email address.
9. **AS-2.9** **Given** the record has an entry older than 90 days, **When** old entries are deleted, **Then** that entry is gone and newer ones remain.

---

### User Story 3 - Sign out (Priority: P2) [CRITICAL JOURNEY: No]

A person ends their use of LeaveFlow, so that the next person at the same computer cannot see their leave.

**Actor / Role**: Employee or manager

**Why this priority**: It protects people on shared computers. It depends on Story 1.

**Independent Test**: Sign in, ask a balance question, and sign out. Verify that nothing of that person can be seen, also with the browser's Back button.

**Acceptance Scenarios**:

1. **AS-3.1** **Given** a person is signed in, **When** they sign out, **Then** they are asked to sign in again, and no leave data is shown.
2. **AS-3.2** **Given** a person has signed out, **When** they press the browser's Back button, **Then** no leave data and no balance conversation of theirs is shown.
3. **AS-3.3** **Given** a person has LeaveFlow open in two windows of the same browser, **When** they sign out in one and then use the other, **Then** the other refuses and asks them to sign in.
4. **AS-3.4** **Given** a person signed out and another listed person signs in on the same browser, **When** the first person's page is still open in another window, **Then** nothing done there is recorded for the wrong person.
5. **AS-3.5** **Given** a person's sign-in has ended by itself, **When** they next do something, **Then** it is not carried out, and they are asked to sign in again.

---

### Edge Cases

- The email address on the list differs from the Google address only in capital letters: it is the same person.
- Google reports that the email address is not confirmed: sign-in is refused.
- A person has several Google accounts: they can choose which one to use, also after being refused.
- Someone tries the old way of choosing a stand-in user, for example with a stored browser setting: it gives no access.
- A sign-in ends while a person is filling in a request: nothing is recorded (AS-3.5).
- Google is not available: nobody can sign in. People who are already signed in can continue.
- The list is empty or cannot be read: nobody gets access.
- The same email address is added to the list a second time: the second entry is not accepted, because each person has exactly one role (FR-003; see A-5).
- A person is removed from the list while they have Pending requests: the requests are kept and stay Pending (FR-012).
- A removed person is added to the list again with the same email address: their earlier requests belong to them again (FR-012).
- The administrator changes the email address of a listed person: their requests stay with them (FR-012).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: People MUST sign in with a Google account before they can see or do anything with leave data. This MUST apply to every page, every action and balance questions.
- **FR-002**: Only a listed person MUST get access. They are recognized by the email address that Google confirms. Everyone else MUST be refused, without revealing who is on the list.
- **FR-003**: Each listed person MUST have exactly one role: employee or manager. The role MUST come from the list, never from Google or the browser. The rules for each role in features 003 and 004 do not change.
- **FR-004**: The list MUST be maintained by a technical administrator, outside the application. LeaveFlow MUST NOT offer a page or action for viewing or changing the list.
- **FR-005**: Every request, balance and answer MUST belong to the signed-in person. The identity MUST be established on the server for every action, never taken from what the browser claims.
- **FR-006**: The menu for choosing a stand-in user MUST be removed. The four fictional stand-in users MUST remain available for development and automated tests only, as the only exception to FR-001. It MUST be impossible to use them in a production build, whatever its settings.
- **FR-007**: Every page MUST show the name of the signed-in person and a way to sign out.
- **FR-008**: A sign-in MUST end when the person signs out, and by itself 12 hours after signing in, also when the person is still using LeaveFlow.
- **FR-009**: When a person is removed from the list or their role changes, this MUST take effect the next time they open a page or do anything.
- **FR-010**: Every manager MUST be able to view the requests of all listed employees. There can be more than one manager. Managers MUST NOT see each other's requests. In feature 003 there is one manager, who sees the three stand-in employees.
- **FR-011**: Each listed person MUST start with the same fixed balances as in feature 003: Annual 15, Sick 10 and Unpaid 10 days.
- **FR-012**: When a person is removed from the list, their requests MUST be kept. A removed employee's requests MUST stay visible to managers, under the same rules as other employees' requests. If the person is added again with the same email address, their earlier requests MUST belong to them again. When the administrator changes a listed person's email address, their requests MUST stay with them.
- **FR-013**: LeaveFlow MUST keep a record of sign-ins, refused sign-ins and sign-outs. Each entry MUST contain what happened, the time, and the email address if Google reported one. Only the technical administrator may see the record, outside the application. Entries MUST be deleted after 90 days.
- **FR-014**: A person who is not signed in MUST see only a sign-in page, including the messages about a failed sign-in.
- **FR-015**: LeaveFlow MUST ask Google only for what it needs to recognize the person: their email address and basic profile. It MUST NOT ask for access to their mail, calendar, contacts or files, and MUST NOT receive or store their Google password.
- **FR-016**: When sign-in fails, LeaveFlow MUST say so in plain language and MUST NOT show internal details.

### Relation to earlier features

After approval, this specification replaces these requirements. The approved specifications of features 003 and 004 are not edited.

| Earlier requirement | Replaced by |
|---|---|
| Feature 003, FR-001: four stand-in users, chosen from a menu | FR-001 to FR-007 |
| Feature 003, FR-019: the manager views the requests of the three employees | FR-010, for whose requests are shown; the other rules stay |
| Feature 003 and 004: "stand-in user" as the current person | The signed-in person |
| Feature 004, FR-012: the conversation ends when switching to another stand-in user | It ends when the person signs out or another person signs in |

### Key Entities *(include if feature involves data)*

- **Listed person**: Someone who may use LeaveFlow. Has an email address, a name and one role. Requests are linked to this person.
- **Sign-in**: The period in which LeaveFlow recognizes a person in one browser. Starts after Google confirms who they are and ends as in FR-008.
- **Leave request** and **leave balance**: As in feature 003. Now linked to a listed person instead of a stand-in user.

## Security & Privacy *(mandatory — Constitution Principle V)*

- **Authorization rules**: Nobody has access without signing in. Listed employees have access to their own leave only. Managers can also view employees' requests as in FR-010. These rules are enforced server-side.
- **Data sensitivity**: Names, email addresses and roles are personal data. Leave types can reveal illness. Google learns that a person signs in to LeaveFlow, but receives no leave data. The record of sign-ins (FR-013) also contains email addresses of people who were refused. How long requests of removed people are kept must be decided before real use.
- **Use of real data**: Google accounts, names and email addresses of real people are real personal data, while Principle V allows only synthetic data in development and tests. Therefore only Google accounts created for testing, with fictional names, may be on the list until real use is separately approved. This also applies to the project members' own accounts.
- **Existing test data**: Requests already recorded for stand-in users are kept for development. They stay linked to the stand-in users, and people who sign in with Google MUST NOT see them.
- **Input boundaries**: Everything that returns from Google through the browser, the address of the page to open after sign-in, and the stored sign-in itself. All are untrusted until checked.
- **Security-sensitive decisions**: Google as an outside service, how a sign-in is stored and ended, protection against forged sign-ins, how the list is protected, and any way to sign in for automated tests. These need Technical Lead review before implementation (Principle V). Google's secret must be kept out of code, logs and commits.

## Out of Scope *(mandatory)*

- Signing in with anything other than Google, such as Microsoft, an email link or a password.
- People creating their own access, or asking for it in LeaveFlow.
- Roles other than employee and manager, and acting on behalf of someone else.
- Approving or rejecting leave requests.
- The MCP server, the internal chatbot and access for AI assistants (Constitution §9.5).
- An audit trail of leave requests and other actions apart from signing in (FR-013).
- A page in LeaveFlow for viewing or changing the list. It is planned as a later feature, before real use.
- Putting LeaveFlow into production, and approval for use with real leave data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of attempts to see or change leave data without signing in, or with an account that is not on the list, are refused.
- **SC-002**: 100% of requests, balances and answers belong to the person who is signed in.
- **SC-003**: A listed person who is already signed in to Google in their browser reaches LeaveFlow within 30 seconds of choosing to sign in.
- **SC-004**: After signing out, none of the person's leave data can be seen in that browser, including with the Back button.

## Assumptions *(mandatory)*

| # | Assumption | Affects business behavior? | Confirmed in Clarifications? |
|---|---|---|---|
| A-1 | The 30 seconds in SC-003 are suitable for the pilot | No | Yes, 2026-12-29 |
| A-2 | The name shown is the one on the list, not the one in the Google account | No | Yes, 2026-12-29 |
| A-3 | English only, and a current desktop browser; usable on a phone (feature 003, A-2 and A-3) | No | Yes, 2026-12-29 |
| A-4 | After sign-in, people arrive at the page they wanted to open, or otherwise at the home page | No | Yes, 2026-12-29 |
| A-5 | A second entry with an email address that is already on the list is not accepted | Yes | Yes, 2026-12-29 |

## Clarifications

| Date | Question | Answer | Decided by (role) |
|---|---|---|---|
| 2026-12-28 | How do people sign in? | With an existing Google account | Product Owner |
| 2026-12-28 | Who may sign in? | Only people on a list in LeaveFlow, each with the role employee or manager | Product Owner |
| 2026-12-28 | Is sign-in built before AI access through MCP? | Yes | Product Owner |
| 2026-12-29 | Q1: What happens to the four fictional stand-in users? | They stay for development and automated tests only, and cannot be used in a production build | Product Owner |
| 2026-12-29 | Q2: Which Google accounts may be used? | Test accounts only, until real use is separately approved | Product Owner |
| 2026-12-29 | Q3: Who maintains the list, and how? | A technical administrator, outside the application | Product Owner |
| 2026-12-29 | Q4: When does a sign-in end by itself? | 12 hours after signing in | Product Owner |
| 2026-12-29 | Q5: When does removal from the list or a role change take effect? | At the person's next action | Product Owner |
| 2026-12-29 | Q3, confirmed: Is a page for the list needed? | Not for now; planned as a later feature | Product Owner |
| 2026-12-29 | Q6: Whose requests does a manager see? | Those of all listed employees; several managers possible, who do not see each other's | Product Owner |
| 2026-12-29 | Q7: Which balances does each person start with? | The same for everyone: Annual 15, Sick 10, Unpaid 10 days | Product Owner |
| 2026-12-29 | Q8: What happens to the requests of a removed person? | Kept, and still visible to managers | Product Owner |
| 2026-12-29 | Q9: Is there a record of sign-ins? | Yes: sign-ins, refusals and sign-outs, with time and email address; administrator only; deleted after 90 days | Product Owner |
| 2026-12-29 | Q10: What is shown before signing in? | Only a sign-in page | Product Owner |
| 2026-12-29 | Q11: What happens to existing test requests of stand-in users? | Kept for development; people who sign in with Google never see them | Product Owner |
| 2026-12-29 | Q12: Are Stories 1 and 2 critical journeys? | Yes, both | Product Owner |
| 2026-12-29 | Q13: Does a person who is removed and added again get their earlier requests back? | Yes, with the same email address | Product Owner |
| 2026-12-29 | Are assumptions A-1 to A-5 correct? | Yes, all | Product Owner |
| 2026-12-29 | Is the Out of Scope list correct? | Yes | Product Owner |
| 2026-12-29 | Q14: What happens to a person's requests when their email address on the list is changed? | They stay with the person | Product Owner |
