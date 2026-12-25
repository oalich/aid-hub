# ADR-0006: Explicit Dependency Pinning & Dependabot-Only Lock

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/arch-stewards`, `@org/platform-engineers`

## Context
Prompting agents to "use latest" introduces stale training-data API mismatches and non-reproducible builds.

## Decision
Pin all library, plugin, and tool versions explicitly (`gradle/libs.versions.toml`, `package.json`, `pnpm-lock.yaml`). `dependabot[bot]` is allowed to open pure dependency PRs (with staggered release cooldowns and ungrouped majors). Any human or agent dependency edit requires the `dependency-change` PR label and `CODEOWNERS` review.

## Rationale & Concrete Consequences
Reproducible builds and deliberate human approval of new dependencies enforced by `verify-pr-integrity.mjs`.
