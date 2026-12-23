# Feature Specification: Submit a Leave Request

**Feature Branch**: `003-submit-leave-request`

**Jira Story**: None – reason: no Jira story exists for this feature (stated by the user, 2026-12-23)

**Change Class**: Class A – New Feature *(proposed; to be confirmed by Technical Lead; see Constitution §3)*

**Created**: 2026-12-23

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — see Constitution §4.4)*

**Approvals**: Recorded separately in `approvals.md` in this directory (human-only — Constitution §4.3; not created yet). The Status field tracks workflow only; approvals.md is authoritative.

**Input**: User description: "submit a leave request, use stand-in users, no Jira story"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Submit a leave request (Priority: P1) [CRITICAL JOURNEY: Yes – PO designation, 2026-12-23]

An employee who needs time off chooses a type of leave and the dates, then submits the request. LeaveFlow confirms that the request was received and keeps a record of it.

**Actor / Role**: Employee (a stand-in user during the pilot)

**Why this priority**: Without a submitted request there is nothing to review, approve, count or report. Later leave features build on it.

**Independent Test**: Acting as a stand-in employee, submit a request with valid details. Verify that LeaveFlow confirms it and that the recorded details match what was entered.

**Acceptance Scenarios**:

1. **AS-1.1** **Given** an employee has entered a leave type and dates that satisfy all rules in this specification, **When** they submit the request, **Then** LeaveFlow records one request with those details for that employee and confirms the submission.
2. **AS-1.2** **Given** a request was just submitted, **When** the confirmation appears, **Then** it shows the leave type, the dates, and the status of the request (FR-010).
3. **AS-1.3** **Given** two different stand-in employees, **When** each submits a request, **Then** each request is recorded for the employee who submitted it.
4. **AS-1.4** **Given** an employee enters leave from a Friday to the following Tuesday with no federal holiday in between, **When** LeaveFlow shows the days used, **Then** it shows 3 days.
5. **AS-1.5** **Given** an employee enters leave from Monday to Friday in a week with one federal holiday on a weekday, **When** LeaveFlow shows the days used, **Then** it shows 4 days.
6. **AS-1.6** **Given** an employee enters one countable date and chooses the morning or the afternoon, **When** LeaveFlow shows the days used, **Then** it shows 0.5 days.
7. **AS-1.7** **Given** 4 July 2027 is a Sunday, **When** an employee enters leave from Monday 5 July to Friday 9 July 2027, **Then** LeaveFlow shows 4 days, because the holiday is observed on Monday.
8. **AS-1.8** **Given** an employee was ill, **When** they submit a Sick request that started exactly 7 days ago, **Then** it is recorded.
9. **AS-1.9** **Given** an employee leaves the reason empty, **When** they submit an otherwise valid request, **Then** it is recorded.
10. **AS-1.10** **Given** an employee enters more than one date, **When** they fill in the request, **Then** they cannot choose a morning or an afternoon.

---

### User Story 2 - Correct an invalid request (Priority: P2) [CRITICAL JOURNEY: No]

An employee makes a mistake in a request. LeaveFlow explains what is wrong, so that the employee can correct it and submit again.

**Actor / Role**: Employee (a stand-in user during the pilot)

**Why this priority**: It keeps unusable requests out of the records and lets employees fix mistakes without help. It depends on Story 1.

**Independent Test**: Submit requests that each break one rule. Verify that each is refused with a message about that rule, and that nothing is recorded.

**Acceptance Scenarios**:

1. **AS-2.1** **Given** a required detail is missing, **When** the employee submits, **Then** the request is not recorded and LeaveFlow identifies the missing detail.
2. **AS-2.2** **Given** the end date is before the start date, **When** the employee submits, **Then** the request is not recorded and LeaveFlow explains the date problem.
3. **AS-2.3** **Given** a submission was refused, **When** the employee sees the message, **Then** the details they entered are still there to correct.
4. **AS-2.4** **Given** the employee has corrected every reported problem, **When** they submit again, **Then** the request is recorded as in AS-1.1.
5. **AS-2.5** **Given** an employee has 15 Annual days available, **When** they submit an Annual request that uses 16 days, **Then** it is not recorded and LeaveFlow states that 16 days were requested and 15 are available.
6. **AS-2.6** **Given** an employee has 15 Annual days available, **When** they submit an Annual request that uses exactly 15 days, **Then** it is recorded.
7. **AS-2.7** **Given** an employee has 15 Annual days and a Pending Annual request that uses 10, **When** they submit another Annual request that uses 6 days, **Then** it is refused and LeaveFlow states that 5 days are available.
8. **AS-2.8** **Given** an employee has used all their Annual days, **When** they submit a valid Sick or Unpaid request within that type's balance, **Then** it is recorded.
9. **AS-2.9** **Given** an employee chooses Annual or Unpaid leave, **When** they submit a request that starts yesterday, **Then** it is not recorded and LeaveFlow explains the start date rule.
10. **AS-2.10** **Given** an employee chooses Sick leave, **When** they submit a request that started 8 days ago, **Then** it is not recorded and LeaveFlow explains the start date rule.
11. **AS-2.11** **Given** an employee has a Pending request, **When** they submit another that shares a date with it, and the two are not a morning and an afternoon request, **Then** it is not recorded and LeaveFlow identifies the request it overlaps.
12. **AS-2.12** **Given** an employee has a Withdrawn request, **When** they submit a valid request for the same dates, **Then** it is recorded.
13. **AS-2.13** **Given** the dates cover only a weekend or a federal holiday, **When** the employee submits, **Then** the request is not recorded and LeaveFlow explains that it contains no leave days.
14. **AS-2.14** **Given** an employee has the balance, **When** they submit a request that starts more than 12 months ahead, **Then** it is not recorded and LeaveFlow explains the limit.
15. **AS-2.15** **Given** an employee enters a reason longer than 500 characters, **When** they submit, **Then** the request is not recorded and LeaveFlow explains the limit.
16. **AS-2.16** **Given** an employee has a Pending morning request, **When** they submit an afternoon request for the same date, **Then** it is recorded.
17. **AS-2.17** **Given** an employee has a Pending morning request, **When** they submit a full-day or another morning request for the same date, **Then** it is not recorded and LeaveFlow identifies the request it overlaps.
18. **AS-2.18** **Given** an employee has 0.5 Annual days available, **When** they submit an Annual request for one full day, **Then** it is not recorded and LeaveFlow states that 1 day was requested and 0.5 are available.

---

### User Story 3 - See my requests (Priority: P2) [CRITICAL JOURNEY: No]

An employee looks at the leave requests they have submitted, to check the dates and status.

**Actor / Role**: Employee (a stand-in user during the pilot)

**Why this priority**: It gives employees a lasting record after the confirmation has gone, and it is the starting point for Story 4.

**Independent Test**: Submit requests as two stand-in employees. Verify that each sees all of their own requests and none of the other's.

**Acceptance Scenarios**:

1. **AS-3.1** **Given** an employee has submitted requests, **When** they open their list, **Then** each request is shown with its leave type, dates, days used and status.
2. **AS-3.2** **Given** another employee has submitted requests, **When** the first employee opens their own list, **Then** none of the other employee's requests appear.
3. **AS-3.3** **Given** an employee has no requests, **When** they open their list, **Then** LeaveFlow says that there are none.

---

### User Story 4 - Change or withdraw a request (Priority: P3) [CRITICAL JOURNEY: No]

An employee's plans change. They change the details of a request, or withdraw it.

**Actor / Role**: Employee (a stand-in user during the pilot)

**Why this priority**: It keeps records accurate without outside help. It depends on Stories 1 and 3.

**Independent Test**: Submit a request, change it and verify the new details. Then withdraw it and verify the result. Verify that another employee can do neither.

**Acceptance Scenarios**:

1. **AS-4.1** **Given** an employee has a Pending request, **When** they save valid new details, **Then** the same request shows the new details, stays "Pending", and no second request is created.
2. **AS-4.2** **Given** an employee is changing a request, **When** the new details break a rule, **Then** the change is refused with an explanation and the original request is unchanged.
3. **AS-4.3** **Given** an employee has a Pending request, **When** they withdraw it and confirm, **Then** it stays in their list with the status "Withdrawn", and its days are available again.
4. **AS-4.4** **Given** an employee is asked to confirm a withdrawal, **When** they decline, **Then** the request is unchanged.
5. **AS-4.5** **Given** a request belongs to another employee, **When** someone attempts to change or withdraw it, **Then** the attempt is refused and the request is unchanged.
6. **AS-4.6** **Given** a Pending request whose start date has passed, **When** the employee withdraws it and confirms, **Then** it is withdrawn.
7. **AS-4.7** **Given** a request is "Withdrawn", **When** the employee views it, **Then** it cannot be changed or withdrawn again.
8. **AS-4.8** **Given** an employee has 15 Annual days and one Pending Annual request that uses 10, **When** they change it to use 12 days, **Then** the change is saved and 3 days are available.
9. **AS-4.9** **Given** a Pending Annual request that started yesterday, **When** the employee changes only its end date to a valid date, **Then** the change is saved.
10. **AS-4.10** **Given** a Pending Sick request that started 3 days ago, **When** the employee changes its leave type to Annual and keeps the start date, **Then** the change is refused with an explanation of the start date rule, and the original request is unchanged.
11. **AS-4.11** **Given** an employee has the same Pending request open in two browser windows and has saved a change in the first, **When** they save the outdated version in the second, **Then** it is refused, the first change is kept, and LeaveFlow tells them to reload the request.

---

### User Story 5 - View employees' requests as the manager (Priority: P3) [CRITICAL JOURNEY: No]

The manager looks at the requests that employees have submitted, to know who has asked for time off.

**Actor / Role**: Manager (a stand-in user during the pilot)

**Why this priority**: It makes submitted requests useful to someone other than the employee, before approval exists. It depends on Story 1.

**Independent Test**: Submit requests as two employees, one with a reason. Acting as the manager, verify that both are listed without the reason, and that neither can be changed. Verify that an employee cannot open this view.

**Acceptance Scenarios**:

1. **AS-5.1** **Given** employees have submitted requests, **When** the manager opens the employees' requests, **Then** each is shown with the employee, leave type, dates, days used and status.
2. **AS-5.2** **Given** an employee's request has a reason, **When** the manager views the request, **Then** the reason is not shown and LeaveFlow does not reveal that one exists.
3. **AS-5.3** **Given** the manager is viewing an employee's request, **When** they attempt to change or withdraw it, **Then** the attempt is refused and the request is unchanged.
4. **AS-5.4** **Given** a person is acting as an employee, **When** they attempt to open the employees' requests, **Then** they are refused.

---

### Edge Cases

- The employee submits the same request twice in quick succession, for example by double-clicking: one submission must produce only one request (FR-012).
- The request starts and ends on the same day: the employee chooses a full day, the morning or the afternoon (FR-003).
- A half-day request is changed to cover several days: it becomes full days (FR-003).
- The request covers only weekends or federal holidays: it is refused (FR-006).
- The request crosses a month or year end, or includes 29 February.
- New Year's Day falls on a Saturday, so the holiday is observed on 31 December of the previous year (FR-006).
- It is already tomorrow in the employee's own time zone, but not in US Eastern time: US Eastern time decides (FR-005).
- The request overlaps another Pending request of the same employee: it is refused (FR-007).
- The request could not be recorded because of a system problem: the employee must be told that it was not submitted (FR-013).
- No stand-in user has been chosen: nothing can be submitted (FR-001).
- The request uses exactly the balance available: it is accepted (FR-008).
- Two requests submitted at almost the same time would together exceed the balance: at most one is accepted (FR-008).
- The employee changes a request that would exceed the balance only if its own earlier days were counted as well: the change is accepted (FR-008).
- The request was withdrawn in one browser window while still open in another: it can no longer be changed (FR-018).
- The request was changed in one browser window while an older version is open in another: saving the older version is refused (FR-021).
- Today is 29 February: the latest allowed start date is 28 February next year (FR-005).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: LeaveFlow MUST provide four fictional stand-in users: three employees and one manager. A person chooses which one they are acting as from a menu shown on every page. Every request MUST be recorded for the stand-in user who submits it, and a submission MUST be refused when no valid stand-in user is identified.
  - The manager submits, sees, changes and withdraws their own leave under the same rules as an employee. In this specification, "employee" includes the manager wherever it describes a person's own requests.
  - The manager can also view the three employees' requests (FR-019).
- **FR-002**: Employees MUST choose exactly one leave type for each request: Annual, Sick or Unpaid.
- **FR-003**: Employees MUST provide a start date and an end date, and the end date MUST NOT be before the start date.
  - When the start and end dates are the same, the employee MUST choose a full day, the morning or the afternoon. A morning or an afternoon uses 0.5 days.
  - A request for more than one day MUST consist of full days only.
- **FR-004**: A request MAY include a reason of up to 500 characters, for any leave type. LeaveFlow MUST ask people not to enter medical details. Only the person who submitted the request can see its reason.
- **FR-005**: LeaveFlow MUST apply these rules to the start date. There is no notice period.
  - Annual and Unpaid leave MUST start today or later.
  - Sick leave MUST start no more than 7 calendar days before today.
  - No request may start later than the same calendar date next year (12 months ahead).
  - When a request is changed, it may keep its original start date even if these rules would no longer allow it, provided that its leave type stays the same. A new start date, or a new leave type, MUST satisfy the rules for the chosen type.
  - "Today" is the current date in US Eastern time.
- **FR-006**: LeaveFlow MUST calculate how many days of leave a request uses, and show the number to the employee before they submit. These days do not count:
  - Saturdays and Sundays.
  - The 11 US federal holidays. When one falls on a Saturday, the Friday before it does not count; when one falls on a Sunday, the Monday after it does not count.

  A request that contains no countable days MUST be refused.
- **FR-007**: LeaveFlow MUST refuse a request that overlaps another Pending request of the same employee, whatever the leave types, and MUST identify the request it overlaps.
  - Two requests overlap when they share a date, except that a morning request and an afternoon request on the same date do not overlap.
  - Withdrawn requests are ignored. When a request is changed, it is not compared with itself.
- **FR-008**: LeaveFlow MUST check a request against the employee's balance for that leave type, and MUST refuse a request that uses more days than are available. The message MUST state the days requested and the days available.
  - Each stand-in user, including the manager, starts with fixed test balances: Annual 15 days, Sick 10 days, Unpaid 10 days.
  - The days available are the starting balance minus the days used by the employee's Pending requests of that type. Withdrawing a request gives its days back.
  - When a request is changed, its own earlier days MUST NOT count against it.
  - Requests submitted at almost the same time MUST NOT together exceed the balance.
- **FR-009**: There is no separate limit on the length of a request, because the balance limits it (FR-008).
- **FR-010**: Every submitted request MUST have the status "Pending", whatever its leave type, and the status MUST be shown to the employee. Approving or rejecting a request is not part of this feature.
- **FR-011**: LeaveFlow MUST NOT send notifications in this feature.
- **FR-012**: One submission MUST NOT create more than one request.
- **FR-013**: When a request is refused or cannot be recorded, LeaveFlow MUST tell the employee that it was not submitted and why, in plain language, and MUST NOT leave a partial record.
- **FR-014**: LeaveFlow MUST check every rule in this specification when the request is submitted, regardless of any checks made while the employee fills in the details.
- **FR-015**: Employees MUST be able to see a list of their own requests, showing for each the leave type, dates, morning or afternoon if it is a half day, days used and status.
- **FR-016**: Employees MUST be able to change their own request. A changed request MUST satisfy the same rules as a new one, except for the start date exception in FR-005. If the change is refused, the original request MUST stay as it was.
- **FR-017**: Employees MUST be able to withdraw their own request. LeaveFlow MUST ask for confirmation first.
- **FR-018**: A request can be changed or withdrawn at any time while it is "Pending", including on or after its start date. A withdrawn request MUST stay in the employee's list with the status "Withdrawn", and can no longer be changed.
- **FR-019**: The manager MUST be able to view the requests of the three employees, showing for each the employee, leave type, dates, morning or afternoon if it is a half day, days used and status, but never the reason. The manager MUST NOT be able to change or withdraw them.
- **FR-020**: Submitted requests MUST be kept until the test data is reset. LeaveFlow MUST NOT offer a way to delete a request.
- **FR-021**: If a request has changed since the employee opened it, LeaveFlow MUST refuse to save the outdated version, keep the request as it is, and tell the employee that the request has changed and must be reloaded.

### Key Entities *(include if feature involves data)*

- **Stand-in user**: A fictional person used in place of a signed-in user during the pilot: three employees and one manager. Has a name, a role, and an identity that requests are linked to.
- **Leave type**: Annual, Sick or Unpaid (FR-002).
- **Leave request**: One employee's request for leave. Holds the employee, the leave type, the start and end dates, the status, and when it was submitted. It also has a number of days used (FR-006) and, for a single day, whether it is a full day, a morning or an afternoon (FR-003). It may hold a reason (FR-004).
- **Leave balance**: An employee's fixed starting number of days for a leave type, from which the available days are worked out (FR-008).
- **Federal holiday**: A US federal holiday, which does not count as a leave day (FR-006).

## Security & Privacy *(mandatory — Constitution Principle V)*

- **Authorization rules**: Everyone may submit, see, change and withdraw only their own requests, meaning those of the stand-in user they are acting as. The manager may also view employees' requests without their reasons, and may not change them (FR-019). Employees may not view anyone else's requests. These rules are enforced server-side.
- **Limits of stand-in users**: Stand-in users do not prove who someone is, because anyone who can open the application can act as any of them. This feature therefore MUST NOT be used with real employees or real leave data until real sign-in exists.
- **Data sensitivity**: The leave type can reveal sensitive information, such as illness, and is visible to the manager. A reason can also be sensitive, so only the person who wrote it can see it (FR-004). Only synthetic data is used. Requests are kept until the test data is reset (FR-020).
- **Input boundaries**: Leave type, dates, full or half day, any reason, and the identity of the stand-in user. All are checked when submitted (FR-014).
- **Security-sensitive decisions**: The use of stand-in users instead of authentication needs Technical Lead review before implementation (Principle V).

## Out of Scope *(mandatory)*

- Real sign-in, passwords and account management, which will be a separate later feature.
- Use with real employees or real leave data.
- Approving or rejecting requests, which will come in a later feature. Until then, a request stays "Pending" unless the employee withdraws it.
- Notifications of any kind (FR-011).
- Deleting requests (FR-020).

*The following are proposed exclusions, for the Product Owner to confirm:*

- Accrual, carry-over, yearly renewal of balances, and editing balances in the application. The starting balances in FR-008 stay fixed.
- Team calendars and reports.
- Managing the list of leave types or public holidays in the application.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An employee can complete and submit a valid request in under 2 minutes, without instructions.
- **SC-002**: 100% of accepted submissions are recorded exactly once, for the correct employee, with the details that were entered.
- **SC-003**: 100% of submissions that break a rule in this specification are refused, with a message that identifies the problem, and leave no record.
- **SC-004**: After submitting, the employee sees whether it succeeded within 2 seconds under normal pilot use.

## Assumptions *(mandatory)*

| # | Assumption | Affects business behavior? | Confirmed in Clarifications? |
|---|---|---|---|
| A-1 | The targets in SC-001 (2 minutes) and SC-004 (2 seconds) are suitable for the pilot | No | Pending |
| A-2 | The application is in English only | No | Pending |
| A-3 | It is used in a current desktop web browser; the layout also remains usable on a phone | No | Pending |
| A-4 | All users are treated as being in US Eastern time | Yes | Yes – 2026-12-23 (Q18) |

## Clarifications

| Date | Question | Answer | Decided by (role) |
|---|---|---|---|
| 2026-12-23 | Which feature is built first? | Submit a leave request | Product Owner |
| 2026-12-23 | Is real sign-in built first, or are stand-in users used? | Stand-in users; real sign-in is a separate later feature | Product Owner |
| 2026-12-23 | Is there a Jira story? | No | Product Owner |
| 2026-12-23 | Q1: After submitting, what can the employee do? | See the confirmation and a list of their own requests, and change or withdraw a request | Product Owner |
| 2026-12-23 | Q2: Which leave types are offered? | Annual, Sick, Unpaid | Product Owner |
| 2026-12-23 | Q4: What status does a new request get? | Always "Pending"; approving comes in a later feature | Product Owner |
| 2026-12-23 | Q5: Is the request checked against a leave balance? | Yes; refuse the request if there is not enough | Product Owner |
| 2026-12-23 | Q3: Which days count as leave? | Weekends and the 11 US federal holidays do not count | Product Owner |
| 2026-12-23 | Q6: Where do balances come from? | Fixed test balances for each stand-in employee: Annual 15 days, Sick 10 days | Product Owner |
| 2026-12-23 | Q7: Which types are limited by a balance? | All three; Unpaid is 10 days | Product Owner |
| 2026-12-23 | Q8: Do Pending requests use up balance? | Yes, from submission; withdrawing gives the days back | Product Owner |
| 2026-12-23 | Q9: When can a request be changed or withdrawn? | Any time while Pending; withdrawn requests stay in the list | Product Owner |
| 2026-12-23 | Q10: Which stand-in users, and how is one chosen? | Three employees and one manager, chosen from a menu on every page | Product Owner |
| 2026-12-23 | Q11: Can leave be taken in half days? | Yes | Product Owner |
| 2026-12-23 | Q12: When can leave start? | Annual and Unpaid: today or later. Sick: also up to 7 days in the past. No notice period. The rule that a changed request may keep its original start date was proposed with this question, and no objection was raised | Product Owner |
| 2026-12-23 | Q13: What if dates overlap another Pending request? | Refuse, and show which request it overlaps; withdrawn requests do not count | Product Owner |
| 2026-12-23 | Q14: Holidays on weekends, and requests with no countable days? | The observed weekday does not count either; requests with no countable days are refused | Product Owner |
| 2026-12-23 | Q16: What does the manager do, and is anyone notified? | The manager submits their own leave and views employees' requests, read-only. No notifications | Product Owner |
| 2026-12-23 | Q17: Does a request include a reason? | Optional for every type, up to 500 characters, with a note not to enter medical details; visible only to the person who wrote it | Product Owner |
| 2026-12-23 | Q18: Time zone, limits, and changing the leave type? | US Eastern time; start up to 12 months ahead; no separate length limit; after a leave type change, the start date must fit the new type's rule | Product Owner |
| 2026-12-23 | Q19: How long are requests kept, and which journeys are critical? | Kept until the test data is reset, with no deletion in the application. Story 1 is a critical journey | Product Owner |
| 2026-12-23 | Q15: How do half days work? | Only for a one-day request: full day, morning or afternoon. A morning and an afternoon request can share a date | Product Owner |
| 2026-12-23 | Q20: What happens when an outdated version of a request is saved? | It is refused, with a message that the request has changed and should be reloaded | Product Owner |
