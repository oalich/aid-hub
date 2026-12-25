---
name: grill-harness
description: Interactive Q&A skill to convert recurring escapes into deterministic harness gates, triage legacy requirements, or debloat instruction files. Never auto-edits files.
---

# `/grill-harness` — Interactive Harness Governance Skill

Run a structured, critical Q&A session with the engineer. **Never auto-edit files**—propose concrete decisions, exact gate specifications, and Red → Green sabotage proofs for human approval.

Select one mode from the user's request (or ask which mode to run):

## Mode 1: `gates` — Convert Escapes into Deterministic Gates
1. Gather the recurring review finding, agent self-healing loop, gate bypass attempt, or manual production edit (from `docs/failures/` or PR feedback).
2. Read `references/gate-mapping.md` and push every machine-enforceable check into the **strongest deterministic layer** (never add prose if a build, lint, ArchUnit, `dependency-cruiser`, hook, or CI gate can catch it).
3. For each proposed gate, output:
   - Exact enforcing tool/file and rule logic
   - Actionable remediation message (written so coding agents self-correct in one pass)
   - **Red → Green sabotage proof:** minimal fault injection proving the gate fails before fixing and passes after reverting.

## Mode 2: `triage` — Classify Legacy or Extracted Requirements
For each requirement, ask clarifying questions where ambiguous and classify into exactly one bucket:
- **Keep (Spec):** Place into `specs/capabilities/<domain>/` (cross-repo WHAT/WHY) or repo-local `specs/NNN-<slug>/` (HOW) with an explicit Gherkin scenario.
- **Reject (`01-non-goals.md`):** Retired workaround or bug that must not be recreated.
- **Open (Verify Against Oracle):** Unclear legacy behavior needing verification against production logs, users, or Golden-Master cases.

## Mode 3: `debloat` — Audit Instruction Files
Inspect `AGENTS.md`, `.specify/memory/constitution.md`, `.github/instructions/`, and `.ai/prompts/` to flag:
- Rules already enforced by automated gates (delete redundant prose)
- Stale workarounds or superseded library versions
- Contradictions across files or files exceeding size budgets (`AGENTS.md` < 60 lines, `constitution.md` < 80 lines)
