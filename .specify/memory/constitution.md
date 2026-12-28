# LeaveFlow Engineering Constitution

**Version:** 1.2.0  
**Status:** Ratified  
**Ratification Date:** 2026-12-28  
**Last Amended:** 2026-12-28  
**Ratification Record:** `.specify/memory/constitution-approvals.md` — CON-003 (Technical Lead approval), CON-004 (Product Owner approval), CON-005 (Engineering Manager ratification); ratified revision `208ac6b92b421707bfd8e15afd8c7ecfb991dcbb`  
**Project:** LeaveFlow  
**Repository:** LeaveFlow

---

## 0. Definitions

The following terms have specific meanings throughout this constitution.

- **Approval:** A recorded decision by a human acting in an explicitly identified role, accepting a specified artifact or decision.
- **Acceptance:** Confirmation that a deliverable satisfies its approved business or technical acceptance criteria.
- **Authorization:** Explicit permission from the responsible human role. When the instruction authorizes a change to an approved artifact, it must be recorded in accordance with §4.3. Ordinary instructions to AI agents that do not authorize changes to approved artifacts do not require a §4.3 approval record.
- **Self-review:** Review performed by the person who implemented or prepared the work. It is not independent review.
- **Independent review:** Review performed by a person other than the author or implementer of the change.
- **Secondary AI review:** An additional analysis performed by another AI agent. It is not independent human review or approval.
- **Significant decision:** A decision affecting business behavior, architecture, security, data integrity, dependencies, technical standards, or an approved requirement.
- **Significant dependency:** A new or changed external library, service, platform, or runtime dependency that materially affects the application's operation, security, maintainability, or architecture.
- **Approved specification:** A specification that has received recorded Product Owner approval and is tied to an identifiable artifact version.
- **Approved plan:** A technical plan that has received recorded Technical Lead approval and is tied to an identifiable artifact version.
- **Approved tasks:** An implementation task list accepted by the assigned Developer and, where required, the Technical Lead.
- **Critical user journey:** An acceptance scenario explicitly designated as critical by the Product Owner in the approved specification.
- **Completed feature:** A Class A feature that satisfies its applicable Definition of Done and has been merged into the main branch.
- **Self-approval:** An approval recorded by a person who also prepared the artifact or performed the work being approved. It must be explicitly labelled and must never be represented as independent approval.
- **Technical Owner:** An alias for the Technical Lead.
- **MCP:** The Model Context Protocol, a standard way for AI applications to use the capabilities of another application.
- **MCP server:** The part of LeaveFlow that offers its AI-accessible business capabilities through MCP.
- **Integration channel:** A way into LeaveFlow: the web application, a REST API, or the MCP server.
- **Agentic Harness:** The part of LeaveFlow that would run its internal chatbot: the agent loop, planning, context, memory, skills, and guardrails.
- **External AI assistant:** An AI product outside LeaveFlow, such as Claude or ChatGPT, that a person connects to LeaveFlow.
- **Authorized delivery:** A merge to the main branch for pre-production delivery, authorized by the designated Technical Lead / Release Approver under §12.3.

---

## 1. Purpose and Scope

### 1.1 Purpose

LeaveFlow is the pilot application for establishing and evaluating Spec-Driven Development (SDD) using AI-assisted software engineering.

This constitution defines the engineering principles, governance controls, roles, approval requirements, development lifecycle, AI agent boundaries, quality standards, and delivery rules applicable to LeaveFlow.

The purpose is to ensure that AI-assisted development remains specification-led, controlled, auditable, secure, and accountable to humans.

This constitution governs LeaveFlow only. It does not automatically establish engineering standards for other Driftal products.

### 1.2 Scope and precedence

1. This constitution applies to all human contributors and AI coding agents working on LeaveFlow.
2. Claude Code is the approved AI coding agent for LeaveFlow. Use of any other AI coding agent requires Technical Lead approval and an amendment to §9.1.
3. This constitution takes precedence over generic AI instructions, agent prompts, and repository-specific agent instructions when they conflict with its requirements.
4. Spec Kit is the source of truth for approved specifications, technical plans, and implementation tasks.
5. Jira is used for backlog management, prioritization, ownership, and sprint tracking.
6. Each Spec Kit feature must reference its corresponding Jira story ID when one is available.
7. Approved changes to requirements or technical decisions must be reflected in the relevant Spec Kit artifact and re-approved before implementation continues.
8. LeaveFlow-specific technology choices and implementation rules must not automatically be imposed on other products.

---

## 2. Core Engineering Principles

### Principle I – Specification Before Implementation

Feature implementation must not begin without an approved specification.

The specification must describe the intended behavior, scope, acceptance criteria, relevant assumptions, and expected outcomes.

The Product Owner must approve the specification before technical planning and implementation proceed.

Unresolved requirements or material ambiguities must be surfaced for clarification. AI agents and developers must not silently invent business requirements or make assumptions that affect intended behavior.

**Rationale:** Implementation must be driven by an agreed understanding of what is being built, not by assumptions made during coding.

### Principle II – Human Accountability

AI agents may assist with requirements analysis, technical planning, coding, testing, and debugging.

However, the human Developer remains accountable for all code they accept and deliver.

The Developer must understand the implementation, be able to explain its behavior and design decisions, and provide evidence that the approved acceptance criteria have been verified.

AI-generated code must not be accepted merely because it compiles or passes automated checks.

**Rationale:** AI assistance does not transfer engineering responsibility from the human contributor.

### Principle III – Simplicity and Maintainability

Implement the simplest solution that satisfies the approved requirements.

- Follow YAGNI (You Aren't Gonna Need It).
- Avoid unnecessary abstractions and premature generalization.
- Do not introduce new dependencies without documented justification and Technical Lead approval.
- Prefer existing application patterns and established libraries.
- Record accepted technical debt and its rationale.
- Avoid implementing functionality outside the approved scope.

**Rationale:** The pilot must demonstrate maintainable engineering, not maximize the amount of code generated by AI.

### Principle IV – Architectural Consistency

All implementation must comply with the approved LeaveFlow architecture and technology constraints in §9.

Technical deviations, new architectural patterns, and material changes to the technology stack require Technical Lead approval before implementation.

AI agents must not independently redefine the architecture.

**Rationale:** A consistent architecture makes AI-generated implementation predictable, reviewable, and maintainable.

### Principle V – Security and Privacy by Design

Security and privacy must be considered throughout specification, design, implementation, and testing.

- Enforce authentication and authorization on the server side.
- Validate user input at appropriate application boundaries.
- Do not expose secrets, credentials, or sensitive configuration in source code, prompts, logs, commits, or test fixtures.
- Do not use real employee data in AI prompts, test fixtures, or development environments.
- Use synthetic data for development and testing.
- Protect sensitive operations and data against unauthorized access.
- Security-sensitive decisions must be documented and reviewed by the Technical Lead before implementation.

**Rationale:** Security controls must be designed into the application rather than added after implementation.

### Principle VI – Testing and Quality Assurance

Testing must be derived from the approved specification and technical plan.

- Every acceptance scenario must have an appropriate verification method.
- Domain rules and business logic must have unit tests.
- Interactions between application layers must have integration tests where required by the plan.
- Critical user journeys must have Playwright end-to-end coverage.
- Existing tests affected by a change must continue to pass.
- Tests must not be removed, weakened, or skipped merely to make an implementation pass.
- Any justified test limitation must be documented and accepted through the appropriate human review.

Testing is mandatory. The absence of an explicit test task in an upstream template does not make testing optional.

**Rationale:** Quality must be demonstrated against agreed behavior, not inferred from successful code generation.

### Principle VII – Traceability and Documentation

Every change must be traceable to an approved requirement, defect, or engineering task.

- Maintain the relationship between Jira stories and Spec Kit features.
- Keep specifications, plans, and tasks aligned with the implemented behavior.
- Record approvals against identifiable artifact versions.
- Record technical deviations and accepted limitations.
- Keep implementation evidence in the relevant pull request.
- Update the artifact that owns the changed information rather than creating duplicate documentation.

**Rationale:** Traceability enables review, accountability, and future maintenance.

### Principle VIII – Review and Controlled Delivery

All changes must be reviewed and delivered through the repository's version-control process.

- Use feature branches for implementation.
- Use pull requests for changes to the main branch.
- Record Developer self-review.
- Run required automated quality checks.
- Obtain the required human approvals or explicitly labelled self-review records under the single-person pilot rules.
- Do not merge work that fails the applicable Definition of Done.

**Rationale:** Reviewable changes and recorded decisions reduce the risk of unverified AI-generated code entering the main branch.

### Principle IX – Continuous Improvement

The pilot must be evaluated based on actual engineering outcomes.

The Engineering Manager and Technical Lead must evaluate the process after three completed Class A features.

The evaluation must consider specification quality, adherence to approval gates, implementation quality, test coverage, developer understanding, productivity, rework, and defects.

The evaluation must produce a documented decision to Adopt, Amend, or Extend the Pilot.

**Rationale:** The purpose of the pilot is to establish evidence before proposing reusable engineering principles for other products.

---

## 3. Change Classification

Every change must be classified before work begins.

The Technical Lead is responsible for classification. The Product Owner must confirm the classification when business behavior may be affected.

### 3.1 Change classes

| Class | Description | Examples | Specification requirement |
|---|---|---|---|
| Class A – New Feature | Introduces new user-visible functionality or business capability. | New leave request workflow, new approval capability. | Full specification and Product Owner approval required. |
| Class B – Enhancement | Changes or extends existing intended behavior. | Changes to approval rules, additional fields, workflow changes. | Updated specification and Product Owner approval required. |
| Class C – Defect Fix | Corrects behavior that does not conform to the existing approved specification. | Incorrect balance calculation, broken validation. | Defect record and relevant existing acceptance criteria. |
| Class D – Engineering Chore | Engineering work that does not change intended business behavior. | Formatting, dependency maintenance, internal refactoring, comments. | Task description and technical justification. |

A defect fix that changes intended business behavior must be reclassified as Class A or Class B.

### Class A – New Feature workflow

1. Create or identify the Jira story.
2. Create the Spec Kit feature.
3. Prepare the specification.
4. Clarify unresolved requirements.
5. Obtain Product Owner approval.
6. Prepare the technical plan.
7. Obtain Technical Lead approval.
8. Generate implementation tasks.
9. Run `/speckit-analyze`.
10. Obtain Developer acceptance of the tasks.
11. Implement the feature.
12. Execute developer validation and self-review.
13. Complete code review and QA.
14. Obtain Product Owner business acceptance.
15. Authorize and merge the pull request.

### Class B – Enhancement workflow

1. Identify the Jira story and affected feature.
2. Update the existing specification or create a new specification where appropriate.
3. Obtain Product Owner approval.
4. Update the technical plan where the technical approach changes.
5. Obtain Technical Lead approval for the updated plan.
6. Update implementation tasks.
7. Run `/speckit-analyze`.
8. Obtain Developer acceptance of the tasks.
9. Implement the enhancement.
10. Complete developer validation and self-review.
11. Complete code review and QA.
12. Obtain Product Owner business acceptance.
13. Authorize and merge the pull request.

### Class C – Defect Fix workflow

1. Record the defect, expected behavior, actual behavior, and reproduction evidence.
2. Confirm that the defect is inconsistent with the existing approved specification.
3. Identify the affected code and acceptance criteria.
4. Obtain Technical Lead confirmation of the defect classification.
5. Prepare a fix plan proportionate to the defect.
6. Create implementation tasks where required.
7. Obtain Developer acceptance of the tasks.
8. If visible business behavior or acceptance criteria are affected, obtain Product Owner confirmation and reclassify the change as Class A or Class B in accordance with §3.2.
9. Implement the correction.
10. Execute relevant regression and defect verification tests.
11. Complete self-review and code review.
12. Complete QA proportionate to impact.
13. Authorize and merge the pull request.

### Class D – Engineering Chore workflow

1. Record the engineering task and its rationale.
2. Obtain Technical Lead approval where the task changes technical standards, dependencies, or architecture.
3. Create implementation tasks where appropriate.
4. Obtain Developer acceptance of the tasks.
5. Implement the change.
6. Execute relevant automated checks.
7. Complete self-review and code review.
8. Complete QA proportionate to impact.
9. Authorize and merge the pull request.

### 3.2 Change classification rules

- Classification must not be used to bypass specification or approval requirements.
- When a change affects intended business behavior, it cannot remain Class C or Class D.
- When classification is uncertain, the Developer must stop and seek Technical Lead clarification.
- When business behavior may be affected, the Product Owner must confirm the classification.
- A change that expands approved scope must return to the relevant approval gate.

---

## 4. Development Lifecycle and Approval Gates

### 4.1 Standard lifecycle

The following lifecycle governs Class A and Class B changes. Other classes follow their applicable workflows in §3.

| Step | Activity | Artifact / Evidence | Responsible role | Required decision |
|---|---|---|---|---|
| 1 | Requirement definition | Jira story / requirement | Product Owner | Business requirement confirmed |
| 2 | Change classification | Classification record | Technical Lead | Classification confirmed |
| 3 | Specification | `spec.md` | Product Owner / Developer may draft | Product Owner approval |
| 4 | Technical planning | `plan.md` | Developer / AI may draft | Technical Lead approval |
| 5 | Constitution Check | Plan checklist | Technical Lead | Technical compliance confirmed |
| 6 | Task generation | `tasks.md` | Developer / AI may draft | Tasks generated |
| 7 | Cross-artifact analysis | `/speckit-analyze` findings | Developer / AI | Findings reviewed; not an approval |
| 8 | Task acceptance | Recorded task acceptance | Developer | Developer acceptance |
| 9 | Implementation | Source code and tests | Developer | Developer accountability |
| 10 | Validation | Test results and evidence | Developer / QA | Validation completed |
| 11 | Code review | Pull request and review record | Reviewer | Review completed |
| 12 | QA | Test evidence and defect record | QA Engineer | QA completed |
| 13 | Business acceptance | Acceptance record | Product Owner | Business acceptance |
| 14 | Merge and delivery | Pull request and merge record | Technical Lead / Release Approver | Merge authorization |

The lifecycle does not permit an AI agent or a Spec Kit workflow verdict to substitute for a human approval.

### 4.2 Approval matrix

| Decision / Gate | Responsible role | Required evidence |
|---|---|---|
| Business requirement approval | Product Owner | Approval record against `spec.md` |
| Technical design approval | Technical Lead | Approval record against `plan.md` |
| Constitution Check | Technical Lead | Recorded technical compliance decision |
| Task acceptance | Developer | Recorded acceptance against `tasks.md` |
| Technical deviation approval | Technical Lead | Recorded authorization |
| Business behavior change approval | Product Owner | Updated specification and approval |
| QA completion | QA Engineer | Test evidence and QA record |
| Business acceptance | Product Owner | Acceptance record |
| Independent Code Reviewer review | Independent Code Reviewer | Review record |
| Merge to main | Technical Lead / Release Approver | Merge authorization and required checks |

Role combinations and self-approval safeguards are governed by §5.

### 4.3 Approval records

Every formal approval, acceptance, or authorization relating to an approved artifact must be recorded.

The record must include:

1. Artifact path.
2. Artifact version, Git commit SHA, or other uniquely identifiable revision.
3. Role exercised by the decision-maker.
4. Decision: Approved, Rejected, or Conditionally Approved.
5. Date in ISO format (`YYYY-MM-DD`).
6. Identity of the person recording the decision.
7. Explicit `Self-approval` label when the person prepared the artifact or performed the work being approved.
8. Comments, conditions, or limitations where applicable.

An approval must refer to the exact artifact version being approved.

A Git commit SHA is preferred because it provides an immutable reference to the approved content.

In single-person mode, a self-approval record is permitted where role consolidation requires it. It must not be represented as independent review or approval.

GitHub does not permit a pull-request author to approve their own pull request. Therefore, single-person mode must use an explicitly labelled PR comment or review record such as:

`Self-review – Developer`

No separate GitHub approval requirement may be configured where it cannot be satisfied by the pilot team.

### 4.4 Approval status

Artifacts must have an identifiable status.

Suggested statuses:

- Draft
- In Review
- Approved
- Rejected
- Superseded

An artifact in Draft or In Review status is not approved for implementation.

A workflow transition or command output does not constitute human approval unless the required decision is separately recorded in accordance with §4.3.

### 4.5 Changes to approved artifacts

Any substantive change to an approved specification, plan, or task list suspends the relevant approval until the changed artifact is reviewed and re-approved.

- Business behavior or acceptance-criteria changes require Product Owner re-approval.
- Technical approach, architecture, dependency, or data-model changes require Technical Lead re-approval.
- Changes affecting both business behavior and technical design require both approvals.
- Updating task completion checkboxes is progress tracking and does not invalidate task acceptance.
- Appending tasks without changing approved scope requires Developer acceptance.
- If a change introduces new scope, the relevant approval gates must be repeated.

AI agents and Developers must stop implementation when an approved artifact no longer supports the intended implementation.

### 4.6 Rejection and conditional approval

A rejected artifact must be revised and resubmitted for approval.

A conditionally approved artifact may proceed only when the recorded conditions permit it. Conditions must be resolved and documented before the affected implementation or delivery proceeds.

---

## 5. Single-Person Pilot Governance and Role Consolidation

### 5.1 Role consolidation

The LeaveFlow pilot may operate with a small team, including a single person performing multiple roles.

Role consolidation applies to all roles defined in this constitution, including:

- Product Owner
- Engineering Manager
- Technical Lead
- AI Engineer
- Backend Developer
- Frontend Developer
- Integration Developer
- Developer
- QA Engineer
- Independent Code Reviewer
- Release Approver

One person may perform multiple roles, but must explicitly identify the role exercised for each decision.

Technical Owner is an alias for Technical Lead.

Backend, Frontend, and Integration Developer are specialization roles under Developer.

### 5.2 Accountability safeguards

Role consolidation does not remove the following safeguards:

1. A Developer cannot represent their own review as independent review.
2. An AI agent cannot approve its own work.
3. An AI agent cannot ratify the constitution.
4. A person performing multiple roles must record the role exercised for each approval.
5. A person who performs QA on their own implementation must label it as self-validation, not independent QA.
6. Product Owner business acceptance remains a distinct decision, even when the same person performs other roles.
7. Technical Lead approval remains a distinct technical decision, even when the same person performs other roles.
8. Where no Independent Code Reviewer is available, the code review requirement is satisfied only by an explicitly labelled self-review record under §5.4, and the pull request must state that no independent review occurred.
9. If a separate QA Engineer is unavailable, QA responsibility must be assigned to someone other than the implementing Developer. If the pilot cannot provide that separation, the limitation must be explicitly recorded and accepted by the Engineering Manager.

### 5.3 Self-review

Self-review is mandatory.

The Developer must record self-review evidence covering:

1. Conformance to the approved specification.
2. Conformance to the approved technical plan.
3. Compliance with the security requirements in Principle V.
4. Compliance with the architecture constraints in §9.2.
5. Relevant unit, integration, and end-to-end test results.
6. Known limitations, deviations, and unresolved issues.

Self-review must not be described as independent review.

### 5.4 Independent review

Where a separate reviewer is available, the reviewer must not be the author or implementer of the change.

The reviewer must examine the change for correctness, maintainability, security, scope conformance, and test adequacy.

If no independent reviewer is available, the PR must contain an explicitly labelled self-review record and the single-person limitation must be visible.

### 5.5 QA responsibility

QA validates implementation against approved acceptance criteria.

QA must report defects and provide test evidence.

The Developer remains responsible for correcting defects and providing verification evidence.

Role consolidation does not permit a Developer to claim independent QA of their own implementation.

### 5.6 Decision records

All decisions must identify the role being exercised.

When one person performs multiple roles, separate records must be created for decisions that require separate role authority.

### 5.7 Future adoption

The Engineering Manager and Technical Lead may recommend reusable principles from the LeaveFlow pilot for consideration by other Driftal products.

Any adoption decision for Argus or another product remains with that product's governing authority.

This constitution does not impose LeaveFlow-specific rules on other products.

---

## 6. AI Agent Governance

### 6.1 General rules

Claude Code may assist with specification, planning, implementation, testing, debugging, and review.

Claude Code must follow this constitution and the approved Spec Kit artifacts.

AI agents may draft constitution amendments only when explicitly instructed by a human. The `/speckit-constitution` command may be used as a drafting tool.

AI agents must not:

- Ratify the constitution.
- Create, alter, or remove human approval records.
- Represent an AI verdict as human approval.
- Modify an approved artifact to make an implementation appear compliant without explicit human instruction.
- Implement behavior that is absent from the approved specification.
- Bypass approval gates.
- Conceal unresolved assumptions or deviations.

### 6.2 Multiple AI agent sessions

Claude Code is permitted to implement features under human supervision.

The same constitution, approved specification, and technical plan apply to every Claude Code session and subagent.

Only one AI agent session may actively modify a given working tree at a time.

Another session or subagent may perform secondary AI review without modifying the working tree.

Secondary AI review is advisory evidence. It does not replace human review or approval.

### 6.3 AI agent operating boundaries

AI agents must:

1. Work only from approved specifications and plans.
2. Stay within the approved feature scope.
3. Stop and ask for clarification when requirements are ambiguous.
4. Stop when implementation requires a change to an approved artifact.
5. Avoid introducing unapproved dependencies or architecture.
6. Never place secrets, credentials, or real employee data in prompts, logs, commits, or fixtures.
7. Never modify human approval records.
8. Report tests actually executed and their actual outcomes.
9. Identify assumptions, limitations, and unresolved issues.
10. Avoid concurrent implementation by multiple agents on the same working tree.
11. Preserve existing behavior unless the approved specification explicitly changes it.
12. Provide evidence for any claims of compliance.

### 6.4 AI-generated code accountability

The Developer must inspect and understand AI-generated code before accepting it.

The Developer must be able to explain:

- What the code does.
- Why the implementation approach was selected.
- How it satisfies the approved acceptance criteria.
- What tests were executed.
- What limitations remain.
- Which AI-proposed decisions were rejected or modified.

The Developer's inability to explain a material part of the implementation is a review failure.

### 6.5 AI-generated tests

AI agents may generate tests, but generated tests must be reviewed for meaningful coverage.

Tests must verify approved behavior rather than merely reproduce implementation details.

AI agents must not weaken or remove tests to make an implementation pass.

### 6.6 AI conflicts

When AI-generated recommendations conflict with the approved specification, plan, or constitution, the approved human-governed artifacts take precedence.

The Developer must escalate unresolved conflicts to the responsible human role.

---

## 7. Roles and Responsibilities

| Role | Responsibilities |
|---|---|
| Product Owner | Defines business requirements, approves specifications, confirms business behavior, and provides final business acceptance. |
| Engineering Manager | Owns project governance, ratifies the constitution, and leads pilot evaluation. |
| Technical Lead | Owns technical design approval, architecture compliance, change classification, technical deviations, and technical governance. |
| AI Engineer | Supports AI agent configuration, prompts, tools, workflows, and AI-specific engineering practices. |
| Developer | Implements features, supervises AI-generated code, writes or reviews tests, validates behavior, and provides implementation evidence. |
| Backend Developer | Implements backend services, business logic, data access, and APIs within the Developer role. |
| Frontend Developer | Implements UI components, user interactions, and frontend behavior within the Developer role. |
| Integration Developer | Implements and validates system integrations within the Developer role. |
| QA Engineer | Validates functionality against approved acceptance criteria, executes tests, and reports defects. |
| Independent Code Reviewer | Reviews changes independently of the author or implementer. |
| Release Approver | Authorizes delivery and merge in accordance with §12.3. |

In the single-person pilot, one individual may perform multiple roles subject to §5.

---

## 8. Definition of Done

A change is complete only when the applicable requirements below are satisfied.

The final requirement of each class — merge authorization and merge into main — is performed last. Merge authorization under §12.3 confirms that every other applicable requirement is satisfied; it does not require the merge itself to have already occurred.

### 8.1 Common requirements

Where applicable to the change class:

- The implementation conforms to the approved specification and plan.
- The Developer has reviewed and understands the implementation.
- Relevant automated tests have been executed.
- Required quality checks have passed.
- Known limitations and deviations are documented.
- Required review and approval records exist.
- The pull request contains verification evidence.
- The change has been authorized and merged into main.

### 8.2 Class A – New Feature

A Class A feature is complete when:

1. The specification has Product Owner approval.
2. The technical plan has Technical Lead approval.
3. Implementation tasks have been accepted.
4. The implementation meets approved acceptance criteria.
5. Required unit, integration, and end-to-end tests pass.
6. Critical user journeys have Playwright coverage.
7. Developer self-review is recorded.
8. Code review and QA are completed.
9. Product Owner business acceptance is recorded.
10. The pull request is authorized and merged into main.

### 8.3 Class B – Enhancement

A Class B enhancement is complete when:

1. The updated specification has Product Owner approval.
2. Required technical plan changes have Technical Lead approval.
3. Implementation tasks have been accepted.
4. The enhancement meets approved acceptance criteria.
5. Relevant regression and new behavior tests pass.
6. Developer self-review is recorded.
7. Code review and QA are completed.
8. Product Owner business acceptance is recorded.
9. The pull request is authorized and merged into main.

### 8.4 Class C – Defect Fix

A Class C defect fix is complete when:

1. The defect and expected behavior are documented.
2. The correction addresses the identified defect.
3. Relevant defect verification and regression tests pass.
4. Developer self-review is recorded.
5. Code review is completed.
6. QA proportionate to impact is completed.
7. If visible business behavior or acceptance criteria are affected, the change is reclassified as Class A or Class B and must satisfy that class's Definition of Done instead.
8. The pull request is authorized and merged into main.

### 8.5 Class D – Engineering Chore

A Class D chore is complete when:

1. The engineering task and rationale are documented.
2. Required technical approvals are recorded.
3. Relevant automated checks pass.
4. Developer self-review is recorded.
5. Code review and QA proportionate to impact are completed.
6. The pull request is authorized and merged into main.

### 8.6 Definition of Done applicability matrix

| Requirement | Class A | Class B | Class C | Class D |
|---|---|---|---|---|
| Full specification | Required | Required for behavior changes | Existing specification / defect record | Not required |
| Product Owner approval | Required | Required | Not required; classification confirmation only when business behavior may be affected (§3.2) | Not required; classification confirmation only when business behavior may be affected (§3.2) |
| Technical Lead approval | Required | Required for technical changes | Required for classification and technical approach | Required for technical deviations or standards changes |
| Developer task acceptance | Required | Required | Required where tasks are created | Required where tasks are created |
| Unit tests | Required | Relevant | Relevant | Relevant |
| Integration tests | Required where layers interact | Relevant | Relevant | Relevant |
| Playwright tests | Required for critical user journeys | Required for affected critical journeys | Where affected critical journeys require it | Where applicable |
| Developer self-review | Required | Required | Required | Required |
| Code review | Required | Required | Required | Required |
| QA | Required | Required | Proportionate to impact | Proportionate to impact |
| Business acceptance | Required | Required | Not required | Not required |
| Merge authorization | Required | Required | Required | Required |

### 8.7 Pilot completion milestone

The pilot evaluation is triggered after three completed Class A features.

A feature counts toward this milestone only when it satisfies the Class A Definition of Done and has been merged into main.

Class B, C, and D changes do not count toward the three-feature milestone.

---

## 9. Engineering Standards and Technical Constraints

### 9.1 Technology stack

The following is the approved initial LeaveFlow technology profile.

| Layer | Technology |
|---|---|
| Application | Next.js |
| Language | TypeScript |
| UI styling | Tailwind CSS |
| Database | SQLite |
| ORM | Prisma |
| Unit testing | Vitest |
| End-to-end testing | Playwright |
| Version control | Git and GitHub |
| SDD framework | GitHub Spec Kit |
| AI development tool | Claude Code |

Integration testing is initially expected to use Vitest against an isolated SQLite test database.

This integration-testing approach must be validated against the actual application architecture by the Technical Lead. The validation outcome must be recorded in the relevant technical plan or architecture decision record before it becomes an established project standard.

Changes to this technology profile require Technical Lead approval.

### 9.2 Architecture constraints

1. LeaveFlow must remain a single Next.js application unless a documented and approved architectural decision changes this constraint.
2. Application responsibilities must be separated into appropriate presentation, application, domain, and data-access layers.
3. Business rules must not be embedded directly in UI components.
4. Database access must use the approved Prisma data-access approach.
5. Data-model changes must be managed through Prisma migrations.
6. TypeScript strict mode must be maintained.
7. Server-side operations must enforce authorization.
8. API and application boundaries must validate inputs.
9. New dependencies and architectural patterns require documented justification and Technical Lead approval.
10. Avoid premature microservices, unnecessary infrastructure, and abstractions that do not address an approved requirement.

### 9.3 Technical assumptions and complexity tracking

Technical assumptions recorded in `research.md` are proposals until accepted by the Technical Lead.

Entries in the plan's Complexity Tracking table are also proposals until accepted by the Technical Lead.

A Spec Kit workflow verdict is a workflow control, not a human approval record.

Any significant dependency, new architectural pattern, or material data-model decision must be explicitly reviewed and accepted by the Technical Lead.

### 9.4 Documentation

Documentation must be maintained in the artifact that owns the relevant information.

- Business behavior and acceptance criteria belong in `spec.md`.
- Technical approach belongs in `plan.md`.
- Data schema belongs in Prisma migrations and relevant data-model documentation.
- API shape belongs in the relevant contracts.
- Verification evidence belongs in the pull request.
- Approval, acceptance, and authorization records for a feature (§4.3) belong in `specs/[feature]/approvals.md`, kept separate from the artifacts they refer to so that each record cites an immutable revision. Pull-request records such as `Self-review – Developer` (§4.3, §12.2) remain in the pull request.
- Pilot observations belong in the per-feature pilot log.

Avoid creating duplicate documentation that can diverge from the implementation.

### 9.5 Integration architecture

This section defines how the web application, AI, and other clients use LeaveFlow. It does not authorize any implementation: each part requires an approved specification and plan, and must not be built before an approved requirement needs it (Principle III, §9.2.10).

#### 9.5.1 Shared business logic

1. All integration channels must use the same application layer.
2. Business rules, validation, authorization, and data access must not be duplicated in, or bypassed by, an integration channel.

#### 9.5.2 Web and other user interfaces

1. The web application must use the application layer through direct server-side calls or a REST API. Moving existing direct calls to REST is not required.
2. A client that cannot make direct server-side calls, such as a mobile application, must use a REST API.
3. User interface interactions must not depend on MCP or the Agentic Harness. The internal chatbot is the only exception.

#### 9.5.3 MCP server

1. AI-accessible business capabilities must be offered through the LeaveFlow MCP server, using the MCP tools, resources, and prompts that suit each capability.
2. The MCP server must be part of the single LeaveFlow application (§9.2.1).

#### 9.5.4 Internal AI

1. An internal chatbot must use the Agentic Harness for orchestration.
2. The Agentic Harness must use LeaveFlow's business capabilities only through an MCP client connected to the LeaveFlow MCP server.

#### 9.5.5 External AI assistants

1. External AI assistants must connect directly to the LeaveFlow MCP server.
2. They must not route through or depend on the Agentic Harness. The external AI platform owns its own agent runtime and orchestration.

#### 9.5.6 Security and governance of integration channels

1. Every integration channel must enforce authentication, authorization, business validation, and audit requirements on the server side.
2. The MCP server and the Agentic Harness must not be delivered before real sign-in is in place. Stand-in users are not authentication.
3. AI must act for one signed-in person and must never have more access than that person.
4. An operation through MCP that submits, changes, or withdraws anything must require explicit confirmation by that person. The approved specification must define how confirmation works and which operations need further approval.
5. The approved specification must define which actions are audited and what an audit record contains.

#### 9.5.7 Leave data and AI providers

1. LeaveFlow may make a person's own leave balances and leave requests available to an outside AI provider only after that person has given consent. The person must be able to withdraw consent.
2. LeaveFlow must never send the reason for a leave request to an AI provider.
3. LeaveFlow must not make another person's leave data available to an AI provider, including when a manager asks.
4. Only fictional data may be used until use with real data has been separately approved.
5. An approved specification may set stricter rules.

#### 9.5.8 Transition

1. The web application may continue to use stand-in users, without authentication or an audit trail, until the approved features that introduce them are delivered. It must not be used with real employees or real leave data during that time.
2. The question box delivered in `specs/004-leave-balance-questions/` may continue to call its AI service directly, under its approved specification, until an approved feature replaces it. New AI features must follow this section.

---

## 10. Spec Kit Governance

### 10.1 Source of truth

Spec Kit is the source of truth for approved specifications, plans, and implementation tasks.

The following artifacts must be maintained for applicable features:

- `spec.md`
- `plan.md`
- `tasks.md`
- `research.md`, where technical research is required
- `data-model.md` and contracts, where applicable

Jira remains the backlog and sprint-management system.

### 10.2 Required Spec Kit lifecycle

The following workflow must be followed for Class A and Class B changes:

1. Create the feature specification using `/speckit-specify`.
2. Resolve ambiguities using `/speckit-clarify`.
3. Obtain Product Owner approval.
4. Generate the technical plan using `/speckit-plan`.
5. Complete the Constitution Check.
6. Obtain Technical Lead approval.
7. Generate implementation tasks using `/speckit-tasks`.
8. Run `/speckit-analyze` to identify cross-artifact inconsistencies.
9. Obtain Developer acceptance of the task list.
10. Implement using `/speckit-implement`.
11. Execute validation, review, and QA.
12. Obtain required acceptance and merge authorization.

`/speckit-analyze` findings are advisory evidence. They do not replace human approval.

Clarification after approval that changes approved content triggers the re-approval requirements in §4.5.

### 10.3 Spec Kit limitations and mandatory overrides

The installed Spec Kit templates and agent skills may contain default behavior that conflicts with this constitution.

The following rules take precedence:

1. Test tasks are mandatory where required by the approved specification and plan. The upstream "tests are optional" default must not be followed.
2. Agents must not make silent guesses to resolve material ambiguity.
3. Unresolved business requirements must be clarified with the Product Owner before specification approval.
4. Technical assumptions must be surfaced for Technical Lead review.
5. The Constitution Check is a human Technical Lead decision, not an AI self-approval.
6. Spec Kit workflow transitions and verdicts do not constitute approval records.
7. Task generation does not authorize implementation. Developer acceptance is required before implementation begins.
8. Changes to approved artifacts must follow §4.5.

All repository templates and agent skills used by the pilot must be aligned with these requirements before the first feature begins.

### 10.4 Repository instructions

Before the first feature begins, the repository must contain:

- `CLAUDE.md`
- `AGENTS.md`

These files must require agents to treat this constitution and approved Spec Kit artifacts as authoritative.

They must instruct agents not to:

- Bypass approval gates.
- Modify human approval records.
- Implement unapproved behavior.
- Guess unresolved business requirements.
- Claim tests were executed when they were not.
- Introduce unapproved dependencies or architecture.
- Modify approved artifacts without explicit human instruction and the required re-approval.

Repository instruction files guide agent behavior. They do not technically enforce every governance requirement; human review and repository controls remain necessary.

---

## 11. Governance, Ratification and Amendments

### 11.1 Ratification authority

The Engineering Manager is the authority responsible for ratifying this constitution.

The Technical Lead must approve the technical standards and architecture provisions before ratification.

The Engineering Manager's ratification and Technical Lead's technical approval must be recorded separately when required, even if one person performs both roles.

### 11.2 Ratification requirements

This constitution remains Proposed until:

1. The Engineering Manager records the ratification decision.
2. The Technical Lead records approval of the technical provisions.
3. The decisions are recorded in accordance with §4.3.
4. The ratified artifact is tied to an identifiable Git commit SHA or equivalent immutable revision.
5. The ratification date is recorded in ISO format (`YYYY-MM-DD`).

The `/speckit-constitution` command may be used to draft amendments. It does not ratify the constitution.

### 11.3 Amendments

Amendments must include:

- Reason for the change.
- Sections or principles affected.
- Impact on existing workflows and artifacts.
- Required approvals.
- Updated version number.
- Updated amendment date.

The Engineering Manager ratifies amendments.

The Technical Lead approves amendments affecting technical standards, architecture, or engineering controls.

The Product Owner approves amendments that change business requirements or business acceptance responsibilities.

AI agents may prepare amendment drafts only on explicit human instruction. They cannot approve or ratify amendments or modify human approval records.

### 11.4 Versioning and pilot evaluation

The constitution follows semantic versioning:

- **MAJOR:** Backward-incompatible governance changes or removal/redefinition of mandatory principles.
- **MINOR:** Addition of a new principle, section, or materially expanded governance requirement.
- **PATCH:** Clarifications, wording corrections, and non-semantic refinements.

The LeaveFlow pilot must be evaluated after three completed Class A features.

The Engineering Manager and Technical Lead must review:

- Specification completeness and quality.
- Compliance with approval gates.
- Technical design quality.
- AI-generated implementation quality.
- Test coverage and reliability.
- Developer understanding and accountability.
- Development effort and productivity.
- Rework and defect trends.
- Whether AI-generated code introduced defects.
- Whether the process is practical for the team.

Pilot observations, rework, effort, and defects must be recorded per feature in:

`specs/[feature]/pilot-log.md`

The evaluation must produce one of the following outcomes:

- **Adopt:** Retain the process and recommend suitable reusable principles for consideration by other products.
- **Amend:** Modify the process based on observed gaps.
- **Extend:** Continue the pilot when evidence is insufficient.

Any adoption by Argus or another product remains subject to that product's governing authority.

### 11.5 Compliance review

Compliance with this constitution must be checked during specification, technical planning, implementation, code review, and delivery.

A violation must be documented and resolved before the affected work proceeds.

A Technical Lead-approved deviation must include its rationale, impact, scope, and any required corrective action.

---

## 12. GitHub, Version Control and Delivery Governance

### 12.1 Branching strategy

Feature and change work must use separate branches.

The main branch must contain only changes that have passed the applicable review and delivery requirements.

Direct implementation commits to main are not permitted.

### 12.2 Pull requests

All changes must be submitted through pull requests.

Each pull request must include:

1. Jira story or defect reference, where available.
2. Spec Kit feature reference, where applicable.
3. Summary of the behavior or engineering change.
4. Design and implementation decisions.
5. Evidence of verification against acceptance criteria.
6. Tests executed and their results.
7. Known limitations and deviations.
8. Developer self-review checklist.
9. Required approval or self-review records.

The pull request explanation must be written or explicitly reviewed and owned by the accountable Developer.

The Developer must be able to explain the implementation.

In single-person mode, a PR author cannot approve their own PR through GitHub's approval mechanism. A labelled self-review record must be used instead.

### 12.3 Merge authorization

The Technical Lead / Release Approver authorizes merges to main for pre-production delivery.

In single-person mode, one person may exercise both roles, but the role and decision must be explicitly recorded.

The merge must not proceed until:

- All applicable Definition of Done requirements, other than the merge itself, are satisfied.
- Required automated checks pass.
- Required business and technical decisions are recorded.
- The pull request contains verification evidence.
- Any limitations or approved deviations are documented.

### 12.4 CI and automated quality checks

The repository must have automated CI checks before the first feature is delivered.

The required checks are:

- TypeScript type checking (`tsc --noEmit`).
- Linting.
- Vitest unit tests.
- Integration tests.
- Playwright end-to-end tests for required critical user journeys.
- Next.js production build.
- Prisma migration validation where applicable.

The main branch must be protected by required CI status checks.

In single-person mode, required independent PR approvals must not be configured where the repository author cannot satisfy them.

### 12.5 Production readiness

The initial LeaveFlow pilot does not assume an existing production environment.

Production-specific emergency procedures, release controls, monitoring, and incident response requirements must be defined before the application is deployed to production.

Until a production environment exists, development and test defects follow the normal change-classification and approval workflow.

---

## 13. Constitution Status

**Version:** 1.2.0  
**Status:** Ratified  
**Ratification Authority:** Engineering Manager  
**Technical Approval Authority:** Technical Lead  
**Ratification Date:** 2026-12-28  
**Last Amended:** 2026-12-28  
**Ratification Record:** `.specify/memory/constitution-approvals.md` — CON-003 (Technical Lead approval), CON-004 (Product Owner approval), CON-005 (Engineering Manager ratification); ratified revision `208ac6b92b421707bfd8e15afd8c7ecfb991dcbb`

Version 1.2.0 is effective from 2026-12-28, the ratification requirements in §11.2 having been satisfied. Version 1.1.1 was effective from 2026-12-22 until then.

The ratification applies to the text at the ratified revision above. Subsequent edits limited to these status lines do not change the ratified text; any other change is an amendment under §11.3 and requires its own approval and ratification.
