# Decision 039: Every cylinder is tracked by its tag
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22), 2026-12-20. The demo's feedback form doesn't verify the name given
Status: accepted
Source: [`05-fuel-management.md`](../scope/05-fuel-management.md) §5.6, [`06-on-site.md`](../scope/06-on-site.md)
Related: GOAL-003, YEAR-004, CON-001, OFFLINE-002, OFFLINE-004, RQ5, [decision 007](decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md)

## Context

GOAL-003 says every cylinder can be found: where it is, who has it, and what state it is in. The pack keeps each cylinder's movements, and lets Fuel Management find a cylinder by its tag ([`05-fuel-management.md`](../scope/05-fuel-management.md) §5.6). It has the crew scan a QR code on each tag, but [decision 007](decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md) took the QR code off the tags, so what the crew scans is open (RQ5).

On the demo's Fuel Management page, on 2026-12-20, Graeme wrote that each cylinder "is tracked by its label" (his example is a camp code and number, like "DHA 1/30"), recorded when it is delivered. The app should show each one in the storage yard, at a camp or project, or back in storage as a returned empty once collected, and keep each cylinder's whereabouts "registered at all times". Handovers are signed at the camp with no internet; they are saved offline and update the app once back in connectivity.

## Decision

**Every cylinder is tracked by its tag label**, from delivery to its return: in the storage yard, at the camp, or back in storage as a returned empty. Each handover at a camp is recorded offline and reaches the app when the device that recorded it gets a connection.

## Alternatives considered

None raised.

## Consequences

- GOAL-003 now says cylinders are tracked by their tag label. The pack already tracks each cylinder and works offline (CON-001, OFFLINE-002, OFFLINE-004); this confirms it.
- RQ5 is partly answered: the crew records each cylinder by its tag label. How they record it quickly without a QR code (typing it, or picking it from a list) is still open.
- Whose device records the signing: RQ3 ([issue #15](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/15)).

## Follow-up

- Question 5 to Graeme (RQ3): whose device "the gas leads terminal" means.
- How the crew records a tag label without a QR code (RQ5), with Gas24 and Fuel Management.
