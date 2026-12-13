# Decision 005: Bank details only at refund time
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: — (proposed; to be taken to the product owners for feedback)
Status: proposed
Source: pack W3, standing in for R6 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: CON-005, PRIV-002, ACCESS-004, ACCESS-007

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: an engineer takes it to the product owners, and records
> whether they accept, change or reject it.

## Context

The brief asks for bank details on the camp record when an EFT refund is needed. Bank details are the most sensitive data this app would hold (risk R6 in [`background/breakdown.md`](../scope/background/breakdown.md)).

## Decision (proposed)

**Bank details only at refund time,** and only for camps that need an EFT refund. Seen by Gas24 finance only, deleted after the refund is paid.

## Alternatives considered

Collecting bank details with the camp's details before the event, as the brief describes.

## Consequences

- Used in [`07-gas24.md`](../scope/07-gas24.md) §7.7 and wireframes B4, E3.
