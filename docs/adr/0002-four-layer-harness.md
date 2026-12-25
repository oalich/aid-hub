# ADR-0002: 4-Layer Harness Architecture & Base-Harness Independence

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/arch-stewards`, `@org/platform-engineers`

## Context
Developers choose different coding tools (Google Antigravity, VS Code/IntelliJ Copilot, OpenCode) and foundation models evolve rapidly.

## Decision
Separate AID into four explicit layers:
- **Level 0 — Foundation Models** (interchangeable LLMs)
- **Level 1 — Base Harness & Real-Time Hooks** (IDEs/CLIs + `.ai/hooks/` via `.agents/`, `.github/`, `.opencode/`)
- **Level 2 — Stack & Platform Harness** (build, lint, ArchUnit, `dependency-cruiser`, bundle, PR integrity, CI gates)
- **Level 3 — Domain & Repo Harness** (constitution, Standing NFRs, capability specs, contracts, oracles, domain tests, reference slices, `docs/failures/`)

## Rationale & Concrete Consequences
Hard quality guarantees never depend on IDE-specific behavior or a single LLM vendor.
