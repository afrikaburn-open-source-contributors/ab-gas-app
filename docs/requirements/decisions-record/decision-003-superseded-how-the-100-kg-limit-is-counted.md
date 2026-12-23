# Decision 003: How the 100 kg limit is counted
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.5, submitted 2026-12-14
Status: superseded
Source: pack W1, standing in for G6, R5 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-002, CON-003, SAFETY-001, SCOPE-011, SCOPE-015

## Context

The brief fixes a 100 kg limit per camp at all times (B2) but not how it is counted. Open question **G6** (owner: Fuel Management / AfrikaBurn safety): does a part-used or empty cylinder count fully, and do camps' own cylinders count?

## Decision (as proposed)

The 100 kg limit counts the **nominal size of every cylinder** the camp holds, plus any loaded on a vehicle for that camp, full, part-used or empty. Camps' own cylinders aren't counted.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme agreed that part-used and empty cylinders count at their full nominal size.
- He changed one part: **camps' own cylinders count too**, and are declared when ordering. The working answer left them out.

## Decision (as accepted)

The 100 kg limit counts the **nominal size of every cylinder** the camp holds, plus any loaded on a vehicle for that camp, full, part-used or empty. **Camps' own cylinders count too**, and the camp declares them when it orders. Where the limit blocks: [decision 019](decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md).

## Superseded

On 2026-12-22 Graeme answered that the app puts no limit on how much gas a camp orders or receives: the 100 kg rule is about how gas is stored on site ([decision 033](decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)). This decision no longer applies.

## Alternatives considered

Not recorded in the v1.0 scope pack beyond the open question itself.

## Consequences

- Used in the data model ([`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule") and wireframes A3, B2, C4.
- **K4** (first noted with decision 010, now rejected): a camp can be over 100 kg at a stop because its own count was stale or it has extra cylinders. The crew cannot hand over cylinders that would take it over; they raise an exception.
