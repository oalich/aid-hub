# `aid-hub` — Shop AI-Native Development (AID) Central Hub

Central coordination and platform-standards repository for our shop's **AID (AI-Native Development)** program (**Enterprise ADLC — Agentic Development Lifecycle**).

In AID, **specifications and deterministic harnesses lead; coding agents generate and repair production code; humans govern architecture, truth, and outcomes.** Every engineer works on their own laptop with their own AI credits and preferred tool (**Google Antigravity**, **GitHub Copilot**, or **OpenCode**), using **Git** as the sole shared state.

> **Zero Production Code:** `aid-hub` holds zero production code and zero repo-internal coding task lists. Every backend microservice and frontend widget lives in its own standalone Git repository.

## Table of Contents

- [1. Ownership Model (`aid-hub` vs. Service & Widget Repos)](#1-ownership-model-aid-hub-vs-service--widget-repos)
- [2. Repository Structure](#2-repository-structure)
- [3. Operating Model: 4 Roles, 4 Hats & 6-Phase Loop](#3-operating-model-4-roles-4-hats--6-phase-loop)
- [4. Multi-Tool Core (`.ai/`) & ADLC Hardening](#4-multi-tool-core-ai--adlc-hardening)
- [5. Git-Host & Tool Portability Split](#5-git-host--tool-portability-split)
- [6. Runtime Baselines & Hard Constraints](#6-runtime-baselines--hard-constraints)
- [7. Quick Local Commands (Zero Docker)](#7-quick-local-commands-zero-docker)
- [8. PR Labels & Governance](#8-pr-labels--governance)
- [9. Further Documentation](#9-further-documentation)

---

## 1. Ownership Model (`aid-hub` vs. Service & Widget Repos)

| Concern | `aid-hub` | Service / Widget Repo |
| :--- | :--- | :--- |
| **Production code** | **None (0 lines)** | **100% owned here** |
| **Enterprise constitution & ADRs** | Master (`.specify/memory/constitution.md`, `docs/adr/`) | Synced baseline + local extensions |
| **Standing NFR specs** | Master (`specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`) | Enforced by local gates & CI |
| **Cross-repo capability specs** | Master (`specs/capabilities/<domain>/NNN-<slug>/`) — *WHAT/WHY only* | — |
| **Wire contracts & Golden Masters** | Master (`contracts/{openapi,events,golden-master}/<domain>/` + global `contracts/widget-mount/`) | Pinned snapshot + `contracts.lock.json` (SHA-256) |
| **Feature specs, plans & tasks** | *None* | Owned here (`specs/NNN-<slug>/`) — *HOW & tasks* |
| **Reference slices & non-goals** | *None* | Owned here (`docs/reference-slices.md`, `docs/specs/01-non-goals.md`) |
| **Multi-tool core & adapters** | Canonical `.ai/` + `.agents/`, `.github/{agents,hooks}/`, `.opencode/` | Synced & SHA-256 locked (`.ai/.state/` gitignored) |
| **CI & PR integrity engine** | Reusable workflows + unit-tested `verify-pr-integrity.mjs` | Slim callers + `verify-local.*` + expandable domain harness tests |

**Where to start work:**
- **Start in `aid-hub`** when a change crosses a repository boundary (new capability, API/event/mount contract, Standing NFR, shared hooks/agents/CI) → merge & tag → sync via `sync-hub-assets`.
- **Start directly in the service or widget repo** for everything else (implementing locked contracts, internal refactors, UI tweaks, bugs, expanding domain harness tests).

---

## 2. Repository Structure

```text
aid-hub/
├── .gitignore                          # Ignores .ai/.state/, node_modules/, tmp/harness-mining/
├── AGENTS.md                           # < 60 lines: Hub orchestrator & navigation card
├── README.md                           # This entry point
├── package.json                        # engines.node >= 26; pinned @redocly/cli, ajv, ajv-cli, ajv-formats, yaml
├── system-map.yaml                     # Registered shop repos, domains & contract links (schema_version: 1)
├── .specify/
│   ├── memory/constitution.md          # < 80 lines: single source of truth for enterprise invariants
│   └── templates/{spec,plan,tasks}-template.md
├── specs/
│   ├── standards/                      # Standing NFRs (BE-01..11, FE-01..11) mapped to automated gates
│   │   ├── backend-service-nfr.md
│   │   └── frontend-widget-nfr.md
│   └── capabilities/README.md          # Multi-domain convention: specs/capabilities/<domain>/NNN-<slug>/
├── contracts/
│   ├── openapi/README.md               # Convention: contracts/openapi/<domain>/<service>-v<major>.yaml
│   ├── events/README.md                # Convention: contracts/events/<domain>/<event>-v<major>.schema.json
│   ├── widget-mount/mount-contract-v1.md  # Global host-to-widget standard (all shop widgets)
│   └── golden-master/README.md         # Convention: contracts/golden-master/<domain>/<contract>/cases.json
├── .ai/                                # Tool-agnostic core (single source of truth; NO .ai/memory/)
│   ├── prompts/{researcher,spec-planner,implementer,adversarial-reviewer}.md
│   ├── playbooks/feature-loop.md       # 4-phase state machine & loop limits
│   └── hooks/{doctor,pre-tool-guard,post-edit-check,gate-core,adapter-stop}.mjs
├── .agents/                            # Google Antigravity adapter + shared skills
│   ├── hooks.json                      # PreToolUse, PostToolUse, Stop
│   ├── agents/{researcher,spec-planner,implementer,adversarial-reviewer}.md
│   └── skills/grill-harness/{SKILL.md,references/gate-mapping.md}
├── .opencode/                          # OpenCode adapter
│   ├── agents/{researcher,spec-planner,implementer,adversarial-reviewer}.md
│   ├── plugins/repo-hooks.ts           # tool.execute.before/after + session.idle
│   └── tsconfig.json
├── .github/
│   ├── CODEOWNERS                      # Enforced by GitHub AND parsed locally by pre-tool-guard.mjs
│   ├── dependabot.yaml                 # npm (for pnpm) + github-actions with cooldowns
│   ├── agents/*.agent.md               # GitHub Copilot thin agent wrappers
│   ├── hooks/{guardrails,review-gate}.json  # Copilot v1 bash/powershell hooks
│   ├── instructions/markdown.instructions.md
│   └── workflows/
│       ├── validate-contracts.yaml     # Zero-.yml, node:test, doctor.mjs + conditional pnpm checks
│       ├── harness-integrity.yaml      # Hub caller (types: opened, synchronize, reopened, labeled, unlabeled)
│       ├── reusable-harness-integrity.yaml
│       ├── reusable-ci-backend.yaml    # Java 25 / Gradle (setup-gradle cache-provider: basic)
│       └── reusable-ci-frontend.yaml   # Node 26 / pnpm / Vite IIFE / Playwright
├── schemas/system-map.schema.json      # JSON Schema Draft 2020-12
├── scripts/
│   ├── import-agent-setup.{ps1,sh}     # Imports verbatim upstream fixes while keeping ADLC overlay
│   ├── sync-hub-assets.{ps1,sh}        # Stamps contracts + .specify + 4 multi-tool folders + contracts.lock.json
│   ├── validate-system-map.mjs         # Schema, path existence, unique IDs, provider-consumer checks
│   ├── validate-golden-master.mjs      # Validates cases.json payloads against OpenAPI 3.1 schemas
│   ├── verify-pr-integrity.mjs         # Profile-aware PR governance engine (hub | backend | frontend)
│   └── mine-harness-inputs.{ps1,sh}    # Extracts non-bot PR comments via gh CLI into tmp/harness-mining/
├── tests/
│   ├── pre-tool-guard.test.mjs         # Zero-dep node:test suite (CODEOWNERS + safety floor)
│   └── verify-pr-integrity.test.mjs    # Zero-dep node:test suite (12 governance scenarios)
└── docs/
    ├── AID.md                          # Complete operating handbook, KPIs, sync matrix, scaling path
    ├── poly-repo.md                    # Standalone single-clone & contract-sync workflow
    ├── glossary.md                     # Ubiquitous language definitions
    ├── adr/{0000-template.md,0001..0010-*.md}
    ├── failures/{README.md,0000-template.md}
    └── harness/{acceptance-record.md,mining-analysis-prompt.md,upstream-agent-setup.md}
```

---

## 3. Operating Model: 4 Roles, 4 Hats & 6-Phase Loop

- **4 Unified Agent Roles** (`.ai/prompts/`, wrapped thinly by `.agents/`, `.github/agents/`, `.opencode/`):
  - **`researcher`** (*read-only*): Code, contract, and ADR scout with `file:line` evidence (`UNVERIFIED` when unknown).
  - **`spec-planner`** (*read-only, no prod code*): Produces disjoint single-repo `WP-x` plans; halts at Human Plan-Gate.
  - **`implementer`** (*scoped edit + shell*): Executes one `WP-x`, verifies honestly via `gate-core.mjs verify`, barred from protected files & suppressions.
  - **`adversarial-reviewer`** (*strictly read-only*): Fresh-session/different-model diff auditor emitting line-1 `VERDICT: APPROVE | REVISE_CODE | REPLAN_ARCHITECTURE` (max **3** `REVISE_CODE` loops, max **1** `REPLAN_ARCHITECTURE` escalation).
- **Interactive Skill:** `/grill-harness` (`.agents/skills/grill-harness/`) — modes `gates`, `triage`, `debloat` (never auto-edits).
- **4 Supervisory Human Hats:** *Domain & Spec Owner*, *System & Architecture Steward*, *Platform & Harness Engineer*, *Verification & Quality Gatekeeper* (details in [docs/AID.md](docs/AID.md)).
- **6-Phase Two-Tier Delivery Loop:** (1) Contract gate in `aid-hub` *(only if cross-repo)* → (2) Sync & repo-local spec + Human Plan-Gate → (3) Scoped `implementer` run → (4) Deterministic verification (`gate-core.mjs` + CI) → (5) Fresh `adversarial-reviewer` + human review → (6) Compounding via `docs/failures/` & Red → Green sabotage proof.

---

## 4. Multi-Tool Core (`.ai/`) & ADLC Hardening

`.ai/` + all 3 thin tool adapters are imported from [`oalich/AID-multi-agent-setup`](https://github.com/oalich/AID-multi-agent-setup) (pinned commit `bf8e60a`, tracked in [docs/harness/upstream-agent-setup.md](docs/harness/upstream-agent-setup.md)) with an explicit **AID/ADLC overlay**:
- **No duplicate `.ai/memory/`:** `.specify/memory/constitution.md`, `specs/`, `contracts/`, `docs/glossary.md`, and `docs/adr/` stay the single source of truth.
- **Dynamic `.github/CODEOWNERS` guard:** `pre-tool-guard.mjs` blocks `.env` access, destructive commands, unverified `git commit`, and writes to any `.github/CODEOWNERS` path (plus a built-in safety floor; explicit override: `AID_ALLOW_PROTECTED_EDITS=1`).
- **Immediate post-edit checks:** `post-edit-check.mjs` flags conflict markers, invalid JSON, YAML tabs, `.yml` extensions, and inline suppressions (`@SuppressWarnings`, `@Disabled`, `eslint-disable`, `@ts-ignore`, `.skip(`, `.only(`, etc.).
- **Diff-hash completion gate:** `gate-core.mjs` binds `verify: PASS` and `review: APPROVE` to the SHA-256 hash of `git status` + `git diff HEAD` + untracked files (`MAX_STOP_BLOCKS = 3`). `adapter-stop.mjs` allows `USER_CANCELED` and `fullyIdle: false`.

---

## 5. Git-Host & Tool Portability Split

| Layer | Files / Folders | Coupling |
| :--- | :--- | :--- |
| **Core (tool- & host-agnostic)** | `AGENTS.md`, `.ai/`, `.specify/`, `specs/`, `contracts/`, `docs/`, `system-map.yaml`, `schemas/`, `scripts/{import-agent-setup,sync-hub-assets,validate-*,verify-pr-integrity}.*`, `tests/` | Works on any Git host (GitHub, GitLab, Azure DevOps, Bitbucket, local Git) and any supported coding tool |
| **GitHub platform layer** | `.github/CODEOWNERS`, `.github/dependabot.yaml`, `.github/workflows/*.yaml`, `scripts/mine-harness-inputs.*` (`gh` CLI) | Requires GitHub *(swappable with equivalent host configs if migrating off GitHub)* |
| **Google Antigravity adapter** | `.agents/hooks.json`, `.agents/agents/*.md` *(plus `.agents/skills/` multi-tool standard)* | Antigravity only |
| **GitHub Copilot adapter** | `.github/agents/*.agent.md`, `.github/hooks/*.json`, `.github/instructions/*.instructions.md` | Copilot only |
| **OpenCode adapter** | `.opencode/agents/*.md`, `.opencode/plugins/repo-hooks.ts`, `.opencode/tsconfig.json` | OpenCode only |

> **Why `CODEOWNERS` stays in `.github/CODEOWNERS`:** GitHub requires it there (or `/CODEOWNERS`, `docs/CODEOWNERS`) for server-side PR review enforcement. Locally, `.ai/hooks/pre-tool-guard.mjs` parses `.github/CODEOWNERS` directly so GitHub and local agents enforce the exact same protected paths.

---

## 6. Runtime Baselines & Hard Constraints

- **Node.js:** **26 Active LTS** (`engines.node >= 26`, CI `node-version: "26"`). *(`.ai/hooks/*.mjs` itself only uses Node 18+ APIs.)*
- **Backend target standard:** Java 25 LTS, Gradle Kotlin DSL (`*.gradle.kts`), `gradle.properties` UTF-8, pinned Spring Boot 4.x, Jackson 3 (`tools.jackson.*`), JSpecify, `@MockitoBean`, RFC 9457 `ProblemDetail`, `src/main` ≤ 400 lines.
- **Frontend widget target standard:** Node 26 LTS, `pnpm` (`--frozen-lockfile`), TypeScript `strict: true` (zero `any`), ESLint 9 (`--max-warnings 0`, ≤ 350 code lines excl. `**/*.test.{ts,tsx}`), `dependency-cruiser`, single-file IIFE, Shadow DOM, `cspNonce?`, `AbortController`, zero bundled fonts, Playwright hostile-CSS smoke.
- **Cross-repo invariants:** English everywhere, zero local Docker, strictly `.yaml` (never `.yml`), no `"latest"` dependencies, `STRICT` provider `200 OK` / **Tolerant Reader** consumer `200 OK`.

---

## 7. Quick Local Commands (Zero Docker)

```powershell
# Preflight check for multi-tool hooks & configs
node .ai/hooks/doctor.mjs

# Run zero-dependency governance & hook unit tests (19/19)
node --test tests/verify-pr-integrity.test.mjs tests/pre-tool-guard.test.mjs

# Re-import verbatim upstream fixes from install/aid-multi-agent-setup (preserves ADLC overlay)
pwsh -File scripts/import-agent-setup.ps1

# Sync canonical assets (+ optional domain contracts) into a service or widget repo
pwsh -File scripts/sync-hub-assets.ps1 -Target ..\my-service -Domain orders -Profile backend -ContractTag contracts-v1.0.0

# Once pnpm is installed (generates pnpm-lock.yaml and runs Redocly/Ajv checks)
pnpm install
pnpm run verify:contracts
```

> **Pending bootstrap note:** `pnpm-lock.yaml` and `packageManager` in `package.json` are not committed yet—`validate-contracts.yaml` automatically enables `pnpm`/Ajv/Redocly steps as soon as `pnpm-lock.yaml` exists.

---

## 8. PR Labels & Governance

- `spec-change` — cross-repo capability specs, contracts, Golden-Master oracles, constitution, glossary
- `harness-change` — `.ai/`, `.agents/`, `.github/`, `.opencode/`, `scripts/`, `schemas/`
- `dependency-change` — manual/agent edits to `package.json`, `pnpm-lock.yaml`, or `gradle/libs.versions.toml` (outside `dependabot[bot]`)
- `contract-sync` — authorized contract lock sync alongside `src/` in product repos
- `allow-suppression` — explicit human exception for an inline linter/test suppression

---

## 9. Further Documentation

- [docs/AID.md](docs/AID.md) — full operating handbook, 4-layer harness, KPIs, file sync matrix & scaling path
- [docs/poly-repo.md](docs/poly-repo.md) — standalone single-clone & deadlock-free contract-sync workflow
- [docs/adr/](docs/adr/) — settled architectural decisions (`ADR-0001` through `ADR-0010`)
- [docs/glossary.md](docs/glossary.md) — ubiquitous domain language
- [docs/harness/acceptance-record.md](docs/harness/acceptance-record.md) — empirical Go/No-Go checklist (`A1`–`A4`, `S1`–`S9`, `E1`–`E3`)
- [docs/harness/upstream-agent-setup.md](docs/harness/upstream-agent-setup.md) — upstream provenance & ADLC overlay
- [docs/failures/README.md](docs/failures/README.md) — compounding failure log & Red → Green closure rule
