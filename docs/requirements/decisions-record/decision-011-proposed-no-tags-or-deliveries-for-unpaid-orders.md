# Decision 011: No tags and no deliveries for unpaid orders
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: — (proposed; to be taken to the product owners for feedback)
Status: proposed
Source: pack W9, standing in for G13, R10 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: YEAR-003, BRIEF-006

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: an engineer takes it to the product owners, and records
> whether they accept, change or reject it.

## Context

Open question **G13** (owners: Stefan / Gas24): after the payment deadline, are unpaid orders refused tags and delivery, or delivered and invoiced?

## Decision (proposed)

**No tags and no deliveries for unpaid orders.** Fuel Management can override for a named camp, with a reason.

## Alternatives considered

Deliver and invoice afterwards.

## Consequences

- Used in [`03-status-rules.md`](../scope/03-status-rules.md) track B and wireframe E1.
