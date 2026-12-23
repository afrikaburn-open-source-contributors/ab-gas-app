# Decision 036: Gas24 keeps its own prices in the app
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 4. First raised in his feedback from the clickable demo, [issue #18](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/18), 2026-12-20
Status: accepted
Source: [`07-gas24.md`](../scope/07-gas24.md) §7.3, [`05-fuel-management.md`](../scope/05-fuel-management.md) §5.2
Related: SCOPE-001, YEAR-001, RULE-004, ROLE-005, AUDIT-002, MONEY-003

## Context

In the pack, Fuel Management enters the products and deposits from Gas24's price list, and Gas24 confirms them before ordering opens (YEAR-001, RULE-004, [`07-gas24.md`](../scope/07-gas24.md) §7.3). Once ordering is open, prices are locked (**Proposed** in the pack); a change needs Fuel Management to reopen setup, and only affects orders submitted afterwards.

On the demo's Gas24 price list, on 2026-12-20, Graeme wrote: "Can we make this editabe [sic] so this is where Gas 24 changes the pricing where it feeds the system".

Asked whether Gas24 should change prices with no one else approving, and whether prices can change after ordering opens, he answered on 2026-12-22: "Yes it their price s [sic]. We can reject them if they too expensive, but they cheaper than all the others." And: "they will send prices before hand and lock them before ordering takes place".

## Decision

- **Gas24 enters its own prices on its price list in the app**, and the rest of the app uses them. Fuel Management no longer types them in.
- **Gas24 sends its prices before ordering, and locks them before ordering opens.** They don't change while ordering is open.
- **Prices that are too expensive can be rejected** before they are locked. Graeme wrote "we"; this record takes it as Fuel Management, which sets up the year (⚠ RQ9).

## Alternatives considered

- Fuel Management enters the prices and Gas24 confirms them, as the pack says. Replaced by this decision.

## Consequences

- SCOPE-001, YEAR-001, RULE-004, ROLE-005 and AUDIT-002 change: Gas24 sets and locks the prices, and Fuel Management can reject them.
- Every price change still records who made it and when (AUDIT-002), and orders keep the prices they were submitted with (MONEY-003).
- The pack's way of changing a price after ordering opens, by reopening setup, isn't needed.

## Follow-up

- Who can reject Gas24's prices, and who sets the deposits (⚠ RQ9).
