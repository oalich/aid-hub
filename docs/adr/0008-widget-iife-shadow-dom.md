# ADR-0008: IIFE Widget Packaging, Shadow DOM, CSP & Zero Bundled Fonts

- **Status:** `Accepted`
- **Date:** `2026-12-25`
- **Owners:** `@org/arch-stewards`, `@org/platform-engineers`

## Context
Embedded shop micro-frontend widgets share host pages with conflicting global CSS, strict CSP headers, and host-owned typography.

## Decision
Package widgets as single-file IIFE bundles (`cssCodeSplit: false`, `assetsInlineLimit: 0`, `inlineDynamicImports: true`, `process.env.NODE_ENV` defined). Inject `?inline` CSS via `adoptedStyleSheets` with `<style>` fallback supporting optional `cspNonce`. Reset `:host { all: initial; font-family: inherit; }`, render all overlays inside the ShadowRoot via `PortalProvider`, abort in-flight requests on unmount, and forbid bundled fonts in 3 layers (Vite `forbidBundledFonts` → `check-widget-bundle.mjs` → Playwright hostile-CSS smoke test).

## Rationale & Concrete Consequences
Predictable visual isolation, zero font leakage, and safe multi-instance mounting across host shells.
