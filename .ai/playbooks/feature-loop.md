# Playbook: AID Feature & Fix Loop

State machine for structured delivery of features, refactorings, and non-trivial bug fixes under the Enterprise ADLC operating model.

```text
[Phase 1: Analysis & Plan] -> [Phase 2: Implementation] -> [Phase 3: Review] -> [Phase 4: Completion]
          ^                            ^                         |
          |                            +---- (REVISE_CODE) ------+
          +----------------- (REPLAN_ARCHITECTURE) --------------+
```

> **Hard Limits (see `AGENTS.md`):** Maximum of **3** review iterations (`REVISE_CODE`) and maximum of **1** architecture escalation (`REPLAN_ARCHITECTURE`). When a limit is reached, stop the loop and deliver a structured summary of open conflicts to the user.

## Phase 1: Analysis & Planning (Use Parallelism)

1. When the codebase is unclear, launch the **`researcher`** subagent (Read-Only) to locate affected modules, contracts, tests, and conventions, reviewing `.specify/memory/constitution.md`, `specs/`, `contracts.lock.json` (if present), and `docs/glossary.md`.
   - If multiple independent areas are affected, launch multiple `researcher` subagents **in parallel**.
2. Hand the findings over to the **`spec-planner`** subagent.
   - **Output Contract:** A concrete execution plan referencing local `docs/reference-slices.md` (in product repos) with **disjoint file boundaries (`WP-x`)**, domain-harness test strategy, and acceptance criteria.
   - **Mandatory Human Plan-Gate:** Do not start Phase 2 until the user approves the plan.

## Phase 2: Implementation

3. Delegate implementation to the **`implementer`** subagent.
   - **Parallel implementation** is only permitted when the plan specifies strictly disjoint file groups with zero overlap (or isolated Git worktrees are used).
   - `implementer` must never edit protected contracts, `cases.json`, `contracts.lock.json`, dependency manifests, or harness configs, and must never add inline suppressions.
   - Execute verification honestly via `node .ai/hooks/gate-core.mjs verify -- <command>` (non-watch).

## Phase 3: Independent Adversarial Review (Mandatory Gate)

4. Delegate the real `git diff` + acceptance criteria to the **`adversarial-reviewer`** subagent (fresh read-only context; ideally a different model).
5. The `adversarial-reviewer` **MUST** start line 1 with exactly one of:
   - `VERDICT: APPROVE` -> Proceed to Phase 4.
   - `VERDICT: REVISE_CODE` -> Includes concrete `file:line` + fix requirement. Orchestrator invokes `implementer` again with blocking findings (iteration counter +1).
   - `VERDICT: REPLAN_ARCHITECTURE` -> Structural flaw or invariant violation. Orchestrator invokes `spec-planner` again with the conflict (escalation counter +1), then returns to Phase 2.
   - **Optional notes (Non-Blocking)** never trigger a new iteration; forward relevant points to the user in Phase 4.

## Phase 4: Completion & Compounding

6. Do **not** maintain a separate agent-writable memory store. If a systemic gate escape, repeated loop, or manual production edit occurred, propose an entry for `docs/failures/` (and/or a new deterministic gate via `/grill-harness`) in your closing report.
7. Confirm `node .ai/hooks/gate-core.mjs check` exits `0`, then deliver a concise summary with changed files, exact verification results, optional review notes, and open items.
