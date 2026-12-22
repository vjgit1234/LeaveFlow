---
name: "speckit-plan"
description: "Execute the implementation planning workflow using the plan template to generate design artifacts."
argument-hint: "Optional guidance for the planning phase"
compatibility: "Requires spec-kit project structure with .specify/ directory"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/plan.md"
  version: "1.5.1"
user-invocable: true
disable-model-invocation: false
---


## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## LeaveFlow Constitution Overrides (take precedence over the rest of this file)

This project is governed by `.specify/memory/constitution.md`. Where this file conflicts with it, the constitution wins (§1.2.3, §10.3).

- Do not plan without a recorded Product Owner approval of the current spec revision (Principle I).
- The Constitution Check is a human Technical Lead decision. This command only pre-assesses gates as advisory evidence (§10.3.5).
- research.md decisions and Complexity Tracking entries are proposals until the Technical Lead accepts them (§9.3).
- Do not introduce dependencies or architecture outside §9 without listing them for Technical Lead approval.
- Never create or edit approval records (§6.1).


## Pre-Execution Checks

**Check for extension hooks (before planning)**:
- Check if `.specify/extensions.yml` exists in the project root.
- If it exists, read it and look for entries under the `hooks.before_plan` key
- If the YAML cannot be parsed or is invalid, do not skip silently: tell the user that `.specify/extensions.yml` could not be read (include the parser error) and that no hooks were checked, including any mandatory (`optional: false`) hooks registered there, then continue normally
- Filter out hooks where `enabled` is explicitly `false`. Treat hooks without an `enabled` field as enabled by default.
- For each remaining hook, do **not** attempt to interpret or evaluate hook `condition` expressions:
  - If the hook has no `condition` field, or it is null/empty, treat the hook as executable
  - If the hook defines a non-empty `condition`, skip the hook and leave condition evaluation to the HookExecutor implementation
- When constructing command invocations from hook command names, replace dots (`.`) with hyphens (`-`). For example, `speckit.git.commit` → `/speckit-git-commit`.
- For each executable hook, output the following based on its `optional` flag:
  - **Optional hook** (`optional: true`):
    ```
    ## Extension Hooks

    **Optional Pre-Hook**: {extension}
    Command: `/{command}`
    Description: {description}

    Prompt: {prompt}
    To execute: `/{command}`
    ```
  - **Mandatory hook** (`optional: false`):
    ```
    ## Extension Hooks

    **Automatic Pre-Hook**: {extension}
    Executing: `/{command}`
    EXECUTE_COMMAND: {command}

    Wait for the result of the hook command before proceeding to the Outline.
    ```
    After emitting the block above you MUST actually invoke the hook and wait for it to finish before continuing. Run it the same way you would run the command yourself in this agent/session (the invocation may differ from the literal `{command}` id shown above, e.g. a skills-mode agent runs it as `/skill:speckit-...` or `$speckit-...`). Emitting the block alone does not run the hook.
- If no hooks are registered or `.specify/extensions.yml` does not exist, skip silently

## Outline

1. **Setup**: Run `.specify/scripts/bash/setup-plan.sh --json` from repo root and parse JSON for FEATURE_SPEC, IMPL_PLAN, FEATURE_DIR, BRANCH. For single quotes in args like "I'm Groot", use escape syntax: e.g 'I'\''m Groot' (or double-quote if possible: "I'm Groot").

2. **Load context**: Read FEATURE_SPEC and `.specify/memory/constitution.md`. Load IMPL_PLAN template (already copied).

   **Approval gate (LeaveFlow Principle I, §4.1 step 3)**: Before planning, confirm a Product Owner approval of spec.md is recorded.
   To verify a recorded approval: read `FEATURE_DIR/approvals.md`, find the latest non-superseded entry for the artifact with the required role and a Decision of `Approved` or `Conditionally Approved`, then run `git diff --quiet <recorded SHA> -- <artifact path>`. If there is no such entry, the file is missing, or the artifact has changed since the recorded SHA (approval suspended — §4.5), STOP and report which approval is missing. Do not proceed on the user's say-so alone; the decision must be recorded (§4.3). Reading approvals.md is permitted; writing it is not.
   Record the approved spec SHA in the plan header.

3. **Execute plan workflow**: Follow the structure in IMPL_PLAN template to:
   - Fill Technical Context (mark unknowns as "NEEDS CLARIFICATION")
   - Fill Constitution Check section from constitution (gates G1–G12 in the template)
   - Pre-assess each gate as Meets / Gap / N/A with evidence. This is advisory only; never record a Pass decision (§10.3.5). A Gap with no justification listed under Dependencies & Deviations or Complexity Tracking is an ERROR
   - Phase 0: Generate research.md (propose answers to technical NEEDS CLARIFICATION items; business ambiguities stop the command — see Phase 0)
   - Phase 1: Generate data-model.md, contracts/, quickstart.md
   - Re-assess Constitution Check post-design
   - Fill the mandatory Test Strategy section: map every acceptance scenario (AS-x.y) to a verification method; Playwright for every critical journey

## Mandatory Post-Execution Hooks

**You MUST complete this section before reporting completion to the user.**

Check if `.specify/extensions.yml` exists in the project root.
- If it does not exist, or no hooks are registered under `hooks.after_plan`, skip to the Completion Report.
- If it exists, read it and look for entries under the `hooks.after_plan` key.
- If the YAML cannot be parsed or is invalid, do not skip silently: tell the user that `.specify/extensions.yml` could not be read (include the parser error) and that no hooks were checked, including any mandatory (`optional: false`) hooks registered there, then continue to the Completion Report.
- Filter out hooks where `enabled` is explicitly `false`. Treat hooks without an `enabled` field as enabled by default.
- For each remaining hook, do **not** attempt to interpret or evaluate hook `condition` expressions:
  - If the hook has no `condition` field, or it is null/empty, treat the hook as executable
  - If the hook defines a non-empty `condition`, skip the hook and leave condition evaluation to the HookExecutor implementation
- When constructing command invocations from hook command names, replace dots (`.`) with hyphens (`-`). For example, `speckit.git.commit` → `/speckit-git-commit`.
- For each executable hook, output the following based on its `optional` flag:
  - **Mandatory hook** (`optional: false`) — **You MUST emit `EXECUTE_COMMAND:` for each mandatory hook**:
    ```
    ## Extension Hooks

    **Automatic Hook**: {extension}
    Executing: `/{command}`
    EXECUTE_COMMAND: {command}
    ```
    After emitting the block above you MUST actually invoke the hook and wait for it to finish before continuing. Run it the same way you would run the command yourself in this agent/session (the invocation may differ from the literal `{command}` id shown above, e.g. a skills-mode agent runs it as `/skill:speckit-...` or `$speckit-...`). Emitting the block alone does not run the hook.
  - **Optional hook** (`optional: true`):
    ```
    ## Extension Hooks

    **Optional Hook**: {extension}
    Command: `/{command}`
    Description: {description}

    Prompt: {prompt}
    To execute: `/{command}`
    ```

## Completion Report

Command ends after Phase 1 design. Report branch, IMPL_PLAN path, and generated artifacts, plus:
- Gate pre-assessment summary (any Gap and its justification)
- Proposed dependencies, patterns, data-model decisions, and research.md decisions awaiting Technical Lead acceptance (§9.3)
- State plainly that the plan is NOT approved and `/speckit-tasks` must not run until the Technical Lead records the Constitution Check and plan approval for the committed plan revision in `approvals.md`

## Phases

### Phase 0: Outline & Research

1. **Extract unknowns from Technical Context** above:
   - For each technical NEEDS CLARIFICATION → research task
   - For any NEEDS CLARIFICATION about business behavior → STOP. Do not resolve it in research.md; it requires a spec change via `/speckit-clarify` and Product Owner re-approval (§4.5)
   - For each dependency → best practices task. Prefer the approved §9.1 stack; any new dependency or pattern must be listed under Dependencies & Deviations for Technical Lead approval (Principle III, §9.2.9)
   - For each integration → patterns task

2. **Generate and dispatch research agents**:

   ```text
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format (every entry is a proposal until accepted by the Technical Lead — §9.3):
   - Proposed decision: [what is proposed] (Status: Proposed — pending Technical Lead acceptance)
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with a proposed answer for every technical NEEDS CLARIFICATION

### Phase 1: Design & Contracts

**Prerequisites:** `research.md` complete

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Define interface contracts** (if project has external interfaces) → `/contracts/`:
   - Identify what interfaces the project exposes to users or other systems
   - Document the contract format appropriate for the project type
   - Examples: public APIs for libraries, command schemas for CLI tools, endpoints for web services, grammars for parsers, UI contracts for applications
   - Skip if project is purely internal (build scripts, one-off tools, etc.)

3. **Create quickstart validation guide** → `quickstart.md`:
   - Document runnable validation scenarios that prove the feature works end-to-end
   - Include prerequisites, setup commands, test/run commands, and expected outcomes
   - Use links or references to contracts and data model details instead of duplicating them
   - Do not include full implementation code, model/service/controller bodies, migrations, or complete test suites
   - Keep this artifact as a validation/run guide; implementation details belong in `tasks.md` and the implementation phase

**Output**: data-model.md, /contracts/*, quickstart.md

## Key rules

- Use absolute paths for filesystem operations; use project-relative paths for references in documentation
- ERROR on unjustified gate Gaps or unresolved clarifications
- Never record Technical Lead decisions or edit approvals.md (§6.1)
- Stay within the approved spec; do not add behavior the spec does not contain (§6.3)

## Done When

- [ ] Plan workflow executed and design artifacts generated
- [ ] Extension hooks dispatched or skipped according to the rules in Mandatory Post-Execution Hooks above
- [ ] Recorded Product Owner approval of the current spec revision verified before planning
- [ ] Constitution Check pre-assessed (advisory) and Test Strategy filled
- [ ] Completion reported to user with branch, plan path, generated artifacts, items awaiting Technical Lead decision, and the statement that the plan is not yet approved
