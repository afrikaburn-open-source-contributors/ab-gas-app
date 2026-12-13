# Decision 011: No tags and no deliveries for unpaid orders
Date: 2026-11-25
Owner: Fin
Status: proposed
Source: pack W9, standing in for G13, R10 ([`DECISIONS.md`](../../sources/scope/DECISIONS.md))
Related: YEAR-003, BRIEF-006

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: the product owners accept, change or reject it once the
> open question it stands in for is answered.

## Context

Open question **G13** (owners: Stefan / Gas24): after the payment deadline, are unpaid orders refused tags and delivery, or delivered and invoiced?

## Decision (proposed)

**No tags and no deliveries for unpaid orders.** Fuel Management can override for a named camp, with a reason.

## Alternatives considered

Deliver and invoice afterwards.

## Consequences

- Used in [`03-status-rules.md`](../../sources/scope/03-status-rules.md) track B and wireframe E1.
