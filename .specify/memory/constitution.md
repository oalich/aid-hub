# AID Enterprise Constitution (Single Source of Truth)

> Canonical baseline owned by `aid-hub` and synced into every shop backend service and frontend widget repository via `sync-hub-assets`. Keep curated under **80 lines**—move machine-enforceable style/boundary rules into build/lint/CI gates, not prose.

## 1. Operating Model (AID / Enterprise ADLC)
- **Specs & Harnesses Lead:** Versioned specs, cross-repo contracts, and Golden-Master oracles are the source of truth before production code is generated.
- **AI Writes Code; Humans Govern Truth:** Coding agents implement and repair code under deterministic gates. Engineers strengthen specs, contracts, reference slices, or harnesses when results fall short rather than quietly patching code by hand.
- **English Everywhere:** All docs, specs, ADRs, prompts, code, comments, error messages, scripts, and tests use clear technical English.
- **Standalone Git Repos:** Every service and widget repository must clone, specify, build, and verify 100% standalone—Git is the sole synchronization boundary across developer laptops.

## 2. Polyrepo Boundaries & Contracts
- **Hub vs. Product Repos:** `aid-hub` holds **zero production code** and **zero repo-internal task lists**. It owns enterprise standards, Standing NFRs, cross-repo capability briefs (`specs/capabilities/<domain>/`), shared wire contracts (`contracts/`), canonical `.ai/` + tool adapters, and reusable CI.
- **Contract-First Cross-Repo Changes:** Any breaking or shared API, event, or widget-mount change merges and tags in `aid-hub` **first**; product repos sync the tagged contract into `contracts.lock.json` (SHA-256 verified) before coding.
- **Independent Deployability:** Providers validate `200 OK` payloads strictly (`STRICT`). Consumers apply **Tolerant Reader** parsing (ignore additive unknown fields) for safe N/N-1 deploys.

## 3. Approved Stack Baselines (Explicitly Pinned, Never `"latest"`)
- **Backend Microservices:** Java 25 LTS toolchain (no preview features), Gradle Kotlin DSL (`*.gradle.kts`), `gradle.properties` forcing UTF-8, pinned Spring Boot 4.x (`gradle/libs.versions.toml`), Jackson 3 (`tools.jackson.*` / `JsonMapper`; forbid `com.fasterxml.jackson.*`), JSpecify nullability, `RestClient`/`@HttpExchange`, `@MockitoBean`, RFC 9457 `ProblemDetail` for HTTP errors.
- **Frontend Widgets:** Node `>= 22` LTS, `pnpm` (`--frozen-lockfile`), TypeScript `strict: true` (zero `any`), ESLint 9+ Flat Config (`--max-warnings 0`), `dependency-cruiser`, single-file IIFE bundle, Shadow DOM isolation, zero bundled fonts, ShadowRoot modal portals, `cspNonce` fallback support, `AbortController` cleanup on unmount.
- **Governance Formatting:** Strictly `.yaml` file extension (never `.yml`).

## 4. Architecture & Verification Invariants
- **Clean Layer Isolation:** Backend `domain/` stays 100% framework-free (zero Spring or Jackson imports); `api` never accesses `infrastructure` directly; constructor injection only. Frontend `src/api/` stays isolated from `src/features/` and `src/widget/`; cross-feature imports go through `index.ts`.
- **Zero Local Docker:** Local build, architecture, unit/slice, contract, bundle, PR-integrity, and Playwright smoke loops run completely without Docker in under 2 minutes. Container-dependent tests carry `@Tag("integration")` (CI-only).
- **Protected Oracles & Anti-Tampering:** Agents must never weaken tests, modify protected `cases.json` / `contracts.lock.json` / dependency manifests / harness configs, or add inline suppressions (`@SuppressWarnings`, `@Disabled`, `eslint-disable`, `@ts-ignore`, `.skip(`, `.only(`).
- **Secrets & Security:** Never read, print, commit, or log secrets, tokens, PII, or `.env` files (`.env.example`/`.sample`/`.template` only). Validate all external input at system boundaries.

## 5. Curation Rule (Anti-Bloat)
- Add a line here only when it is a durable, cross-repo invariant that cannot live solely inside an automated gate.
- Reject non-goals and retired legacy behaviors into each repo's `docs/specs/01-non-goals.md` rather than cluttering this constitution.
- Record systemic gate escapes and manual production code exceptions in `docs/failures/` and close them with a deterministic gate plus Red -> Green sabotage proof.
