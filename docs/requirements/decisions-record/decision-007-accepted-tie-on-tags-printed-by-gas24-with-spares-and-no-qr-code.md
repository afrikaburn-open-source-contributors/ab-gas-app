# Decision 007: Tie-on tags printed by Gas24, with spares and no QR code
Date: 2026-11-25
Recorded by: Fin, in the v1.0 scope pack, as a working answer
Decided by: Graeme (Container and Gas project lead), Tally form "Gas App: product questions", answer 3.7, submitted 2026-12-14
Status: accepted
Source: pack W5, standing in for G4, R3 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: BRIEF-007, SCOPE-003, OFFLINE-013, PERF-003, [decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)

## Context

Gas24 tags each camp's order before the event, but top-ups ordered during the event can't be tagged in Gas24's yard. Open question **G4** (owners: Gas24 and Fuel Management) covers tag format, printing and the top-up option.

## Decision (as proposed)

**Spare pre-numbered tags for top-ups.** Gas24 prints each camp's pack with its order tags plus spares (DHA 7, DHA 8…). The crew links a spare to a full cylinder when loading it.

## Product-owner answer

Recorded 2026-12-15 by Beyers (maintainer).

- Graeme answered: tags are **tie-on**, **printed by Gas24**, with **no QR code**. **4 spare tags per camp**, and **40** blank spares in a pool, as proposed.
- He changed the top-up option: **tags for top-up cylinders are handwritten**.
- He also answered that there are no top-ups ([decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).

## Decision (as accepted)

Tags are **tie-on** and **printed by Gas24**, with **no QR code**. Each camp's pack has its order tags plus **4 spares**, and there is a pool of **40** blank spares. Tags for top-up cylinders are handwritten; there are no top-ups ([decision 015](decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)), so see Follow-up.

## Alternatives considered

From [`background/tags-and-labels.md`](../scope/background/tags-and-labels.md): **A.** spare tags with a QR and ID but no camp, assigned and marked by hand when loaded (no printer needed; slightly less tidy); **B.** a battery-powered label printer at the compound printing tags offline (tidiest; one more device to look after); **C.** handwritten tags (always works; no scanning). The working answer was a variant of A, with spares printed per camp, plus a small pool of blank spares (S3).

## Consequences

- [`07-gas24.md`](../scope/07-gas24.md) §7.2 and wireframes C3, E4 assume QR codes and top-up spares. They are restated against this decision when that milestone is specified.
- The number of spares (S3) is settled: 4 per camp and 40 in the pool.
- With no QR code, what the crew scans is open (⚠ RQ5).
- Order cylinders keep the pack's numbering against the locked order ("DHA 3/6"). The pack's numbering for top-up spares ("DHA 7", with no total) has no top-ups left to serve ([`DECISIONS.md`](../scope/DECISIONS.md) §Where the older docs disagree).

## Follow-up

- What the spare tags are for now that there are no top-ups. They might serve cylinders given beyond the order, such as extra Gas24 stock (⚠ RQ6), but Graeme's answer gives such cylinders handwritten tags. To confirm with Gas24 and Fuel Management.
