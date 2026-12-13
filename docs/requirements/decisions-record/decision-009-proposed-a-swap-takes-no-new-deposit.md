# Decision 009: A swap takes no new deposit
Date: 2026-11-25
Owner: Fin
Status: proposed
Source: pack W7, standing in for G16 ([`DECISIONS.md`](../../sources/scope/DECISIONS.md))
Related: BRIEF-003, RULE-005

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: the product owners accept, change or reject it once the
> open question it stands in for is answered.

## Context

Open question **G16** (owner: Gas24): are top-ups paid on the final statement against deposits, or before delivery? Gas24 carries the risk of a camp owing money after the event.

## Decision (proposed)

**A swap takes no new deposit.** The deposit on the empty carries to the full cylinder. Top-ups and their delivery charges go on the final statement and are settled against deposits after the event.

## Alternatives considered

Payment before each top-up delivery.

## Consequences

- Used in the pricing rules in [`02-data-model.md`](../../sources/scope/02-data-model.md) and wireframes B2, B4.
- **K5:** a camp can owe Gas24 money after the event (top-ups bigger than deposits plus credit). The statement shows an amount due, and Gas24 collects it.
