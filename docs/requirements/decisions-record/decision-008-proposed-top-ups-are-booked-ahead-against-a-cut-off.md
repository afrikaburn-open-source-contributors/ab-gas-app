# Decision 008: Top-ups are booked ahead against a cut-off
Date: 2026-11-25
Owner: Fin
Status: proposed
Source: pack W6, standing in for G8, R1 ([`DECISIONS.md`](../../sources/scope/DECISIONS.md))
Related: BRIEF-008, OFFLINE-009, OFFLINE-010

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: the product owners accept, change or reject it once the
> open question it stands in for is answered.

## Context

The brief says camps place event-day delivery orders "online". There is no signal on site. Open question **G8** (owner: Fuel Management): requests at the wifi box only, with the crew at the compound, at the camp, or all three?

## Decision (proposed)

**Top-ups are booked ahead, at the wifi box or with the crew,** against a cut-off. A request that arrives after the cut-off goes to the next open slot.

## Alternatives considered

Not recorded in the v1.0 scope pack beyond the options in G8.

## Consequences

- Used in [`04-camp.md`](../../sources/scope/04-camp.md) §4.8 and wireframes B2, B3.
- **K2:** a top-up booked at the wifi box after the crew last synced won't be on their list. The crew syncs before each run; requests that arrive after a run has left go on the next run.
