# Golden-Master Wire Oracles (`contracts/golden-master/`)

Stores executable, language-neutral HTTP wire test cases shared between backend providers (`@WebMvcTest`/MockMvc) and frontend consumers (Vitest `fetchImpl` + Playwright mock server).

## Directory Convention (Multi-Domain Namespacing)

```text
contracts/golden-master/<domain>/<contract-slug>/cases.json
```

Example:
```text
contracts/golden-master/orders/order-status/cases.json
```

## File Structure (`schemaVersion: 1`)

```json
{
  "schemaVersion": 1,
  "contractId": "order-status-api-v1",
  "contractTag": "contracts-v1.0.0",
  "cases": [
    {
      "id": "GM-001",
      "description": "Retrieve an existing confirmed order",
      "stubScenario": "EXISTING_CONFIRMED_ORDER",
      "request": {
        "method": "GET",
        "path": "/api/v1/orders/ORD-10001",
        "headers": { "Accept": "application/json, application/problem+json" },
        "body": null
      },
      "expectedResponse": {
        "status": 200,
        "contentType": "application/json",
        "matchMode": "STRICT",
        "body": { "...": "..." }
      }
    }
  ]
}
```

## Match Modes & Placeholders
- **`STRICT`** (required on provider `200 OK` responses): Exact key set and values (scale-independent decimal comparison via `BigDecimal` on the backend; consumer contract runners additionally verify Tolerant Reader behavior by injecting an unknown field on `200 OK`).
- **`PARTIAL`** (used on RFC 9457 `4xx`/`5xx` error responses): Asserts declared fields while allowing extension fields (e.g., `instance`, `traceId`).
- Supported placeholders:
  - `"{{ANY_UUID}}"` — canonical RFC 4122/9562 UUID string
  - `"{{ANY_ISO_TIMESTAMP}}"` — ISO-8601 UTC timestamp string
  - `"{{ANY_NON_EMPTY_STRING}}"` — string with trimmed length > 0
  - `"{{IGNORE}}"` — key must exist; value ignored

## Anti-Tampering & Sync Rule
- `aid-hub` validates every `cases.json` payload against its OpenAPI 3.1 contract using `scripts/validate-golden-master.mjs`.
- `scripts/sync-hub-assets.{ps1,sh}` copies `cases.json` into provider and consumer repos and locks its SHA-256 checksum inside `contracts.lock.json`.
- Coding agents are strictly prohibited from editing `cases.json` to make failing code pass.
