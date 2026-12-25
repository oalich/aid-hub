# Feature Specification: <Feature Title>

> **Scope:** Repo-local implementation spec inside `<service-or-widget-repo>/specs/NNN-<slug>/spec.md` (describes **HOW** this repo fulfills a capability, or a purely repo-internal feature). For cross-repo **WHAT/WHY**, link the owning capability brief from `aid-hub`.

- **Status:** `Draft | Clarified | Approved | Implemented`
- **Repository:** `<repo-name>`
- **Domain:** `<domain>`
- **Capability Brief (if cross-repo):** `<aid-hub path or N/A>`
- **Required Contract Lock (`contracts.lock.json`):** `<contractId>@<contractTag> or N/A`
- **Owner (Domain & Spec Hat):** `<@handle>`

## 1. Summary & Goal
One short paragraph stating the user or system outcome and why this change is needed.

## 2. Non-Goals (Explicitly Out of Scope)
- List anything intentionally excluded (reference `docs/specs/01-non-goals.md` where applicable).

## 3. Functional Requirements & Acceptance Scenarios (Gherkin)

### Scenario 1: <Happy path title>
- **Given** <initial state / seed data>
- **When** <action / API request / UI interaction>
- **Then** <observable outcome, status code, schema, or UI state>

### Scenario 2: <Validation / business rule failure>
- **Given** <initial state>
- **When** <invalid input or disallowed state transition>
- **Then** <RFC 9457 ProblemDetail / expected error feedback>

## 4. Standing NFR Checklist
Confirm applicability from `aid-hub/specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`:
- [ ] Error contract (RFC 9457 `ProblemDetail` with stable `type` URI & English `title`)
- [ ] Layer isolation & dependency boundaries respected
- [ ] Security, input validation, zero secrets/PII in logs
- [ ] Zero-Docker local testability preserved

## 5. Edge Cases & Open Questions
- **Q1:** <clarify before planning — mark `RESOLVED:` once answered>
