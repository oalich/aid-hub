# ADR-0003: Federated Spec Kit (Hub Constitution + Standing NFRs + Repo Specs)

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/domain-owners`, `@org/arch-stewards`

## Context
Centralizing every feature's implementation plan and task list inside `aid-hub` causes merge contention and divorces specs from code history.

## Decision
`aid-hub` owns the single enterprise constitution (`.specify/memory/constitution.md`, < 80 lines), canonical `.specify/templates/`, global Standing NFRs (`specs/standards/`), and cross-repo capability briefs (`specs/capabilities/<domain>/`, *WHAT/WHY* only). Each product repository owns its implementation specs (`specs/NNN-<slug>/`, *HOW/tasks*).

## Rationale & Concrete Consequences
Specs version atomically alongside the code they govern inside each service/widget Git repo while enterprise invariants stay unified.
