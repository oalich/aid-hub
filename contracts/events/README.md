# Async Domain Event Contracts (`contracts/events/`)

Stores versioned asynchronous domain event schemas (JSON Schema Draft 2020-12 or AsyncAPI 3.0) shared across shop microservices.

## Directory Convention (Multi-Domain Namespacing)

```text
contracts/events/<domain>/<event-name>-v<major>.schema.json
```

Example:
```text
contracts/events/orders/order-cancelled-v1.schema.json
```

## Rules
- Every event envelope should include: `eventId` (UUID), `eventType`, `schemaVersion`, `occurredAt` (ISO-8601 UTC), `traceId`, and `payload`.
- Use **additive evolution** within a major version (`v1`) so existing consumers keep working during independent N/N-1 deploys.
- Breaking field removals or semantic changes require a new major version (`v2`), a `spec-change` PR, and a `contracts-vX.Y.Z` tag before producer/consumer implementation.
- Zero PII or secrets in event payloads unless explicitly approved and encrypted/tokenized by Architecture Stewards.
