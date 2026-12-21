# Decision 033: The 100 kg limit is a storage rule on site, not an order limit
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's feedback from the clickable demo, [issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16), 2026-12-20, waits on his answer to RQ7)
Status: proposed
Source: brief B2 ([`DECISIONS.md`](../scope/DECISIONS.md)), [`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule"
Related: GOAL-002, SCOPE-001, SCOPE-015, YEAR-001, CON-003, BRIEF-002, SAFETY-001, [decision 003](decision-003-accepted-how-the-100-kg-limit-is-counted.md), [decision 019](decision-019-accepted-the-100-kg-limit-blocks-at-every-point.md)

> **Proposed.** Graeme's feedback changes two accepted decisions and the brief's own
> wording, so it is taken back to him to confirm. An engineer records whether he
> accepts, changes or rejects it.

## Context

The brief says no camp may hold more than 100 kg of gas at any time (B2, BRIEF-002). [Decision 003](decision-003-accepted-how-the-100-kg-limit-is-counted.md) counts every cylinder a camp holds, including its own, and [decision 019](decision-019-accepted-the-100-kg-limit-blocks-at-every-point.md) has the limit block at every point, including ordering. The demo follows them: on the order page, the + buttons stop at 100 kg.

On that page, on 2026-12-20, Graeme wrote that a project "can order the gas they wish", that "the restriction of storage happens onsite", and that "no more than 100 kgs can be ppaced [sic] near each other". "The gas management team manages the safe storage". His example: a camp's 8 × 19 kg cylinders a day are kept two by two in ventilated cages, 10 m apart.

## Decision (proposed)

**A project orders as much gas as it needs; the app doesn't limit an order to 100 kg.** The 100 kg rule governs how gas is stored on site: no more than 100 kg placed together, with cylinders kept apart as the safety protocols say. Fuel Management's gas team makes sure each project stores its gas safely.

## Alternatives considered

- The limit counts everything a camp holds and blocks at every point ([decision 003](decision-003-accepted-how-the-100-kg-limit-is-counted.md), [decision 019](decision-019-accepted-the-100-kg-limit-blocks-at-every-point.md)). The accepted rule today.

## Consequences

If accepted:

- Decision 019 is superseded, and decision 003's count no longer limits orders or deliveries.
- GOAL-002, SCOPE-001, SCOPE-015, YEAR-001, CON-003, BRIEF-002 and SAFETY-001 change, and so does hard rule 15 in the repository's [`AGENTS.md`](../../../AGENTS.md).
- The pack's 100 kg checks at ordering, loading and handover ([`02-data-model.md`](../scope/02-data-model.md) "The 100 kg rule") go, unless RQ7 keeps some of them.
- Risks: the brief's B2 says "hold", not "store together". AfrikaBurn's safety lead may need to agree to the change, as well as Graeme.

## Follow-up

- Question 1 to Graeme (RQ7): should the app put no limit at all on how much gas a camp orders or receives, with the 100 kg rule handled only on site through how the gas is stored?
