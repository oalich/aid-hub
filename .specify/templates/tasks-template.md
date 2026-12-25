# Task Breakdown: <Feature Title>

- **Plan:** `specs/NNN-<slug>/plan.md`
- **Repository:** `<single repo name ONLY>`
- **Reference Slice:** `<path(s) from local docs/reference-slices.md>`

> **Rules:**
> 1. Every task belongs to **this single repository only** and targets at most **3–6 files**.
> 2. Parallel tasks (`parallel_group`) **must** have strictly disjoint write-scopes (zero overlapping files).
> 3. `implementer` may **never** modify protected specs, `cases.json`, `contracts.lock.json`, dependency manifests, or harness configs unless explicitly authorized in the task and labeled in the PR.

## Prerequisite Gate (Complete Before Task `T001`)
- [ ] **Contract Lock Check:** If cross-repo wire contracts changed, the `aid-hub` contract tag is merged and `contracts.lock.json` is synced & verified (`sync-hub-assets -Check` / `verify:lock`).
- [ ] **Human Plan-Gate Approved:** Domain Owner and Architecture Steward signed off `plan.md`.
- [ ] **Preflight Clean:** `node .ai/hooks/doctor.mjs` reports all `[PASS]`.

## Atomic Tasks

### T001 — <Short imperative title>
- **Depends on:** `none`
- **Parallel group:** `A`
- **Reference slice:** `<local file path>`
- **Write-scope (allowed files):**
  - `<path/to/file1>`
  - `<path/to/file2>`
- **Expected tests / domain harness checks:** `<unit / arch / contract / e2e>`
- **Verification command:** `<exact non-watch command via node .ai/hooks/gate-core.mjs verify -- ...>`

### T002 — <Short imperative title>
- **Depends on:** `T001`
- **Parallel group:** `B`
- **Reference slice:** `<local file path>`
- **Write-scope (allowed files):**
  - `<path/to/file3>`
- **Expected tests / domain harness checks:** `<tests>`
- **Verification command:** `<exact non-watch command>`

## Completion Gate (After All Tasks)
- [ ] `node .ai/hooks/gate-core.mjs verify -- <repo-verify-command>` passes (`PASS` bound to current diff hash).
- [ ] Fresh-session `adversarial-reviewer` emits `VERDICT: APPROVE`.
- [ ] `node .ai/hooks/gate-core.mjs check` exits `0`.
