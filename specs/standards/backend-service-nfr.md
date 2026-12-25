# Standing NFR Specification — Backend Microservices

- **ID:** `NFR-BE-001`
- **Applies To:** Every shop backend microservice (Java 25 / Gradle Kotlin DSL / Spring Boot 4.x)
- **Status:** `Active Baseline`
- **Owner:** `@org/arch-stewards` & `@org/platform-engineers`

> Every requirement below maps to a deterministic harness gate wherever machine-enforceable. Do not duplicate these rules as prose inside service `AGENTS.md` files.

| ID | Category | Requirement | Enforcing Gate / Harness |
| :--- | :--- | :--- | :--- |
| **BE-01** | Runtime & Build | Java 25 LTS toolchain (no preview features), Gradle Kotlin DSL (`*.gradle.kts`), `gradle.properties` forcing UTF-8 (`-Dfile.encoding=UTF-8`) and JDK 25 formatter compatibility. | `build.gradle.kts`, `gradle.properties`, CI Java 25 |
| **BE-02** | Dependency Pinning | All dependency and plugin versions explicitly pinned in `gradle/libs.versions.toml` (no `latest` or `+`). Manual/agent changes require `dependency-change` + `CODEOWNERS`. | `verify-pr-integrity.mjs`, `CODEOWNERS`, Dependabot |
| **BE-03** | JSON & Nullability | Jackson 3 (`tools.jackson.*` and `JsonMapper`) only; forbid `com.fasterxml.jackson.*`. Use JSpecify (`org.jspecify.annotations.*`) for nullability. | ArchUnit `ArchitectureTest` |
| **BE-04** | Hexagonal Isolation | `domain/` has zero Spring, Jackson, `api`, `application`, or `infrastructure` imports. `api` never accesses `infrastructure` directly. Constructor injection only (no field `@Autowired`). | ArchUnit `ArchitectureTest` (`@Tag("arch")`) |
| **BE-05** | HTTP Client & Test Doubles | Use `RestClient` / `@HttpExchange` (no `RestTemplate`) and `@MockitoBean` (no `@MockBean`). | ArchUnit / compiler / code review |
| **BE-06** | Error Contract (RFC 9457) | All HTTP `4xx`/`5xx` API errors return `application/problem+json` conforming to RFC 9457 (`type` URI, English `title`, `status`, non-empty `detail`). | OpenAPI schema + Golden-Master `cases.json` (`MockMvc`) |
| **BE-07** | Provider Strictness | `200 OK` responses conform strictly (`STRICT` mode, no undeclared extra fields). Decode MockMvc responses in `UTF-8` and compare decimals scale-independently (`BigDecimal`). | `OrderStatusGoldenMasterContractTest` / contract runner |
| **BE-08** | Zero Local Docker | `./gradlew harnessCheck` (Spotless, `checkFileSizes`, `archTest`, `fastTest`) runs locally without Docker in under 2 minutes. Container tests use `@Tag("integration")` (CI-only). | `gradle/harness.gradle.kts`, `reusable-ci-backend.yaml` |
| **BE-09** | Formatting & Cohesion | Deterministic Spotless formatting; compiler flags `-Xlint:all,-serial`; production files in `src/main` ≤ **400 lines** (`src/test` unrestricted for deep domain harness suites). | `spotlessCheck`, `checkFileSizes` |
| **BE-10** | Security & Secrets | Validate all request inputs at the controller boundary (`@Valid`); never log secrets, tokens, or unmasked PII; no `.env` files in Git. | `.ai/hooks/pre-tool-guard.mjs`, `gate-core.mjs`, `adversarial-reviewer` |
| **BE-11** | Anti-Suppression | No inline suppressions (`@SuppressWarnings`, `@Disabled`, `@Ignore`, `CHECKSTYLE:OFF`, `spotless:off`, `FreezingArchRule`) on added diff lines without `allow-suppression`. | `post-edit-check.mjs`, `verify-pr-integrity.mjs` |
