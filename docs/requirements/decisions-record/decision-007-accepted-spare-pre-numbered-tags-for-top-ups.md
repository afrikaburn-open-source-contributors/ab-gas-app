# Decision 007: Spare pre-numbered tags for top-ups
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.7, submitted 2026-12-14
Status: accepted
Source: pack W5, standing in for G4, R3 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-007, SCOPE-003, [decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-depot-and-delivered-to-a-schedule.md)

## Context

Gas24 tags each camp's order before the event, but top-ups ordered during the event can't be tagged in Gas24's yard. Open question **G4** (owners: Gas24 and Fuel Management) covers tag format, printing and the top-up option.

## Decision

Tags are **tie-on** and **printed by Gas24**, with **no QR code**. Each camp's pack has its order tags plus **4 spares**, and there is a pool of **40** blank spares. Extra cylinders get handwritten tags.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme answered: **tie-on** tags, **printed by Gas24**, **no QR code**. **4 spare tags per camp**, plus **40** in a pool. Extra cylinders get **handwritten** tags.
- There are no top-ups ([decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-depot-and-delivered-to-a-schedule.md)), so the spares serve extra cylinders, such as extra Gas24 stock given to a camp.

## Alternatives considered

From [`background/tags-and-labels.md`](../scope/background/tags-and-labels.md): **A.** spare tags with a QR and ID but no camp, assigned and marked by hand when loaded (no printer needed; slightly less tidy); **B.** a battery-powered label printer at the compound printing tags offline (tidiest; one more device to look after); **C.** handwritten tags (always works; no scanning). This working answer is a variant of A, with spares printed per camp, plus a small pool of blank spares (S3).

## Consequences

- Used in [`07-gas24.md`](../scope/07-gas24.md) §7.2 and wireframes C3, E4.
- How many spares per camp is still to confirm with Gas24 and Fuel Management (S3).
- Differs from the brief's "1/10" numbering for every cylinder: order cylinders are numbered against the locked order ("DHA 3/6"), and top-up spares carry no total ("DHA 7"), because the total isn't known in advance ([`DECISIONS.md`](../scope/DECISIONS.md) §Where the older docs disagree).
