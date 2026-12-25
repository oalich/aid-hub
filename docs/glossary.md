# Ubiquitous Language Glossary

> Concise one-line definitions shared across all shop domains, backend microservices, and frontend widgets. Keep entries strictly alphabetical and domain-level (no class names or implementation trivia).

- **AID (AI-Native Development):** Our internal engineering program implementing an Enterprise ADLC where specs and deterministic harnesses lead, AI agents write code, and humans govern architecture and outcomes.
- **ADLC (Agentic Development Lifecycle):** Lifecycle operating model replacing manual AI-assisted coding with spec-first generation, automated verification harnesses, independent adversarial review, and compounding feedback.
- **Capability Spec:** Cross-repo business specification inside `aid-hub/specs/capabilities/<domain>/` defining **what** capability is needed and **why**, independent of repo-internal code structure.
- **Contract Lock (`contracts.lock.json`):** SHA-256 manifest stamped into each product repo by `sync-hub-assets` pinning synced contracts, Golden-Master oracles, `.specify/` baseline, and `.ai/` multi-tool files.
- **Domain Harness:** Automated repository-local test and gate suite (unit, architecture, contract, bundle, browser smoke) enforcing business invariants and preventing regressions.
- **Golden Master (`cases.json`):** Language-neutral, executable HTTP wire oracle shared by both provider and consumer contract runners to detect integration drift without Docker.
- **Human Plan-Gate:** Mandatory sign-off by Domain & Spec Owner and System & Architecture Steward on a repo-local `plan.md` before `implementer` writes production code.
- **ProblemDetail (RFC 9457):** Standard `application/problem+json` error payload carrying `type`, English `title`, `status`, non-empty `detail`, and optional forward-compatible extensions.
- **Reference Slice:** Real, compiled, idiomatic implementation inside a product repository listed in its local `docs/reference-slices.md` that agents imitate instead of copying stale prose examples.
- **Standing NFR Spec:** Reusable non-functional baseline inside `aid-hub/specs/standards/` applying to every shop backend service or frontend widget and mapped to automated gates.
- **Tolerant Reader:** Consumer contract principle requiring clients/widgets to ignore additive unknown fields in `200 OK` responses so backend and frontend repos can deploy independently (N/N-1 safety).
