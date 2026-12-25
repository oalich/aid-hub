# ADR-0005: Zero Local Docker & Split Test Tiers

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/platform-engineers`

## Context
Local Docker/Testcontainers startup slows developer and agent feedback loops and fails inside constrained sandboxes.

## Decision
All local builds, architecture checks, unit/slice/contract tests, bundle checks, PR-integrity tests, and Playwright smoke tests run completely without Docker in under 2 minutes (using `@WebMvcTest`/MockMvc, in-memory repository stubs, Vitest, `node:test`, and a zero-dep Node mock/proxy server). Container-dependent backend tests carry `@Tag("integration")` and run exclusively in CI.

## Rationale & Concrete Consequences
Fast, reliable local self-healing loops for both humans and coding agents across Windows, macOS, and Linux.
