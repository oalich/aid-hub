# Upstream Agent Setup Provenance (`AID-multi-agent-setup`)

Tracks the imported upstream multi-tool core and the explicit **AID/ADLC overlay** applied inside `aid-hub/`.

## Upstream Source
- **Repository:** `https://github.com/oalich/AID-multi-agent-setup`
- **Pinned Commit:** `bf8e60a616100c6d847efa932dbe553d078d17a5` (`bf8e60a`)
- **Commit Subject:** `fix(copilot): align review-gate.json to v1 bash/powershell hook schema`
- **Local Snapshot:** `../install/aid-multi-agent-setup/` (kept unmodified)
- **Import Script:** `scripts/import-agent-setup.ps1` / `scripts/import-agent-setup.sh`

## Verbatim Files (Copied Unmodified from Upstream)
- `.ai/hooks/adapter-stop.mjs` *(includes Antigravity `terminationReason !== "NO_TOOL_CALL"`, `fullyIdle === false`, and null-stdin guards)*
- `.ai/hooks/gate-core.mjs` *(diff-hash bound `verify: PASS` + `review: APPROVE`, `MAX_STOP_BLOCKS = 3`, `.env` leak guard)*
- `.agents/hooks.json`
- `.github/hooks/guardrails.json`
- `.github/hooks/review-gate.json` *(v1 `bash`/`powershell` schema)*
- `.opencode/plugins/repo-hooks.ts`
- `.opencode/tsconfig.json`

## Excluded by AID/ADLC Policy
- `.git/` and `.ai/.state/` (runtime state is gitignored)
- `.ai/memory/` (`.specify/memory/constitution.md`, `specs/`, `contracts/`, `docs/glossary.md`, and `docs/adr/` are the single human-governed source of truth)

## AID/ADLC Overlay Applied on Top of Upstream
1. **Unified 4-Role Roster:** Renamed `planner` → `spec-planner`, `developer` → `implementer`, `reviewer` → `adversarial-reviewer` (kept `researcher`) across `.ai/prompts/`, `.agents/agents/`, `.github/agents/`, and `.opencode/agents/`. (`adapter-stop.mjs` already matches `agentName.includes("reviewer")`.)
2. **Governance References:** Replaced `.ai/memory/MEMORY.md` / `.ai/memory/decisions/` references across prompts, `.ai/playbooks/feature-loop.md`, `.ai/hooks/doctor.mjs`, and `AGENTS.md` with `.specify/memory/constitution.md`, `specs/`, `contracts.lock.json`, `docs/glossary.md`, `docs/reference-slices.md`, and `docs/adr/`.
3. **Hardened `.ai/hooks/pre-tool-guard.mjs`:** Dynamically parses `.github/CODEOWNERS` (or `/CODEOWNERS`, `docs/CODEOWNERS`) so local agents enforce the exact same protected paths as GitHub server-side reviews, combined with a built-in safety floor (`contracts.lock.json`, `contracts/**`, `**/golden-master/**/cases.json`, `libs.versions.toml`, `harness.gradle.kts`, `**/arch/**`, `.ai/hooks/**`, `.agents/hooks.json`, `.github/CODEOWNERS`, `.github/hooks/**`, `.github/workflows/**`, `.opencode/plugins/**`). Explicit override: `AID_ALLOW_PROTECTED_EDITS=1`.
4. **Hardened `.ai/hooks/post-edit-check.mjs`:** Added immediate checks forbidding `.yml` file extensions (strictly `.yaml`) and inline suppressions on code/test files (`@SuppressWarnings`, `@Disabled`, `@Ignore`, `CHECKSTYLE:OFF`, `spotless:off`, `FreezingArchRule`, `eslint-disable`, `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`, `.skip(`, `.only(`).
5. **Hardened `.ai/hooks/doctor.mjs`:** Validates `.specify/memory/constitution.md` and the 4 unified prompts instead of `.ai/memory/MEMORY.md`.

## Re-Importing Upstream Updates
Run `pwsh -File scripts/import-agent-setup.ps1` (or `./scripts/import-agent-setup.sh`) to refresh verbatim files without overwriting overlay-managed files. Review `git diff` and re-run `node .ai/hooks/doctor.mjs` afterward.
