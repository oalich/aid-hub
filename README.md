# `aid-hub` — Shop AI-Native Development (AID) Central Hub

Central repository for our shop's **AID (AI-Native Development)** operating model (**Enterprise ADLC**). It coordinates multiple shop domains while every backend microservice and frontend widget lives in its own independent Git repository.

## What Belongs Here
- **Enterprise Constitution & Templates:** `.specify/memory/constitution.md` and `.specify/templates/`
- **Standing NFR Specs:** `specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`
- **Cross-Repo Capability Specs:** `specs/capabilities/<domain>/NNN-<slug>/` (*WHAT & WHY* only)
- **Cross-Repo Wire Contracts & Oracles:** `contracts/{openapi,events,golden-master}/<domain>/` and global `contracts/widget-mount/`
- **System Map & Glossary:** `system-map.yaml` and `docs/glossary.md`
- **Multi-Tool Agent Core & Adapters:** `.ai/` (single source of truth, **no `.ai/memory/`**), `.agents/` (Antigravity + `/grill-harness`), `.github/{agents,hooks}/` (Copilot), `.opencode/` (OpenCode)
- **Governance Scripts & Reusable CI:** `scripts/` (`import-agent-setup`, `sync-hub-assets`, validators, PR integrity engine) and `.github/workflows/`

> **Zero Production Code:** Product code, service/widget-internal `specs/`, `docs/reference-slices.md`, and expandable domain harness tests live inside each service and widget repository—never here.

## Quick Local Commands (No Docker)
```powershell
# Preflight check for multi-tool hooks & configs
node .ai/hooks/doctor.mjs

# Re-import verbatim upstream fixes from install/aid-multi-agent-setup (preserves ADLC overlay)
pwsh -File scripts/import-agent-setup.ps1
```

## PR Labels
- `spec-change` — cross-repo capability specs, contracts, Golden-Master oracles, constitution, glossary
- `harness-change` — `.ai/`, `.agents/`, `.github/`, `.opencode/`, `scripts/`, `schemas/`
- `dependency-change` — manual/agent edits to `package.json` or `pnpm-lock.yaml` (outside `dependabot[bot]`)
- `contract-sync` — authorized contract lock sync in product repos
- `allow-suppression` — explicit human exception for an inline linter/test suppression
