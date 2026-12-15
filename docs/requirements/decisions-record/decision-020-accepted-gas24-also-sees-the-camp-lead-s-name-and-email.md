# Decision 020: Gas24 also sees the Camp Lead's name and email
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.2, submitted 2026-12-14
Status: accepted
Source: raised in this repository (RQ1)
Related: CON-004, ACCESS-003, PRIV-005

## Context

Open question RQ1 noted that the pack's overview lets Gas24 see only the Camp Gas Lead's name and number, while [`07-gas24.md`](../scope/07-gas24.md) §7.1 also gives it the Camp Lead's name and email for payment and statement queries.

## Decision

Gas24 sees the **Camp Gas Lead's name and number** (the form's "details"; PRIV-004 limits Gas24 to the Camp Gas Lead's phone number) and the **Camp Lead's name and email**.

## Alternatives considered

- The Camp Gas Lead's name and number only. Not chosen.

## Consequences

- CON-004 and ACCESS-003 change. The privacy notice (PRIV-005) names both.
