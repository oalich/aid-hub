# ADR-0001: Central Contract/Platform Hub vs. Self-Contained Product Repos

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/arch-stewards`, `@org/platform-engineers`

## Context
Multiple shop domains ship independent backend microservices and frontend widgets built by distributed engineers on separate laptops using Git as shared state.

## Decision
Maintain one central Hub repository (`aid-hub`) containing **zero production code** and **zero repo-internal task lists**. `aid-hub` owns enterprise constitution, Standing NFRs, cross-repo capability briefs (`specs/capabilities/<domain>/`), shared wire contracts (`contracts/`), canonical `.ai/` + 3 tool adapters, and reusable CI. Every service and widget lives in its own repository and builds/verifies 100% standalone from a single `git clone`.

## Rationale & Concrete Consequences
- Prevents central merge bottlenecks while preserving uniform cross-repo contracts and governance.
- Cross-repo artifacts are namespaced by `<domain>` inside `aid-hub`.
