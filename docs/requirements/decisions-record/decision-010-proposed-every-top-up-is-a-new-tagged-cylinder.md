# Decision 010: Every top-up is a new tagged cylinder
Date: 2026-11-25
Owner: Fin
Status: proposed
Source: pack W8, standing in for G9, R4 ([`DECISIONS.md`](../../sources/scope/DECISIONS.md))
Related: SCOPE-012, BRIEF-007, AUDIT-001

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: the product owners accept, change or reject it once the
> open question it stands in for is answered.

## Context

Open question **G9** (owners: Gas24 and Fuel Management): is every top-up a new tagged cylinder, and can a part-used or sealed-full cylinder go out again?

## Decision (proposed)

**Every top-up is a new tagged cylinder** for that camp. Collected cylinders (empty, part-used or sealed full) go back to the compound and then to Gas24. Nothing goes out again to a camp in the same edition.

## Alternatives considered

Re-issuing collected part-used or sealed cylinders during the event.

## Consequences

- Defines the cylinder track in [`03-status-rules.md`](../../sources/scope/03-status-rules.md) track C.
- **K4** (with decision 003): see decision 003.
