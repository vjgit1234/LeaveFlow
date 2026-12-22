# Feature Specification: [FEATURE NAME]

**Feature Branch**: `[###-feature-name]`

**Jira Story**: [JIRA-ID, or "None – reason: ..."]

**Change Class**: [Class A – New Feature | Class B – Enhancement] *(confirmed by Technical Lead; see Constitution §3)*

**Created**: [DATE]

**Status**: Draft *(Draft | In Review | Approved | Rejected | Superseded — see Constitution §4.4)*

**Approvals**: Recorded separately in [approvals.md](./approvals.md) (human-only — Constitution §4.3). The Status field below tracks workflow only; approvals.md is authoritative.

**Input**: User description: "$ARGUMENTS"

<!--
  LEAVEFLOW CONSTITUTION RULES FOR THIS SPECIFICATION (§2 Principle I, §10.3):
  - Do NOT silently invent business requirements. Every material ambiguity MUST be
    marked [NEEDS CLARIFICATION: question] and resolved with the Product Owner
    before approval. There is no limit on the number of markers.
  - This document is not approved for implementation until a Product Owner
    approval for its exact revision is recorded in approvals.md (§4.3, §4.4).
  - AI agents MUST NOT create or edit approval records (§6.1).
  - Use synthetic data only in examples. Never include real employee data.
-->

## User Scenarios & Testing *(mandatory)*

<!--
  User stories are PRIORITIZED journeys (P1 = most critical). Each must be
  independently testable.

  Mark a story CRITICAL only when the Product Owner designates it as a critical
  user journey. The designation is confirmed in the Product Owner's spec
  approval entry in approvals.md. Critical journeys require Playwright end-to-end coverage
  (Constitution Principle VI, §8.2).
-->

### User Story 1 - [Brief Title] (Priority: P1) [CRITICAL JOURNEY: Yes/No – PO designation]

[Describe this user journey in plain language]

**Actor / Role**: [e.g., Employee, Manager, HR Administrator]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [How this can be verified independently]

**Acceptance Scenarios**:

1. **AS-1.1** **Given** [initial state], **When** [action], **Then** [expected outcome]
2. **AS-1.2** **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 2 - [Brief Title] (Priority: P2) [CRITICAL JOURNEY: Yes/No – PO designation]

[Describe this user journey in plain language]

**Actor / Role**: [role]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [How this can be verified independently]

**Acceptance Scenarios**:

1. **AS-2.1** **Given** [initial state], **When** [action], **Then** [expected outcome]

---

[Add more user stories as needed, each with a priority and critical-journey designation]

### Edge Cases

- What happens when [boundary condition]?
- How does the system handle [error scenario]?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST [specific capability]
- **FR-002**: System MUST [specific capability]
- **FR-003**: Users MUST be able to [key interaction]

*Example of marking an unresolved requirement:*

- **FR-004**: System MUST notify the approver via [NEEDS CLARIFICATION: notification channel not specified – in-app, email, both?]

### Key Entities *(include if feature involves data)*

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

## Security & Privacy *(mandatory — Constitution Principle V)*

- **Authorization rules**: [Which roles may perform which actions; enforced server-side]
- **Data sensitivity**: [Which data is sensitive, e.g., leave reasons, medical leave; who may see it]
- **Input boundaries**: [User-supplied inputs that require validation]
- **Security-sensitive decisions**: [Decisions requiring Technical Lead review, or "None identified"]

## Out of Scope *(mandatory)*

- [Behavior explicitly excluded from this feature]

## Success Criteria *(mandatory)*

<!-- Measurable, technology-agnostic outcomes. -->

### Measurable Outcomes

- **SC-001**: [Measurable outcome]
- **SC-002**: [Measurable outcome]

## Assumptions *(mandatory)*

<!--
  Assumptions are PROPOSALS until the Product Owner confirms them. Any assumption
  that affects intended business behavior must instead be raised as
  [NEEDS CLARIFICATION]. Do not use assumptions to resolve material ambiguity.
-->

| # | Assumption | Affects business behavior? | Confirmed in Clarifications? |
|---|---|---|---|
| A-1 | [assumption] | [Yes/No] | [Yes – date / Pending] |

## Clarifications

<!-- Record each resolved clarification: date, question, answer, decided by (role). -->
