# Decision 019: The 100 kg limit blocks at every point
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.6, submitted 2026-12-14
Status: superseded
Source: raised in this repository (RQ2)
Related: BRIEF-002, CON-003, SAFETY-001, [decision 003](decision-003-superseded-how-the-100-kg-limit-is-counted.md)

## Context

Open question RQ2 noted that the pack disagrees with itself: its overview says the app enforces the 100 kg rule rather than warns, while the table in [`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule" only warns at loading, and keeps and flags a request received over the limit.

## Decision

The 100 kg limit **blocks** at every point the table lists, including loading and receiving a request. It never only warns.

## Superseded

On 2026-12-22 Graeme answered that the app puts no limit on how much gas a camp orders or receives: the 100 kg rule is about how gas is stored on site ([decision 033](decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)). This decision no longer applies.

## Alternatives considered

- Warning at some points, as in the pack's table. Not chosen.

## Consequences

- SAFETY-001 and BRIEF-002 change. The table in `02` is restated when the data model is specified.
- With no top-ups ([decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)), whether a change to a camp's daily numbers is also checked against the limit is a follow-up of decision 015.
