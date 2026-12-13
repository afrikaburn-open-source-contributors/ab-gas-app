# Decision 003: How the 100 kg limit is counted
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: — (proposed; to be taken to the product owners for feedback)
Status: proposed
Source: pack W1, standing in for G6, R5 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-002, CON-003, SAFETY-001, SCOPE-011

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: an engineer takes it to the product owners, and records
> whether they accept, change or reject it.

## Context

The brief fixes a 100 kg limit per camp at all times (B2) but not how it is counted. Open question **G6** (owner: Fuel Management / AfrikaBurn safety): does a part-used or empty cylinder count fully, and do camps' own cylinders count?

## Decision (proposed)

The 100 kg limit counts the **nominal size of every cylinder** the camp holds, plus any loaded on a vehicle for that camp, full, part-used or empty. Camps' own cylinders aren't counted.

## Alternatives considered

Not recorded in the v1.0 scope pack beyond the open question itself.

## Consequences

- Used in the data model ([`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule") and wireframes A3, B2, C4.
- **K4** (with decision 010): a camp can be over 100 kg at a stop because its own count was stale or it has extra cylinders. The crew cannot hand over cylinders that would take it over; they raise an exception.
