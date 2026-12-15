# Decision 005: Bank details only at refund time
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.18, submitted 2026-12-14
Status: accepted
Source: pack W3, standing in for R6 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: CON-005, PRIV-002, ACCESS-004, ACCESS-007

## Context

The brief asks for bank details on the camp record when an EFT refund is needed. Bank details are the most sensitive data this app would hold (risk R6 in [`background/breakdown.md`](../scope/background/breakdown.md)).

## Decision

**Bank details only at refund time,** and only for camps that need an EFT refund. Seen by Gas24 finance only, deleted after the refund is paid.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme agreed as written. He noted that the app could also let a camp add its bank details up front. Not decided; for the specification to take back to the product owners.

## Alternatives considered

Collecting bank details with the camp's details before the event, as the brief describes.

## Consequences

- Used in [`07-gas24.md`](../scope/07-gas24.md) §7.7 and wireframes B4, E3.
