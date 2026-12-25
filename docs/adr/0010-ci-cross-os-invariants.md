# ADR-0010: CI, Cross-OS Parity & Contract Evolution Invariants

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/platform-engineers`, `@org/arch-stewards`

## Context
Subtle cross-OS, CI trigger, and deployment-skew bugs derail agentic pipelines silently.

## Decision
1. Strictly `.yaml` file extension everywhere (zero `.yml`), Gradle Kotlin DSL (`*.gradle.kts`), and `gradle.properties` forcing `-Dfile.encoding=UTF-8` plus JDK 25 `--add-opens` flags for Spotless parity on Windows/macOS/Linux.
2. `gradle/actions/setup-gradle` with `cache-provider: basic` and **no** duplicate `cache: gradle` on `setup-java`.
3. Caller `harness-integrity.yaml` workflows subscribe to `pull_request` `types: [opened, synchronize, reopened, labeled, unlabeled]` so adding labels re-triggers governance checks.
4. `validate-golden-master.mjs` validates `cases.json` against OpenAPI 3.1 schemas in `aid-hub`. Providers enforce `STRICT` on `200 OK`; consumers apply **Tolerant Reader** parsing (ignoring additive fields) for safe N/N-1 independent deploys.
5. Production source line caps (`src/main` ≤ 400 Java; `src/**` excluding `**/*.test.{ts,tsx}` ≤ 350 TS code lines) never penalize deep domain harness test suites.

## Rationale & Concrete Consequences
Eliminates cross-OS encoding failures, silent CI label misses, and lockstep deployment coupling.
