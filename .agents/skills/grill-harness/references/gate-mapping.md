# Gate-over-Prose Mapping Reference

Use this decision matrix during `/grill-harness gates` to select the strongest deterministic enforcement layer.

| Failure Class | Strongest Enforcement Layer | Avoid |
| :--- | :--- | :--- |
| Secret / `.env` read, write, or commit | `.ai/hooks/pre-tool-guard.mjs` + `gate-core.mjs` (`strictSecrets`) | Reminder prose in `AGENTS.md` |
| Agent editing locked contracts, oracles, deps, or hooks | `.ai/hooks/pre-tool-guard.mjs` (local) + `verify-pr-integrity.mjs` + `CODEOWNERS` (CI) | Asking agents politely "do not touch" |
| Inline suppressions (`@SuppressWarnings`, `eslint-disable`, `.skip(`) | `.ai/hooks/post-edit-check.mjs` (immediate) + `verify-pr-integrity.mjs` (PR diff) | Manual review comments |
| Forbidden `.yml` file extension | `.ai/hooks/post-edit-check.mjs` + `validate-contracts.yaml` | Style guide bullet |
| Backend layer leak / Jackson 2 / field `@Autowired` | ArchUnit `ArchitectureTest` (`@Tag("arch")`) with `.because(...)` | Code review checklist |
| Backend file bloat (`src/main`) | Gradle `checkFileSizes` (≤ 400 lines; `src/test` unrestricted) | Prose warning |
| Frontend module cycle / cross-feature internal import | `dependency-cruiser` (`.dependency-cruiser.cjs`) | Prose diagram |
| Frontend `any` / missing `import type` / file bloat | TypeScript `strict: true` + ESLint 9 (`--max-warnings 0`, ≤ 350 code lines excl. tests) | Prose rule |
| Bundled fonts / broken IIFE / ESM export leak | Vite `forbidBundledFonts()` + `scripts/check-widget-bundle.mjs` | Manual bundle inspection |
| Host CSS leak / portal to `document.body` / CSP nonce issue | Vitest `mountWidget.test.ts` + Playwright hostile-CSS Chromium smoke | Unit mocking alone |
| Provider/consumer API drift | `validate-golden-master.mjs` (OpenAPI ↔ `cases.json`) + `MockMvc` `STRICT` + widget Tolerant Reader | Separate unlinked mocks |
| Unverified or unreviewed commit / completion | `.ai/hooks/gate-core.mjs` diff-hash bound `verify: PASS` + `review: APPROVE` | Trusting agent summaries |
| Business logic / edge case / domain invariant | Repo-local Domain Harness unit/contract tests (`specs/NNN-<slug>/`) | Generic prompt wording |
