# Decision 033: The 100 kg limit is a storage rule on site, not an order limit
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 1: "yes". First raised in his feedback from the clickable demo, [issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16), 2026-12-20
Status: accepted
Source: brief B2 ([`DECISIONS.md`](../scope/DECISIONS.md)), [`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule"
Related: GOAL-002, SCOPE-001, SCOPE-015, YEAR-001, CON-003, BRIEF-002, SAFETY-001, [decision 003](decision-003-superseded-how-the-100-kg-limit-is-counted.md), [decision 019](decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md)

## Context

The brief says no camp may hold more than 100 kg of gas at any time (B2, BRIEF-002). [Decision 003](decision-003-superseded-how-the-100-kg-limit-is-counted.md) counted every cylinder a camp holds, including its own, and [decision 019](decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md) had the limit block at every point, including ordering. The demo followed them: on the order page, the + buttons stop at 100 kg.

On that page, on 2026-12-20, Graeme wrote that a project "can order the gas they wish", that "the restriction of storage happens onsite", and that "no more than 100 kgs can be ppaced [sic] near each other". "The gas management team manages the safe storage". His example: a camp's 8 × 19 kg cylinders a day are kept two by two in ventilated cages, 10 m apart.

That changed two accepted decisions and the brief's wording, so it was put back to him: should the app put no limit on how much gas a camp orders or receives, with the 100 kg rule handled only on site through how the gas is stored? On 2026-12-22 he answered "yes".

## Decision

**A project orders and receives as much gas as it needs; the app doesn't limit it to 100 kg.** The 100 kg rule governs how gas is stored on site: no more than 100 kg placed together, with cylinders kept apart as the safety protocols say. Fuel Management's gas team makes sure each project stores its gas safely.

## Alternatives considered

- The limit counts everything a camp holds and blocks at every point ([decision 003](decision-003-superseded-how-the-100-kg-limit-is-counted.md), [decision 019](decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md)). Superseded by this decision.

## Consequences

- Decisions 003 and 019 are superseded.
- SCOPE-001, YEAR-001, CON-003 and BRIEF-002 change; GOAL-002, SCOPE-015 and SAFETY-001 are removed. Hard rule 15 in the repository's [`AGENTS.md`](../../../AGENTS.md) changes, and the README, triage guide and design tokens no longer mention the limit.
- The pack's 100 kg checks at ordering, loading and handover ([`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule") don't apply, and camps no longer declare their own cylinders.
- The held-kg figures in OFFLINE-002, OFFLINE-003 and OFFLINE-011 served the limit. Whether the app still shows them, for example to help the gas team plan storage, is for the specification.
- The demo's order page still stops the + buttons at 100 kg, and should change.
- Risks: the brief's B2 says "hold", not "store together", and AfrikaBurn's safety lead hasn't been asked separately.
