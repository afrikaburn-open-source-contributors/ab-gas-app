# Decision 038: What each cylinder tag shows
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #21](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/21), 2026-12-20. The demo's feedback form doesn't verify the name given
Status: accepted
Source: brief B7; [`07-gas24.md`](../scope/07-gas24.md) §7.2; [`background/tags-and-labels.md`](../scope/background/tags-and-labels.md)
Related: BRIEF-007, SCOPE-003, CON-004, PRIV-004, [decision 007](decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md), [decision 020](decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)

## Context

The brief tags every cylinder with the camp code and its number, such as "DHA 3/6" (B7, BRIEF-007). [Decision 007](decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md) makes the tags tie-on, printed by Gas24, with no QR code. The pack's tag also shows the camp's name, the gas and size, and the ERF and address as one field ([`background/tags-and-labels.md`](../scope/background/tags-and-labels.md)).

On the demo's Fuel Management page, on 2026-12-20, Graeme listed what Gas24 prints on each tag it attaches to a cylinder, and suggested a one-line form of it. In this repository's fictional cast, his example reads:

| Field | Example |
| --- | --- |
| Camp | The Department of Homely Affairs |
| Bottle code | DHA 1/30 |
| Camp address | 8ish & F |
| Camp ERF | DHA005 |
| Gas | LPG |
| Size | 19 kg |
| Gas Lead | Alice Hatter |

One line: `DHA 1/30 : 8ish&F : DHA005 : LPG : 19kg : Alice Hatter`. His own example names two people as the Gas Lead. He adds: "Gas alternative is not listed on the label".

## Decision

**Each tag shows the camp's name, the bottle code (camp code and number, "DHA 1/30"), the camp's address, the camp's ERF, the gas, the size and the Gas Lead's name.** The address and the ERF are separate fields.

## Alternatives considered

- The pack's tag: the same fields without the Gas Lead's name, with the ERF and address in one field, and a QR code that decision 007 removed.

## Consequences

- BRIEF-007 now says what the tag shows besides the bottle code.
- The Gas Lead's name is printed on a cylinder that stands at the camp, where anyone passing can read it. Gas24 already sees the Camp Gas Lead's name ([decision 020](decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)); only the name is printed, never a phone number (PRIV-004).
- The tag layout in [`07-gas24.md`](../scope/07-gas24.md) §7.2 is restated against this decision when the tags milestone is specified.

## Follow-up

These can wait until the tag is designed:

- What "Gas alternative is not listed on the label" means.
- How the ERF is written: as a code like "DHA005", or as "ERF DHA" as in the pack.
- Whether the Gas Lead line holds one name or two.
