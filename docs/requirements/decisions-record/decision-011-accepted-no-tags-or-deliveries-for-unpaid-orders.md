# Decision 011: No tags and no deliveries for unpaid orders
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.8, submitted 2026-12-14
Status: accepted
Source: pack W9, standing in for G13, R10 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: YEAR-003, BRIEF-006

## Context

Open question **G13** (owners: Stefan / Gas24): after the payment deadline, are unpaid orders refused tags and delivery, or delivered and invoiced?

## Decision

**No tags and no deliveries for unpaid orders.** Fuel Management can override for a named camp, with a reason.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme agreed: no tags and no delivery for an unpaid order, with Fuel Management able to make an exception.
- He added that **Gas24 won't pack an unpaid order**.

## Alternatives considered

Deliver and invoice afterwards.

## Consequences

- Used in [`03-status-rules.md`](../scope/03-status-rules.md) track B and wireframe E1.
