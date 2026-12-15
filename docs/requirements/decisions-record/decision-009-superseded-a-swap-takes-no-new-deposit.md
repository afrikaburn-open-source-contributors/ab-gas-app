# Decision 009: A swap takes no new deposit
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.12, submitted 2026-12-14
Status: superseded
Source: pack W7, standing in for G16 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-003, RULE-005

## Context

Open question **G16** (owner: Gas24): are top-ups paid on the final statement against deposits, or before delivery? Gas24 carries the risk of a camp owing money after the event.

## Decision (as proposed)

**A swap takes no new deposit.** The deposit on the empty carries to the full cylinder. Top-ups and their delivery charges go on the final statement and are settled against deposits after the event.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- There are no top-ups or swaps to charge for: a camp pays for its whole order up front, and changes only how many cylinders arrive each day ([decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)). Superseded by [decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md).

## Alternatives considered

Payment before each top-up delivery.

## Consequences

The working answer was superseded by [decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md), so these no longer apply; they are kept as the pack had them.

- Used in the pricing rules in [`02-data-model.md`](../scope/02-data-model.md) and wireframes B2, B4.
- **K5:** a camp can owe Gas24 money after the event (top-ups bigger than deposits plus credit). The statement shows an amount due, and Gas24 collects it.
