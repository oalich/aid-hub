# Compounding Failure Log (`docs/failures/`)

Every **gate escape**, **repeated agent self-healing loop**, **gate-bypass attempt**, or **emergency manual production code edit** is recorded here using [0000-template.md](0000-template.md).

## Closure Rule (Mandatory)
An entry stays `OPEN` until:
1. The root cause is fixed in a **spec, contract, reference slice, or deterministic harness gate** (prefer gates over prose — see `.agents/skills/grill-harness/references/gate-mapping.md`).
2. A **Red → Green sabotage proof** demonstrates the new/strengthened gate fails on the original defect and passes once reverted.

## Scope Discipline
- Log **systemic gaps** (anything that could happen twice or slipped past verification).
- Do not clutter this log with one-off typos or routine `REVISE_CODE` catches that the harness already caught before merge.
