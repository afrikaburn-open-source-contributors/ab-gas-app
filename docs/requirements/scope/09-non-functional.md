# 09 — Non-functional requirements

Most of this matches the Container App ([`ab-container-app: 09-non-functional.md`](https://github.com/afrikaburn-open-source-contributors/ab-container-app/blob/main/docs/requirements/scope/09-non-functional.md)).
The differences for gas are money-related data, an outside supplier, and safety.

## Devices and browsers
- **Camp:** mobile-first, works from 360 px wide, also on desktop. No horizontal scrolling on phones.
- **Fuel Management admin and Gas24:** desktop, 1280 px and wider.
- **On-site** (crew app, camp on-site view): phones, offline-capable, installable. Current Chrome on Android
  and Safari on iOS at minimum. Camera scanning of QR codes must work offline.
- **Tags** print at the agreed size with no margins added by the browser. **Release lists and manifests**
  print cleanly on A4.

## Offline
See [`06`](06-on-site.md) §6.1. Offline support is required for the crew app and the camp's on-site view only.
Keep it out of the admin and Gas24 surfaces.

## Access control
- Every request is checked **on the server**:
  - camp gas data → members of that camp (Camp Lead, alternates, Camp Gas Lead), Fuel Management, AB admins
  - Gas24 → only camps that have ordered gas this edition, and only the fields in [`07`](07-gas24.md) §7.1
  - Gas24 finance only → bank details, refunds
  - crew → the edition's camps, cylinders and runs (they need all of them offline), but no money beyond the
    top-up amount shown at sign-off
  - read-only staff → read only
- **Bank details** (W3) are visible to Gas24 finance only, never to Fuel Management, AB admins or the camp
  after entry.
- Invite links: single-use, tied to one email, expiring.
- Rate limiting on sign-in, invite and bank-details endpoints.
- Write tests for the access rules first. Include negative cases (Gas24 can't open a camp with no order; a
  crew member can't see bank details; camp A can't see camp B's statement).

## Personal data (POPIA)
- Collect only name, email and phone (plus signoff images). No ID numbers. **No card details, ever** (the
  gateway handles them).
- **Bank details:** only for an EFT refund, only at refund time, encrypted at rest, deleted when the refund is
  marked paid or after 60 days (**Proposed**). The audit log records that they were collected and deleted,
  never the details.
- Phone numbers can be from any country, stored in international format.
- **Phone numbers** are visible to: the person, their camp's leads, Fuel Management, the crew (Camp Gas Leads
  only), and Gas24 (Camp Gas Lead only).
- Sharing with Gas24 is a transfer to a third party. The privacy notice at ordering says so: what Gas24
  receives and why.
- **Retention (Proposed):** signoff images kept for 2 editions, then deleted. Statements and payment records
  kept as long as Gas24 and AB need them for accounting (ask AB).

## Audit
- Append-only logs: StatusEvent (orders, payments, phases, settings, statements, overrides) and
  CylinderEvent (every cylinder movement).
- Every price, fee or setting change records who and when. Prices confirmed by Gas24 record the user.

## Money
- ZAR, integer cents. Totals always calculated on the server.
- Orders are snapshotted on submit and on approved changes.
- The two worked examples in [`02`](02-data-model.md) are automated tests.
- Gateway (if ⚠ G1): never trust an amount from the client; confirm on the server; ignore duplicate
  notifications.
- The app never holds money (B1). It never initiates a transfer itself; refunds are made by Gas24 and recorded.

## Safety
- The 100 kg rule is enforced, not advised (B2), at every point in [`02`](02-data-model.md).
- A leaking cylinder report always shows the emergency instruction first ([`04`](04-camp.md) §4.8).
- Damaged cylinders can't be loaded.

## Time
- Stored in UTC, displayed in SAST (Africa/Johannesburg).
- Offline events keep both the device time and the server time. Cut-offs for camps' own requests use server
  time (W6).

## Reliability around the event
- **Proposed:** a change freeze from 3 days before the Gas24 loads until the last return load is confirmed,
  apart from urgent fixes.
- Daily backups, with a restore tested before the event.
- A staging environment with realistic seed data (camps, orders, cylinders, runs) to rehearse a full event
  offline, including a multi-day offline crew phone.
- Printed release lists are the fallback ([`06`](06-on-site.md) §6.10).

## Performance and scale
- About 100 camps, 400–600 cylinders, 12 event slots, 2–4 vehicles, a handful of crew phones.
- Crew download under 2 MB without photos. Scans must respond in under half a second offline.
- Photo and signature uploads resume or retry, and never lose the queued action.

## Accessibility and outdoor use
- WCAG 2.1 AA contrast. On-site screens are high contrast and readable in direct sun.
- Tap targets of at least 44 px. Tag labels, kg and slot in large type.
- Plain-language copy. Avoid internal terms ("custodian", "stage", "phase") on camp screens.

## Cost and running it
- Volunteer-run: cheap hosting, simple operations. Reuse the Container App's offline engine and the Quagga
  Portal's login and supplier accounts rather than building them again (S1, S2, S4).
- No paid third-party services without the project lead agreeing first. Gas24's gateway is Gas24's cost.
- Settings carry over between editions.
