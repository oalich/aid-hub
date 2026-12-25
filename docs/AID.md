# AID Operating Handbook — Enterprise ADLC

This handbook defines how our shop engineering teams run **AID (AI-Native Development)** as an **Enterprise ADLC (Agentic Development Lifecycle)**: specs and deterministic harnesses lead, coding agents generate and repair production code, and humans govern architecture, truth, and outcomes.

## 1. Shift from AI-Assisted SDLC to Enterprise ADLC

| Dimension | Traditional AI-Assisted SDLC | AID (Enterprise ADLC) |
| :--- | :--- | :--- |
| Primary artifact | Human-written source code | Specs, Standing NFRs, contracts, wire oracles, deterministic harnesses |
| Role of AI | Autocomplete / ad-hoc chat helper | Executes approved `WP-x` tasks under automated gates & hooks |
| Failure response | Manually patch code and move on | Measure the miss, upgrade spec/contract/harness, re-run agent |
| Verification | Human PR reading | Deterministic build/arch/contract/bundle/smoke gates + diff-hash review gate + fresh-session `adversarial-reviewer` |
| Shared state | Informal team habits | Standalone Git repositories linked through `aid-hub` |

## 2. 4-Layer Harness Architecture (`ADR-0002`)
- **Level 0 — Foundation Models:** Interchangeable LLMs used by developers with their own AI credits.
- **Level 1 — Base Harness & Real-Time Hooks:** Google Antigravity, GitHub Copilot (VS Code / IntelliJ), OpenCode — augmented by canonical `.ai/hooks/` (`pre-tool-guard`, `post-edit-check`, `gate-core`, `adapter-stop`) via thin tool adapters (`.agents/`, `.github/`, `.opencode/`).
- **Level 2 — Stack & Platform Harness:** Gradle Kotlin DSL, Spotless, ArchUnit, `checkFileSizes`, TypeScript `strict`, ESLint 9, `dependency-cruiser`, Vite `forbidBundledFonts`, `check-widget-bundle.mjs`, Playwright hostile-CSS smoke, `verify-pr-integrity.mjs`, reusable CI.
- **Level 3 — Domain & Repo Harness:** `.specify/memory/constitution.md`, Standing NFRs, capability specs, wire contracts, Golden-Master `cases.json`, repo-local `specs/`, `docs/reference-slices.md`, `01-non-goals.md`, and `docs/failures/`.

## 3. Ownership Matrix (`aid-hub` vs. Service / Widget Repos)
- **`aid-hub`** owns everything *between* repos plus shared AID standards: constitution, Standing NFRs, multi-domain capability briefs (`specs/capabilities/<domain>/`), wire contracts (`contracts/`), `system-map.yaml`, `docs/glossary.md`, `.ai/` + 3 tool adapters, `verify-pr-integrity.mjs`, and reusable CI. **Zero production code.**
- **Every service / widget repo** owns everything *inside* its bounded context: production code, repo-local `specs/NNN-<feature>/`, `docs/reference-slices.md`, `01-non-goals.md`, pinned `contracts.lock.json` snapshot, and expandable domain harness tests.

## 4. Two-Tier 6-Phase Delivery Loop
1. **Cross-Repo Contract Gate (`aid-hub`, only when crossing a repo boundary):** Update capability brief + `contracts/` + `cases.json`, pass `pnpm run verify:contracts`, merge `spec-change` PR, tag `contracts-vX.Y.Z`.
2. **Sync & Repo-Local Spec (target repo):** Run `sync-hub-assets` if Hub assets/contracts changed; run `researcher` → `spec-planner` inside the target repo (`specs/NNN-<slug>/`); halt at **Human Plan-Gate**.
3. **Scoped Implementation:** `implementer` executes one disjoint `WP-x` at a time (3–6 files max) under real-time `.ai/hooks/` guards.
4. **Deterministic Verification:** `node .ai/hooks/gate-core.mjs verify -- <cmd>` binds `PASS` to the current `git diff` hash; CI runs `reusable-harness-integrity.yaml` + stack CI.
5. **Adversarial & Human Review:** Fresh-session read-only `adversarial-reviewer` emits line-1 `VERDICT: APPROVE | REVISE_CODE | REPLAN_ARCHITECTURE` (max **3** `REVISE_CODE`, max **1** `REPLAN_ARCHITECTURE`), followed by human review.
6. **Measurement & Compounding:** Log escapes, repeated loops, and manual production edits in `docs/failures/`; convert recurring classes into deterministic gates with Red → Green sabotage proof (`/grill-harness`).

## 5. 4 Supervisory Accountability Hats
| Hat | Core Accountability |
| :--- | :--- |
| **Domain & Spec Owner** | Business clarity, ubiquitous language, capability/feature specs, non-goals |
| **System & Architecture Steward** | Bounded contexts, wire contracts, Standing NFRs, dependency approvals |
| **Platform & Harness Engineer** | `aid-hub` CI, `verify-pr-integrity.mjs`, `.ai/` hooks & adapters, sync scripts |
| **Verification & Quality Gatekeeper** | Sabotage proofs, oracle protection, domain harness expansion, review standards |

## 6. 3-Tier Rule Placement (Gate over Prose)
1. **Machine-enforceable rule** → Build/lint/ArchUnit/bundle/CI gate or `.ai/hooks/` (never duplicate in prose).
2. **System invariant & "why"** → `.specify/memory/constitution.md` (< 80 lines) or `docs/adr/`.
3. **Non-enforceable guidance & LLM version blindspots** → `AGENTS.md` (< 60 lines) + 3-line `.github/instructions/*.instructions.md` bridges.

## 7. Git-Host & Tool Portability Split
| Layer | Files / Folders | Portability |
| :--- | :--- | :--- |
| **Tool- & host-agnostic core** | `AGENTS.md`, `.ai/`, `.specify/`, `specs/`, `contracts/`, `docs/`, `system-map.yaml`, `schemas/`, `scripts/{import-agent-setup,sync-hub-assets,validate-*,verify-pr-integrity}.*`, `tests/` | Works on any Git host and any coding tool |
| **GitHub platform layer** | `.github/CODEOWNERS`, `.github/dependabot.yaml`, `.github/workflows/*.yaml`, `scripts/mine-harness-inputs.*` (`gh` CLI) | Requires GitHub (swappable if leaving GitHub) |
| **Google Antigravity adapter** | `.agents/hooks.json`, `.agents/agents/*.md` *(plus `.agents/skills/` multi-tool standard)* | Antigravity only |
| **GitHub Copilot adapter** | `.github/agents/*.agent.md`, `.github/hooks/*.json`, `.github/instructions/*.instructions.md` | Copilot only |
| **OpenCode adapter** | `.opencode/agents/*.md`, `.opencode/plugins/repo-hooks.ts`, `.opencode/tsconfig.json` | OpenCode only |

> **Single Source of Truth for Protected Paths:** `CODEOWNERS` stays at `.github/CODEOWNERS` because GitHub only parses it there (or `/CODEOWNERS`, `docs/CODEOWNERS`). Locally, `.ai/hooks/pre-tool-guard.mjs` parses `.github/CODEOWNERS` directly (plus a non-negotiable safety floor), so local agents and GitHub PR reviews enforce the same protected paths automatically.

## 8. File Synchronization Matrix
| Change | Must Also Update |
| :--- | :--- |
| Add/rename a protected file or folder | `.github/CODEOWNERS` (auto-read by `pre-tool-guard.mjs` locally!) + `scripts/verify-pr-integrity.mjs` + `tests/*.test.mjs` |
| Change canonical `.ai/`, `.agents/`, `.github/{agents,hooks}/`, `.opencode/`, `.specify/` | Run `scripts/sync-hub-assets` into affected product repos (updates `contracts.lock.json`) |
| Pull upstream `AID-multi-agent-setup` fix | Run `scripts/import-agent-setup.{ps1,sh}`, check `[KEEP-OVERLAY]`, run `node .ai/hooks/doctor.mjs` |
| Add/update a cross-repo contract or `cases.json` | Update `system-map.yaml`, run `pnpm run verify:contracts`, tag `contracts-vX.Y.Z`, sync product repos |
| Add a required CI job | Update `main` Branch Rulesets in GitHub Enterprise |

## 9. Measurable AID KPIs
- **First-Pass Gate Rate:** % of agent PRs passing local + CI gates on first attempt.
- **Mean Self-Healing Loops to Green:** Average `REVISE_CODE` / gate-repair iterations per task.
- **Harness Escape Rate:** Defects caught in human review or production that no gate detected.
- **Manual Edit Exception Rate:** Emergency human production code patches logged in `docs/failures/`.
- **Local Verify Duration:** Target **< 2 minutes** (zero Docker).

## 10. Anti-Patterns to Reject
- **Vibe-Coding / Unspecified Prompts** — skipping specs & Human Plan-Gate.
- **Fox in the Henhouse** — agents modifying `cases.json`, assertions, or linter configs to turn red builds green.
- **Context Bloat** — dumping style guides into giant `AGENTS.md` files instead of automated gates.
- **"Use Latest" Prompting** — unpinned deps causing training-data API drift and non-reproducible builds.
- **Double AI Telephone Game** — bloated multi-agent chains beyond `researcher` → `spec-planner` → `implementer` → `adversarial-reviewer`.
- **Dual Memory Truth** — adding an agent-writable `.ai/memory/` store competing with `.specify/` and `docs/adr/`.

## 11. Scaling Path (When Shop Grows Past Pilot Repos)
1. Start with local `gradle/harness.gradle.kts`, repo lint/bundle configs, and reusable CI workflows in `aid-hub`.
2. Once stable across 3+ services/widgets, extract shared backend gates into a versioned Gradle Convention Plugin (`com.org.platform.spring-harness`) and frontend gates into an internal npm package (`@org/widget-harness`).
3. Enforce `main` Rulesets and required status checks centrally via GitHub Enterprise Organization Rulesets.
