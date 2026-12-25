# Standing NFR Specification — Frontend Micro-Frontend Widgets

- **ID:** `NFR-FE-001`
- **Applies To:** Every shop frontend micro-frontend widget (Node 26 LTS, `pnpm`, TypeScript `strict`, React, Vite IIFE)
- **Status:** `Active Baseline`
- **Owner:** `@org/arch-stewards` & `@org/platform-engineers`

> Every requirement below maps to a deterministic harness gate wherever machine-enforceable. Do not duplicate these rules as prose inside widget `AGENTS.md` files.

| ID | Category | Requirement | Enforcing Gate / Harness |
| :--- | :--- | :--- | :--- |
| **FE-01** | Toolchain & Lockfile | Node 26 Active LTS (`engines.node >= 26`), pinned `pnpm` (`packageManager`), `--frozen-lockfile` in CI, zero unpinned `latest` deps. | `package.json`, `reusable-ci-frontend.yaml`, `verify-pr-integrity.mjs` |
| **FE-02** | Type Safety & Lint | TypeScript `strict: true` (zero `any`), ESLint 9+ Flat Config (`--max-warnings 0`, `import type`), code files in `src/**/*.{ts,tsx}` ≤ **350 code lines** (blank/comment lines and `**/*.test.{ts,tsx}` excluded). | `typecheck`, `eslint . --max-warnings 0` |
| **FE-03** | Module Boundaries | Zero circular dependencies; `src/api/` never imports `src/features/` or `src/widget/`; cross-feature imports go strictly through feature `index.ts`. | `dependency-cruiser` (`.dependency-cruiser.cjs`) |
| **FE-04** | Single-File IIFE Bundle | Emit a single self-contained IIFE bundle (`cssCodeSplit: false`, `assetsInlineLimit: 0`, `inlineDynamicImports: true`, `process.env.NODE_ENV` defined) with zero accidental ESM `export` statements in `dist/`. | `vite.config.ts`, `scripts/check-widget-bundle.mjs` |
| **FE-05** | Shadow DOM Isolation | Mount inside ShadowRoot; inject `?inline` CSS via `adoptedStyleSheets` with `<style>` fallback (applying optional `cspNonce`); `:host { all: initial; display: block; box-sizing: border-box; font-family: inherit; color: inherit; }`. Zero styles injected into `document.head`. | `mountWidget.test.ts`, Playwright hostile-CSS smoke test |
| **FE-06** | Portal Containment | All modals, dialogs, popovers, and tooltips render strictly inside the ShadowRoot via `createPortal(..., usePortalContainer())`—never into `document.body`. | `mountWidget.test.ts`, Playwright smoke test |
| **FE-07** | Zero Bundled Fonts | Widgets inherit host typography and bundle **zero** webfont files (`.woff`/`.woff2`/`.ttf`/`.otf`/`.eot`), font data URIs, or `@font-face` rules; `document.fonts.size === 0` and zero font network requests. | Vite `forbidBundledFonts()`, `check-widget-bundle.mjs`, Playwright smoke |
| **FE-08** | Tolerant Reader & Error Handling | Send `Accept: application/json, application/problem+json`. Strip `; charset=utf-8` when parsing `Content-Type`. Ignore additive unknown fields on `200 OK` responses (N/N-1 safety), parse RFC 9457 `ProblemDetail` (`PARTIAL`), and fall back safely on non-JSON gateway errors (`502`). | Vitest Golden-Master contract runner |
| **FE-09** | Lifecycle & Cleanup | Multi-instance safe `mountWidget(hostElement, config)` returning idempotent `{ unmount() }`. Pass `AbortSignal` to in-flight HTTP calls and abort on unmount. | `mountWidget.test.ts`, Playwright unmount/remount smoke |
| **FE-10** | Accessibility & Security | Keyboard-operable modals (`Escape` close, focus handling), proper ARIA attributes, zero inline scripts/secrets, no `.env` files in Git. | `adversarial-reviewer`, Playwright checks, `.ai/hooks/` |
| **FE-11** | Anti-Suppression | No inline suppressions (`eslint-disable`, `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`, `.skip(`, `.only(`) on added diff lines without `allow-suppression`. | `post-edit-check.mjs`, `verify-pr-integrity.mjs` |
