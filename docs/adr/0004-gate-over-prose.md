# ADR-0004: Gate-over-Prose & 3-Tier Rule Placement

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/platform-engineers`, `@org/arch-stewards`

## Context
Long instruction files cause context bloat, instruction decay, and silent contradictions.

## Decision
Enforce a 3-tier placement rule:
1. Machine-enforceable rules → deterministic build/lint/ArchUnit/bundle/CI gates and real-time `.ai/hooks/` (never duplicated as prose).
2. System invariants & "why" → `.specify/memory/constitution.md` or `docs/adr/`.
3. Non-enforceable guidance & LLM version blindspots → concise `AGENTS.md` (< 60 lines) and 3-line `.github/instructions/*.instructions.md` bridges.

## Rationale & Concrete Consequences
Keeps agent context tight and forces rule violations to fail deterministically instead of relying on model memory.
