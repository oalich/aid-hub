# ADR-0007: Tests as Data, Anti-Tampering & Deadlock-Free Contract Sync

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/platform-engineers`, `@org/arch-stewards`

## Context
Coding agents optimizing for green builds can weaken assertions, edit Golden-Master oracles, or disable linters. Conversely, strict Mixed-PR blocking deadlocks legitimate feature PRs when a contract updates.

## Decision
Enforce defense-in-depth:
- **Locally:** `.ai/hooks/pre-tool-guard.mjs` blocks writes to protected AID paths (unless `AID_ALLOW_PROTECTED_EDITS=1`); `gate-core.mjs` binds `verify: PASS` and `review: APPROVE` to the current `git diff` hash.
- **In CI:** `CODEOWNERS` + `reusable-harness-integrity.yaml` executing unit-tested `scripts/verify-pr-integrity.mjs` block unauthorized bot edits, unlabeled governance edits, and added inline suppressions.
- **Deadlock-free contract sync:** Feature PRs in product repos may update synced contracts/`cases.json` alongside `src/` **only** when SHA-256 matches `contracts.lock.json` (or PR label `contract-sync` is set).

## Rationale & Concrete Consequences
Stops "fox in the henhouse" tampering without blocking legitimate contract-first feature delivery.
