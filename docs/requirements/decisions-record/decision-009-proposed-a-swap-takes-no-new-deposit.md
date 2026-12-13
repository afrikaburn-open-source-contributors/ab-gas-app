# Decision 009: A swap takes no new deposit
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: — (proposed; to be taken to the product owners for feedback)
Status: proposed
Source: pack W7, standing in for G16 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-003, RULE-005

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: an engineer takes it to the product owners, and records
> whether they accept, change or reject it.

## Context

Open question **G16** (owner: Gas24): are top-ups paid on the final statement against deposits, or before delivery? Gas24 carries the risk of a camp owing money after the event.

## Decision (proposed)

**A swap takes no new deposit.** The deposit on the empty carries to the full cylinder. Top-ups and their delivery charges go on the final statement and are settled against deposits after the event.

## Alternatives considered

Payment before each top-up delivery.

## Consequences

- Used in the pricing rules in [`02-data-model.md`](../scope/02-data-model.md) and wireframes B2, B4.
- **K5:** a camp can owe Gas24 money after the event (top-ups bigger than deposits plus credit). The statement shows an amount due, and Gas24 collects it.
