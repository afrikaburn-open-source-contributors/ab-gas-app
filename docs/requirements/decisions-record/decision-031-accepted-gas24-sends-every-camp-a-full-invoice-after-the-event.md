# Decision 031: Gas24 sends every camp a full invoice after the event
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #14](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/14), 2026-12-20. The demo's feedback form doesn't verify the name given
Status: accepted
Source: not in the pack
Related: YEAR-007, ROLE-005, RULE-005, [decision 018](decision-018-accepted-gas24-uploads-its-own-invoices-with-vat.md)

## Context

[Decision 018](decision-018-accepted-gas24-uploads-its-own-invoices-with-vat.md) has Gas24 upload its own invoices, with VAT, and the app store and show them. It doesn't say when. YEAR-002 has Gas24 issue invoices while camps order; after the event, YEAR-007 gives each camp only its statement.

On the demo's home page, against the Camp Lead's "Statement after the event", Graeme wrote: "The camps will need a full invoice paost [sic] the event from Gas 24".

## Decision

**After the event, Gas24 gives every camp a full invoice**, uploaded to the app as decision 018 describes, alongside the camp's statement.

## Alternatives considered

None raised.

## Consequences

- YEAR-007 changes: each camp gets its statement and Gas24's full invoice.
- The statement stays the app's account of what the camp owes or is owed (RULE-005). The invoice is Gas24's own document, and the app has no invoice template of its own (decision 018).
- Risks: the invoice and the statement could disagree, since Gas24 writes one and the app works out the other.

## Follow-up

- Whether Gas24 still invoices while camps order (YEAR-002), or only after the event.
- How a difference between Gas24's invoice and the camp's statement is settled. Both are for the team to work out with Gas24 when the close milestone is specified.
