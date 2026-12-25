# Implementation Plan: <Feature Title>

- **Spec:** `specs/NNN-<slug>/spec.md`
- **Repository:** `<repo-name>`
- **Contract Lock Verified:** `<contractId>@<contractTag> (SHA-256 verified via contracts.lock.json)` | `N/A`
- **Reference Slice(s):** `<paths from local docs/reference-slices.md>`
- **Planner Status:** `READY_FOR_DEV | NEEDS_RESEARCH`

## 1. Architecture & Layer Impact
- **Layers touched:** `<e.g., domain / application / infrastructure / api>` or `<src/api / src/widget / src/features>`
- **Cross-repo contract impact:** `None` (required to be `None` here; contract changes must land and tag in `aid-hub` first)
- **Dependency changes:** `None` (any new dependency requires `dependency-change` label + `CODEOWNERS` review)
- **Breaking changes / migration notes:** `<None or explicit details>`

## 2. Test & Domain Harness Strategy (Zero Local Docker)
- **Unit / Domain tests:** `<what business invariants and edge cases are verified>`
- **Architecture / Boundary tests:** `<ArchUnit / dependency-cruiser rules affected or added>`
- **Contract / Golden-Master tests:** `<cases.json IDs verified, STRICT vs. Tolerant Reader>`
- **Browser / Smoke tests (widgets):** `<Playwright hostile-CSS / portal / font / a11y checks>`
- **Integration tests (CI-only, `@Tag("integration")`):** `<if applicable>`

## 3. Risks & Rollback
- `<key technical risk and mitigation>`

## 4. Human Plan-Gate Sign-Off (Mandatory Before Implementation)
- [ ] **Domain & Spec Owner:** `<name / date>`
- [ ] **System & Architecture Steward:** `<name / date>`
