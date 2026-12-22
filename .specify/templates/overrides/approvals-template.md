# Approval Records: [FEATURE NAME]

**Feature**: `specs/[###-feature-name]/`

**Jira Story**: [JIRA-ID, or "None – reason: ..."]

<!--
  HUMAN-ONLY FILE — Constitution §4.3, §5.6, §6.1.

  - Only the human exercising the named role creates entries. AI agents MUST NOT
    create, edit, or remove entries, and Spec Kit commands do not write this file.
  - This file is kept separate from spec.md, plan.md and tasks.md so that an
    approval refers to an immutable artifact revision. "Artifact revision" is the
    Git commit SHA at which the approved artifact content was committed. Commit
    the artifact first, then record the approval here in a later commit.
  - Entries are append-only. To correct or withdraw a decision, add a new entry
    that names the entry it supersedes. Do not edit earlier entries.
  - One entry per decision. When one person holds several roles, record a
    separate entry for each role (§5.6).
  - An approval is suspended when the approved artifact changes substantively
    after the recorded revision (§4.5). Record a new entry against the new revision.
  - Spec Kit command output, /speckit-analyze findings, and checklist ticks are
    not approvals (§10.3.6).

  Decision types and responsible roles (§4.2):
    Change classification ............ Technical Lead (+ Product Owner confirmation if business behavior may be affected)
    Specification approval ........... Product Owner             (spec.md)
    Constitution Check + plan approval Technical Lead            (plan.md; list gate outcomes G1–G12)
    Technical deviation / dependency . Technical Lead            (plan.md / research.md item)
    Task acceptance .................. Developer                 (tasks.md)
    QA completion .................... QA Engineer               (label self-validation if implementer — §5.2.5)
    Business acceptance .............. Product Owner
    Merge authorization .............. Technical Lead / Release Approver (§12.3)
-->

## Entries

### APR-001 — [Decision type]

| Field | Value |
|---|---|
| Artifact path | `specs/[###-feature-name]/[artifact].md` |
| Artifact revision (Git SHA) | |
| Role exercised | |
| Decision | Approved / Rejected / Conditionally Approved |
| Date (YYYY-MM-DD) | |
| Recorded by | |
| Self-approval | Yes / No |
| Supersedes | [APR-### or "—"] |
| Conditions / comments | |

<!--
  Additional fields for specific decision types (include only where relevant):
  - Specification approval:   Critical user journeys designated: [story IDs]
  - Plan approval:            Constitution Check outcome per gate (G1–G12: Pass / Fail / Deviation approved);
                              accepted research.md assumptions; accepted Complexity Tracking entries
  - Task acceptance:          /speckit-analyze findings reviewed: [summary or link]
  - QA completion:            Independent / Self-validation; evidence link
  - Merge authorization:      Pull request link; required checks status
-->

---

[Add further entries as APR-002, APR-003, ...]
