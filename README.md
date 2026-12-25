# `aid-hub` — Shop AI-Native Development (AID) Central Hub

Central repository for our shop's **AID (AI-Native Development)** operating model (**Enterprise ADLC**). It coordinates multiple shop domains while every backend microservice and frontend widget lives in its own independent Git repository.

## What Belongs in `aid-hub`
- **Enterprise Constitution & Templates:** `.specify/memory/constitution.md` and `.specify/templates/`
- **Standing NFR Specs:** `specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`
- **Cross-Repo Capability Specs:** `specs/capabilities/<domain>/NNN-<slug>/` (*WHAT & WHY* only)
- **Cross-Repo Wire Contracts & Oracles:** `contracts/{openapi,events,golden-master}/<domain>/` and global `contracts/widget-mount/`
- **System Map, Schemas & Glossary:** `system-map.yaml`, `schemas/system-map.schema.json`, and `docs/glossary.md`
- **Handbook, ADRs & Governance Logs:** `docs/AID.md`, `docs/poly-repo.md`, `docs/adr/`, `docs/failures/`, `docs/harness/`
- **Multi-Tool Agent Core & Adapters:** `.ai/` (single source of truth, **no `.ai/memory/`**), `.agents/` (Antigravity + `/grill-harness`), `.github/{agents,hooks,instructions}/` (Copilot), `.opencode/` (OpenCode)
- **Governance Scripts & Unit Tests:** `scripts/` (`import-agent-setup`, `sync-hub-assets`, `validate-system-map`, `validate-golden-master`, `verify-pr-integrity`, `mine-harness-inputs`) and `tests/`
- **GitHub Hosting & Reusable CI:** `.github/CODEOWNERS`, `.github/dependabot.yaml`, `.github/workflows/*.yaml`

> **Zero Production Code:** Product code, service/widget-internal `specs/`, `docs/reference-slices.md`, and expandable domain harness tests live inside each service and widget repository—never here.

## Git-Host & Tool Portability Split
| Layer | Files / Folders | Coupling |
| :--- | :--- | :--- |
| **Core (tool- & host-agnostic)** | `AGENTS.md`, `.ai/`, `.specify/`, `specs/`, `contracts/`, `docs/`, `system-map.yaml`, `schemas/`, `scripts/{import-agent-setup,sync-hub-assets,validate-*,verify-pr-integrity}.*`, `tests/` | Works on any Git host (GitHub, GitLab, Azure DevOps, Bitbucket, local Git) and any supported coding tool |
| **GitHub platform layer** | `.github/CODEOWNERS`, `.github/dependabot.yaml`, `.github/workflows/*.yaml`, `scripts/mine-harness-inputs.*` (`gh` CLI) | Requires GitHub (replaceable with equivalent host configs if migrating off GitHub) |
| **Google Antigravity adapter** | `.agents/hooks.json`, `.agents/agents/*.md` | Antigravity only *(skill format in `.agents/skills/` is multi-tool)* |
| **GitHub Copilot adapter** | `.github/agents/*.agent.md`, `.github/hooks/*.json`, `.github/instructions/*.instructions.md` | Copilot only |
| **OpenCode adapter** | `.opencode/agents/*.md`, `.opencode/plugins/repo-hooks.ts`, `.opencode/tsconfig.json` | OpenCode only |

> **Why `CODEOWNERS` stays in `.github/CODEOWNERS`:** GitHub requires it there (or `/CODEOWNERS`, `docs/CODEOWNERS`) for server-side PR review rules. Locally, `.ai/hooks/pre-tool-guard.mjs` **parses `.github/CODEOWNERS` directly** (merged with a built-in safety floor) so both GitHub and local agents enforce the exact same protected paths.

## Quick Local Commands (No Docker)
```powershell
# Preflight check for multi-tool hooks & configs
node .ai/hooks/doctor.mjs

# Run zero-dependency governance & hook unit tests
node --test tests/verify-pr-integrity.test.mjs tests/pre-tool-guard.test.mjs

# Re-import verbatim upstream fixes from install/aid-multi-agent-setup (preserves ADLC overlay)
pwsh -File scripts/import-agent-setup.ps1
```

## PR Labels
- `spec-change` — cross-repo capability specs, contracts, Golden-Master oracles, constitution, glossary
- `harness-change` — `.ai/`, `.agents/`, `.github/`, `.opencode/`, `scripts/`, `schemas/`
- `dependency-change` — manual/agent edits to `package.json` or `pnpm-lock.yaml` (outside `dependabot[bot]`)
- `contract-sync` — authorized contract lock sync in product repos
- `allow-suppression` — explicit human exception for an inline linter/test suppression
