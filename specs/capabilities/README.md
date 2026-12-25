# Cross-Repo Capability Specs (`specs/capabilities/`)

This directory holds **multi-repo capability briefs** for the shop's domains—describing **WHAT** business capability is delivered and **WHY**, never **HOW** individual repositories implement it.

## Directory Convention (Multi-Domain Namespacing)

```text
specs/capabilities/<domain>/NNN-<capability-slug>/capability-spec.md
```

Example:
```text
specs/capabilities/orders/001-order-status/capability-spec.md
specs/capabilities/checkout/001-express-pay/capability-spec.md
```

## Rules
- **Include:** Business goal, ubiquitous domain terms (aligned with `docs/glossary.md`), participating repos (from `system-map.yaml`), cross-repo API/event/mount contracts affected, and end-to-end Gherkin acceptance scenarios.
- **Exclude:** Internal Java class names, React component trees, DB migrations, or repo-internal coding tasks (`T001..T00N`). Those belong in each service or widget repository under its own `specs/NNN-<feature>/` folder.
- **Governance:** Changes require the `spec-change` PR label and Domain Owner + Architecture Steward review.
