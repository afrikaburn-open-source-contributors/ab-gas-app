# Decision 035: No credit carries over; every camp is refunded
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp messages to Beyers, 2026-12-22, answering the questions raised on the feedback pull requests, answer 3. First raised in his feedback from the clickable demo, [issue #17](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/17), 2026-12-20
Status: accepted
Source: brief B4 and B5, open questions G12 and G17 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: GOAL-005, SCOPE-007, ROLE-001, YEAR-002, YEAR-007, BRIEF-004, BRIEF-005, [decision 012](decision-012-accepted-only-sealed-full-cylinders-earn-a-gas-credit.md)

## Context

The brief lets camps choose a refund or a credit carried to next year (B5, BRIEF-005), and credits unused sealed gas back less a 15% handling fee (B4, BRIEF-004). Open question G12 asked whether the credit expires. On 2026-12-14 Graeme answered that it expires "after 0 years" and is refunded automatically if the camp doesn't order.

The demo's order wizard offers "Keep it as credit" next to the refund. On 2026-12-20 Graeme wrote there: "Take it out. No credit. Only refunds we wish to closs [sic] each year out".

That goes against the brief, so it was put back to him: is it right that no credit carries to next year, and every camp gets its money back after the event? For full, sealed cylinders a camp didn't use, is the refund still the price paid less 15%? On 2026-12-22 he answered: "yes to all. All refunds must be closed out per year and yes if a gas bottle is unused GAs 24 will refund the gas minus 10 percent and charge for the transport".

## Decision

- **No credit carries over to the next edition.** After the event every camp is refunded what it is owed, and every refund is closed out within the year.
- **Gas24 refunds an unused, sealed cylinder's gas less a handling fee, and charges for the transport.** Graeme gave the fee as 10%, while answering yes to a question that said 15%, so the figure is to confirm (⚠ G17).

## Alternatives considered

- A refund or a credit carried to next year, as the brief says (B5). Replaced by this decision.

## Consequences

- BRIEF-005 is removed. GOAL-005, SCOPE-007, ROLE-001, YEAR-002, YEAR-007 and BRIEF-004 change. G12 is closed.
- Camps no longer choose a refund preference ([`04-camp.md`](../scope/04-camp.md) §4.2): the refund goes back the way the camp paid, to the card or by EFT, as the pack's refund option already says. "Credit from last year" (§4.1) goes.
- [Decision 012](decision-012-accepted-only-sealed-full-cylinders-earn-a-gas-credit.md)'s "gas credit" for sealed-full cylinders is paid as part of the refund.
- The demo's "Keep it as credit" option should go.

## Follow-up

- The handling fee: 10% or 15% (G17), with Gas24.
- What "charge for the transport" covers: the delivery charge already in the order ([`02-data-model.md`](../scope/02-data-model.md) pricing), or a further charge for taking the unused cylinder back.
