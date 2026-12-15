# Decision 018: Gas24 uploads its own invoices, with VAT
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.3, submitted 2026-12-14
Status: accepted
Source: pack G2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: YEAR-002

## Context

Open question G2 asked whether the app generates invoices or Gas24 uploads its own, and whether VAT is shown.

## Decision

**Gas24 uploads its own invoices**, with VAT shown.

## Alternatives considered

- The app generating invoices. Not chosen.

## Consequences

- The app stores and shows Gas24's invoices; it has no invoice template or numbering of its own.
