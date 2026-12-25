# Polyrepo Architecture & Multi-Laptop Git Workflow

Every shop backend microservice and frontend micro-frontend widget lives in its **own independent Git repository**. `aid-hub` coordinates cross-repo truth and shared AID platform assets—it never hosts product code.

## 1. Standalone Single-Clone Guarantee
Every developer works on their own laptop with their own AI credits and preferred tool (Antigravity, VS Code, IntelliJ IDEA, OpenCode). Because **Git is the sole shared state**:
- Every product repository contains its own pinned `contracts.lock.json`, synced contracts, Golden-Master `cases.json`, `.specify/` baseline, `docs/glossary.md`, Standing NFR snapshot, and all four multi-tool folders (`.ai/`, `.agents/`, `.github/{agents,hooks}/`, `.opencode/`).
- No product repository may depend on `../aid-hub` existing on disk at build, test, or agent runtime.

## 2. Multi-Domain Namespacing Inside `aid-hub`
```text
specs/capabilities/<domain>/NNN-<capability-slug>/capability-spec.md
contracts/openapi/<domain>/<service>-v<major>.yaml
contracts/events/<domain>/<event>-v<major>.schema.json
contracts/golden-master/<domain>/<contract-slug>/cases.json
```
Global shop standards live outside `<domain>/`:
- `specs/standards/{backend-service-nfr,frontend-widget-nfr}.md`
- `contracts/widget-mount/mount-contract-v1.md`

## 3. Contract Evolution & Deadlock-Free Sync Flow
1. **Change contract in `aid-hub`** via a `spec-change` PR (validated by Redocly + `validate-system-map.mjs` + `validate-golden-master.mjs`).
2. **Merge & tag** a contract release (e.g., `contracts-v1.0.0`, `contracts-v1.1.0`).
3. **Sync into provider & consumer repos** using:
   - PowerShell: `pwsh ../aid-hub/scripts/sync-hub-assets.ps1 -Target <repo> -Domain <domain> -Profile backend|frontend -ContractTag contracts-v1.1.0`
   - Bash: `../aid-hub/scripts/sync-hub-assets.sh --target <repo> --domain <domain> --profile backend|frontend --contract-tag contracts-v1.1.0`
4. **Deadlock-free PR integrity:** A product-repo feature PR may update `contracts.lock.json`, synced contracts, and `cases.json` alongside `src/` **only when** SHA-256 checksums match the verified contract release (or the PR carries the human-approved `contract-sync` label). Ad-hoc edits to `cases.json` are blocked locally by `pre-tool-guard.mjs` and in CI by `verify-pr-integrity.mjs`.
5. **Safe independent deployments (N / N-1):**
   - Backend providers enforce **`STRICT`** matching on `200 OK` responses (no undeclared fields).
   - Frontend/service consumers apply **Tolerant Reader** parsing (ignore additive unknown fields on `200 OK` responses) so backend and widget repos deploy on independent cadences.

## 4. Upstream `AID-multi-agent-setup` Refresh Cycle
- Keep `install/aid-multi-agent-setup/` unmodified as the upstream snapshot.
- Pull generic bug fixes into `aid-hub/` via `scripts/import-agent-setup.{ps1,sh}` (preserves `[KEEP-OVERLAY]` files).
- Propagate the updated hardened files from `aid-hub/` into product repos via `scripts/sync-hub-assets.{ps1,sh}`.
