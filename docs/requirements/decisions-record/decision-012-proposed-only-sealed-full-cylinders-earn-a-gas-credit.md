# Decision 012: Only sealed-full cylinders earn a gas credit
Date: 2026-11-25
Owner: Fin
Status: proposed
Source: pack W10, standing in for G17, R8 ([`DECISIONS.md`](../../sources/scope/DECISIONS.md))
Related: BRIEF-004, BRIEF-005

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: the product owners accept, change or reject it once the
> open question it stands in for is answered.

## Context

The brief credits unused sealed gas less 15% (B4). Open question **G17** (owner: Gas24): sealed full only? At the price paid? Is the 15% on the gas value only?

## Decision (proposed)

**Only sealed-full cylinders earn a gas credit,** at the gas price the camp paid, less 15%. Part-used and empty cylinders earn the deposit back only.

## Alternatives considered

Not recorded in the v1.0 scope pack beyond the open question itself.

## Consequences

- Used in the pricing rules in [`02-data-model.md`](../../sources/scope/02-data-model.md) and wireframe D6.
