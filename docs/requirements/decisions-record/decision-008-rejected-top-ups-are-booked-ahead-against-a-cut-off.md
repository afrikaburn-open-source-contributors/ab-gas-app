# Decision 008: Top-ups are booked ahead against a cut-off
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.9 and 3.12, submitted 2026-12-14
Status: rejected
Source: pack W6, standing in for G8, R1 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-008, OFFLINE-009, OFFLINE-010

## Context

The brief says camps place event-day delivery orders "online". There is no signal on site. Open question **G8** (owner: Fuel Management): requests at the wifi box only, with the crew at the compound, at the camp, or all three?

## Decision (as proposed)

**Top-ups are booked ahead, at the wifi box or with the crew,** against a cut-off. A request that arrives after the cut-off goes to the next open slot.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme answered that there are **no top-ups**. A camp's whole order is held at the compound and delivered in daily numbers the camp sets and can change: [decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md).

## Alternatives considered

Not recorded in the v1.0 scope pack beyond the options in G8.

## Consequences

The working answer was rejected, so these no longer apply; they are kept as the pack had them.

- Used in [`04-camp.md`](../scope/04-camp.md) §4.8 and wireframes B2, B3.
- **K2:** a top-up booked at the wifi box after the crew last synced won't be on their list. The crew syncs before each run; requests that arrive after a run has left go on the next run.
