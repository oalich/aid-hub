# ADR-0009: Multi-Tool Single Source of Truth (`.ai/` + 3 Thin Adapters)

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/platform-engineers`

## Context
Maintaining separate prompt/hook logic per IDE drifts quickly, and relative `../aid-hub` references break on single-repo clones and Cloud Agents.

## Decision
Keep canonical role prompts, playbook, and zero-dep Node hooks once inside `.ai/` (adapted from `oalich/AID-multi-agent-setup`, **excluding `.ai/memory/`** to avoid dual truth), paired with thin tool adapters in `.agents/` (Antigravity), `.github/{agents,hooks}/` (Copilot), and `.opencode/` (OpenCode). `sync-hub-assets` distributes and SHA-256-locks all four folders (excluding gitignored `.ai/.state/`) into every product repository.

## Rationale & Concrete Consequences
Identical guardrails and 4-role behavior across Antigravity, Copilot, and OpenCode with zero prompt duplication.
