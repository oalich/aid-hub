# OpenAPI HTTP Contracts (`contracts/openapi/`)

Stores versioned **OpenAPI 3.1.0** HTTP contracts shared between shop backend providers and frontend widget / service consumers.

## Directory Convention (Multi-Domain Namespacing)

```text
contracts/openapi/<domain>/<service>-v<major>.yaml
```

Example:
```text
contracts/openapi/orders/order-status-v1.yaml
```

## Rules
- **Strictly `.yaml`** (never `.yml`).
- **Success schemas (`2xx`):** Set `additionalProperties: false` so providers cannot leak undeclared fields (`STRICT` verification). Consumers remain Tolerant Readers (ignoring additive unknown fields on N+1 upgrades).
- **Error schemas (`4xx`/`5xx`):** Use RFC 9457 `ProblemDetail` (`application/problem+json`, `additionalProperties: true` for forward-compatible extension members such as `instance` or `traceId`).
- **Examples:** Never place invalid request payloads inside `requestBody.examples`.
- **Versioning:** Merge and tag (`contracts-vX.Y.Z`) in `aid-hub` via a `spec-change` PR before syncing into consumer or provider repos via `sync-hub-assets`.
- **Cross-check:** Every OpenAPI contract with a wire oracle must pass `validate-golden-master.mjs` so `cases.json` payloads conform to the declared schemas.
