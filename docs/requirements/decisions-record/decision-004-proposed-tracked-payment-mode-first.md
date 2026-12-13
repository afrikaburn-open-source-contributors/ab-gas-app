# Decision 004: Tracked payment mode first
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: — (proposed; to be taken to the product owners for feedback)
Status: proposed
Source: pack W2, standing in for G1, R12 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-001, MONEY-005, MONEY-007

> **Proposed.** This is the working answer the v1.0 scope pack and its wireframes
> assume. It is not decided: an engineer takes it to the product owners, and records
> whether they accept, change or reject it.

## Context

Camps pay Gas24 directly (B1). Gas24 has said a payment gateway API should be straightforward, but open question **G1** (owner: Gas24) is unanswered: documentation, test access, how payments are confirmed, refunds and reversals, and whether foreign cards work.

## Decision (proposed)

**Tracked payment mode first.** Gas24 marks payments by hand (or from a bank statement CSV). The gateway is switched on when Gas24's API is confirmed.

## Alternatives considered

A gateway from the start, as the brief asks. Not possible until G1 is answered.

## Consequences

- Used in [`07-gas24.md`](../scope/07-gas24.md) §7.4 and wireframes D1, E2.
