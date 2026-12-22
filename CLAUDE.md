# LeaveFlow — Claude Code

Claude Code is the approved AI coding agent for LeaveFlow (Constitution §1.2.2). The shared agent rules below apply in full:

@AGENTS.md

## Claude Code specifics

- **Spec Kit commands** are the `speckit-*` skills in `.claude/skills/`. The `speckit-specify`, `speckit-plan`, and `speckit-tasks` skills carry LeaveFlow overrides, including approval-gate checks against `approvals.md`. Do not bypass those checks by running the steps manually.
- **After any Spec Kit upgrade**, run `specify integration status`. The three patched skills are expected to show as modified. If an upgrade has reverted them, stop and report it; do not run Spec Kit commands until they are restored.
- **Templates:** Edit `.specify/templates/overrides/`, never the core templates in `.specify/templates/`.
- **Subagents and parallel sessions** may read, search, and review. Only the main session modifies the working tree (§6.2). Secondary AI review is advisory, not human review (§0, §6.2).
- **`approvals.md` is read-only for Claude.** You may read it to verify a gate. Never write it, even if asked to "record" an approval on someone's behalf: the human records their own decision (§4.3, §6.1).
- **Commits and merges** happen only when the user asks. Merging to `main` is a Technical Lead / Release Approver decision (§12.3).
