# Decision 036: Gas24 keeps its own prices in the app
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's feedback from the clickable demo, [issue #18](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/18), 2026-12-20, waits on his answer to RQ9)
Status: proposed
Source: [`07-gas24.md`](../scope/07-gas24.md) §7.3, [`05-fuel-management.md`](../scope/05-fuel-management.md) §5.2
Related: SCOPE-001, YEAR-001, RULE-004, AUDIT-002, MONEY-003

> **Proposed.** Graeme's feedback moves a setup task from Fuel Management to Gas24.
> Whether anyone checks Gas24's prices, and whether they can change once ordering
> opens, wait on his answer to RQ9.

## Context

In the pack, Fuel Management enters the products and deposits from Gas24's price list, and Gas24 confirms them before ordering opens (YEAR-001, RULE-004, [`07-gas24.md`](../scope/07-gas24.md) §7.3). Once ordering is open, prices are locked (**Proposed** in the pack); a change needs Fuel Management to reopen setup, and only affects orders submitted afterwards.

On the demo's Gas24 price list, on 2026-12-20, Graeme wrote: "Can we make this editabe [sic] so this is where Gas 24 changes the pricing where it feeds the system".

## Decision (proposed)

**Gas24 enters and changes its own prices on its price list in the app**, and the rest of the app uses them. Fuel Management no longer types them in.

## Alternatives considered

- Fuel Management enters the prices and Gas24 confirms them, as the pack says.

## Consequences

If accepted:

- SCOPE-001, YEAR-001 and RULE-004 change: Gas24 sets the prices rather than confirming them.
- Every price change still records who made it and when (AUDIT-002), and orders keep the prices they were submitted with (MONEY-003).

## Follow-up

- Question 4 to Graeme (RQ9): should Gas24 change prices with no one else approving? Can prices change after ordering opens, and if they can, do orders already placed keep their old price?
