# AGENTS.md — `aid-hub` Orchestrator & Navigation Card

Entry point for all AI coding tools in **`aid-hub`** (**Google Antigravity**, **GitHub Copilot**, **OpenCode**).

## Hub Boundaries (Hard Rules)
- **`aid-hub` owns zero production code** and **zero service/widget-internal implementation tasks**.
- Store cross-repo truth only: enterprise standards, capability briefs (`specs/capabilities/<domain>/`), wire contracts (`contracts/`), `.ai/` multi-tool core + adapters, and reusable CI.
- Strictly `.yaml` (never `.yml`), English everywhere, zero local Docker, no `.ai/memory/` store.

## Key Locations
- **Constitution:** `.specify/memory/constitution.md` (single source of truth, < 80 lines)
- **Topology & Glossary:** `system-map.yaml`, `docs/glossary.md`
- **Standing NFRs:** `specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`
- **Cross-Repo Contracts & Capabilities:** `contracts/{openapi,events,widget-mount,golden-master}/`, `specs/capabilities/`
- **Multi-Tool Core & Playbook:** `.ai/prompts/{researcher,spec-planner,implementer,adversarial-reviewer}.md`, `.ai/playbooks/feature-loop.md`
- **Tool Adapters:** `.agents/` (Antigravity), `.github/{agents,hooks}/` (Copilot), `.opencode/` (OpenCode)
- **Hooks & Scripts:** `.ai/hooks/{doctor,pre-tool-guard,post-edit-check,gate-core,adapter-stop}.mjs`, `scripts/`

## Orchestrator Workflow
1. Read `.specify/memory/constitution.md` before non-trivial tasks.
2. Trivial questions/edits: handle directly. Non-trivial changes: follow `.ai/playbooks/feature-loop.md` (`researcher` → `spec-planner` → Human Plan-Gate → `implementer` → `adversarial-reviewer`).
3. **Hard limits:** max **3** `REVISE_CODE` loops; max **1** `REPLAN_ARCHITECTURE` escalation. Report open conflicts if hit.
4. **Never** read, print, or commit `.env` files, secrets, or tokens; never run destructive commands without approval.

## Preflight & Verification Gate
- Preflight check: `node .ai/hooks/doctor.mjs`
- Final verification: `node .ai/hooks/gate-core.mjs verify -- <non-watch-command>`
- Record review verdict (if no `SubagentStop` hook captured it): `node .ai/hooks/gate-core.mjs review APPROVE`
- Completion check (must exit `0`): `node .ai/hooks/gate-core.mjs check`
