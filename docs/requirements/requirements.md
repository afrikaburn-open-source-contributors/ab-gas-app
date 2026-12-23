# Requirements — AfrikaBurn Gas App

What the app must do, for whom, and why. **Source of truth**: specifications cite
these IDs, and nothing is built without one ([`../README.md`](../README.md)).

- Every change is logged in the [change record](requirements-change-record.md).
- Every ID is listed in the [requirement index](requirement-index.md).
- Decisions and open questions: [decisions record](decisions-record.md).
- Terms (compound, tag, spare tag, release list, swap, statement): the pack's
  [glossary](scope/01-overview.md#glossary). There are no swaps any more
  ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).

> **What this file covers (2026-12-13).** It restates the scope pack's overview, the
> requirements the pack fixes from Graeme's brief (B1–B8, §6 here), and its offline and
> non-functional rules. The rest of the pack ([`02`](scope/02-data-model.md) data model and
> pricing, [`03`](scope/03-status-rules.md) status rules, [`04`](scope/04-camp.md),
> [`05`](scope/05-fuel-management.md) and [`07`](scope/07-gas24.md) flows,
> [`06`](scope/06-on-site.md) §6.2–6.9, [`08`](scope/08-notifications.md) notifications) and
> the [brief itself](scope/reference/gas-project-app-brief-nov-2026.md) are still requirements
> in their own words: cite them by section. They are restated here milestone by milestone,
> before each milestone's specification is written.
>
> The pack notes that **nothing in this app had yet been decided in a meeting**. Its working
> answers (W1–W12) were recorded as **proposed** decision records. Graeme answered them on
> 2026-12-14, and the requirements that depend on them cite the decision as it now stands. ⚠ G# and RQ# are open questions in the [decisions record](decisions-record.md).
> All of them are taken to the product owners. Nothing is built yet, so every section is ❌.

## Requirement ID conventions

One prefix per section, `PREFIX-NNN`, append-only. A requirement that no longer
applies is struck through and annotated, never deleted or renumbered.

---

# 1. Purpose and goals ❌

Source: [`01-overview.md`](scope/01-overview.md) §The problem, §Goals

Camps cook, heat water and run fire art on LPG, and until now each brought its own
cylinders, with no check on how much gas any one camp holds. AfrikaBurn wants gas
supplied centrally: Gas24 provides tagged cylinders, AfrikaBurn's Fuel Management
team delivers them from a compound on site in the daily numbers each camp sets, collects
the empties on each visit, and takes everything back afterwards ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)). There is no previous app. This app is new,
and is meant to sit on the same shared platform as the Container App (S2).

- **GOAL-001** Camps order and pay for their gas in one pass before the event, see an itemised price, and know when the first delivery comes.
- **GOAL-002** ~~No camp goes over 100 kg, and Fuel Management can show it.~~ (Removed — see change record 2026-12-23)
- **GOAL-003** Every cylinder can be found: where it is, who has it, and what state it is in. Each one is tracked by its tag label, from delivery to its return ([decision 039](decisions-record/decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md)).
- **GOAL-004** Deliveries and collections work with **no signal**, and nothing gets lost.
- **GOAL-005** After the event every camp gets a correct statement within days, and deposits and refunds follow from it without spreadsheets.
- **GOAL-006** Gas24 sees exactly what to prepare, what has been paid, and what came back.

# 2. Scope ❌

Source: [`README.md`](scope/README.md), [`01-overview.md`](scope/01-overview.md) §Not in V1

**In V1:**

- **SCOPE-001** Fuel Management setting up the year: products, deposits, delivery slots and cut-offs; Gas24 entering and locking its own prices ([decision 036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md)).
- **SCOPE-002** Camps ordering and paying Gas24 before the event.
- **SCOPE-003** Locking orders and producing the cylinder tags Gas24 prints.
- **SCOPE-004** Receiving Gas24's stock at the compound.
- **SCOPE-005** Daily deliveries in each camp's daily numbers, collecting empties on the same visit, with offline tools for the crew and the camp ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).
- **SCOPE-006** Event close: collecting every cylinder, counting stock and handing it back to Gas24.
- **SCOPE-007** Final statements: deposits back, refunds for unused sealed gas, and every refund closed out within the year ([decision 035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md)).

**Not in V1:**

- **SCOPE-008** Taking money. Gas24 takes it (BRIEF-001); the app records it.
- **SCOPE-009** Camp registration and placement themselves. The app takes their results: each project's ERF number, camp code and address (SCOPE-016).
- **SCOPE-010** Containers, water and ice.
- **SCOPE-011** ~~Camps' own cylinders, unless ⚠ G6 decides they count towards the limit.~~ (Removed — see change record 2026-12-15)
- **SCOPE-012** Refilling and top-ups on site. A camp orders all its gas before the event, and the order is delivered in its daily numbers ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).
- **SCOPE-013** SMS or WhatsApp. Email and in-app banners only.
- **SCOPE-014** Real-time tracking of vehicles.

**In V1, added 2026-12-15:**

- **SCOPE-015** ~~Camps' own cylinders: declared when ordering, and counted towards the 100 kg limit.~~ (Removed — see change record 2026-12-23)

**In V1, added 2026-12-23:**

- **SCOPE-016** **Each project's ERF number, camp code and address, from placement**: automatically from the Contributors App if possible, otherwise entered in the app by the theme camp wranglers (ROLE-010), or by the Camp Lead once placement gives them out ([decision 040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md)).
- **SCOPE-017** **What the gas is for.** Each order says what its gas is for. Kitchen use is approved automatically; AfrikaBurn approves flame-effect orders after checking in with the project and confirming it has planned its gas sign-off ([decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md)).
- **SCOPE-018** **A gas safety plan for flame effects.** A project ordering gas for flame effects adds a plan to its order: a description of the gas system, photos and drawings, how the cylinders are protected from tampering, the gas-rated equipment, and the layout as a schematic. The AfrikaBurn approver (ROLE-009) sees it with the order ([decision 037](decisions-record/decision-037-accepted-flame-effects-need-a-gas-safety-plan.md)).

# 3. Users and roles ❌

Source: [`01-overview.md`](scope/01-overview.md) §Users and roles

- **ROLE-001** **Camp Lead**: the camp's main contact, plus alternate contacts with the same rights. Phone or desktop, online before the event. Sets the Camp Gas Lead, orders, pays, sees the statement, and changes the next day's delivery numbers at the wifi box ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).
- **ROLE-002** **Camp Gas Lead**: named by the camp; may be the Camp Lead. Phone, offline on site. Everything the Camp Lead can do for gas, plus receiving deliveries, and signing for handovers on the Fuel Management crew's phone or tablet ([decision 032](decisions-record/decision-032-accepted-the-camp-gas-lead-signs-on-the-crew-s-device.md)). Has an account ([decision 014](decisions-record/decision-014-accepted-the-camp-gas-lead-has-an-account.md)). Graeme's answer names only the Camp Lead for changing the next day's numbers; whether the Camp Gas Lead can too is to confirm ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)).
- **ROLE-003** **Fuel Management admin**: AfrikaBurn staff or volunteers running gas. Desktop, online (not at the compound, which has no connection: [decision 023](decisions-record/decision-023-accepted-the-compound-has-no-connection-the-crew-syncs-at-the-central-wifi-box.md)). Setup, orders and demand, day board, stock, issues, event close, approving late changes.
- **ROLE-004** **Fuel Management crew**: the team driving the bakkies. Phone, **offline** most of the time. Receives Gas24's stock, loads, delivers, collects, records condition, gets sign-off, takes requests, syncs.
- **ROLE-005** **Gas24**: the supplier, an outside company, with two roles, **orders and tags** and **finance** (S4: **Proposed** in [`07-gas24.md`](scope/07-gas24.md) §7.1). Desktop, online. Sets its prices, sees orders, prints tags, marks payments, invoices, confirms returns, signs off statements, refunds.
- **ROLE-006** **AfrikaBurn admin**: users and roles, and corrections with an audit trail.
- **ROLE-007** **Read-only staff**: people who can see everything except bank details (ACCESS-004) and change nothing, such as the project lead, administrators and AfrikaBurn staff ([decision 022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).
- **ROLE-008** **AfrikaBurn finance**: a finance role held by the same kinds of people, the same as in the Container App, and separate from Gas24's finance role (ROLE-005). What it can see and change is still open ([decision 022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).
- **ROLE-009** **AfrikaBurn approver**: approves each gas order by what its gas is for (SCOPE-017). Who approves, and what they can do, is still open (⚠ RQ8).
- **ROLE-010** **Theme camp wrangler**: AfrikaBurn's placement team. Desktop, online. Enters each project's ERF number, camp code and address when they don't arrive from the Contributors App, when an email asks them to ([decision 040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md)).

# 4. The year ❌

Source: [`01-overview.md`](scope/01-overview.md) §The year at a glance. Dates are examples until ⚠ G14.

- **YEAR-001** **Setup:** Gas24 enters its prices, and Fuel Management can reject them if too expensive (⚠ RQ9). Fuel Management sets products, deposits, slots, cut-offs and dates. Gas24 locks its prices, then ordering opens ([decision 036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md)).
- **YEAR-002** **Ordering:** camps enter details and name the Camp Gas Lead, order, plan deliveries and pay. Fuel Management watches orders and demand by slot. Gas24 marks payments and issues invoices.
- **YEAR-003** **Locked:** Fuel Management locks orders, approves changes and chases unpaid orders. Camps see their order and its tags and pay by the payment deadline. Gas24 prints tags, prepares cylinders and plans loads to the compound.
- **YEAR-004** **Compound:** Gas24 delivers to the compound; the crew receives the loads and scans them in against the manifest (⚠ RQ5: the tags have no QR code; each cylinder is tracked by its tag label, [decision 039](decisions-record/decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md)).
- **YEAR-005** **Event:** camps receive deliveries in their daily numbers and sign for handovers; the Camp Lead changes the next day's numbers at the wifi box ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)). Fuel Management runs the day board: release lists, runs, requests, issues.
- **YEAR-006** **Close:** final collection of every cylinder, a compound count, and the handover back to Gas24, which counts what came back and confirms seals.
- **YEAR-007** **Settle:** each camp gets its statement (refund or amount due), and a full invoice from Gas24 ([decision 031](decisions-record/decision-031-accepted-gas24-sends-every-camp-a-full-invoice-after-the-event.md)). Gas24 signs off statements and makes the refunds, and every refund is closed out within the year ([decision 035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md)). Fuel Management chases missing cylinders until the return deadline.

# 5. Hard constraints ❌

Source: [`01-overview.md`](scope/01-overview.md) §Hard constraints

- **CON-001** **No signal on site.** Only the central wifi box has a connection during the event; the compound has none ([decision 023](decisions-record/decision-023-accepted-the-compound-has-no-connection-the-crew-syncs-at-the-central-wifi-box.md)). The crew app and the camp's on-site view work offline and queue everything until they reach a connection.
- **CON-002** **The platform never holds money** (BRIEF-001).
- **CON-003** **100 kg stored together, at most** (BRIEF-002). Fuel Management's gas team arranges this on site. The app doesn't enforce it, and doesn't limit how much a camp orders or receives ([decision 033](decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)).
- **CON-004** **Gas24 is an outside company.** It sees only its own business: orders, payments, tags, returns, statements. It sees no camp member's details beyond the Camp Gas Lead's name and number and the Camp Lead's name and email ([decision 020](decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)).
- **CON-005** **POPIA:** collect as little personal data as possible. No card details, ever. Bank details only when needed, and only for Gas24 finance (W3: [decision 005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md)).
- **CON-006** **Volunteer-run:** low running costs, simple operations, and paper must still work as a fallback.

# 6. Requirements from the brief ❌

Source: [`DECISIONS.md`](scope/DECISIONS.md) §Requirements from the brief (B1–B8), [`reference/gas-project-app-brief-nov-2026.md`](scope/reference/gas-project-app-brief-nov-2026.md)

- **BRIEF-001** **Gas24 is paid directly.** Camps pay through Gas24's gateway or by EFT to Gas24. The platform never holds money; it records payments, statuses and references, and Gas24 makes refunds. _(B1)_
- **BRIEF-002** **No more than 100 kg of gas is stored together on site.** Fuel Management's gas team manages it; the app doesn't limit how much a camp orders or receives ([decision 033](decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)). _(B2)_
- **BRIEF-003** **Every cylinder carries a deposit**, refunded when the cylinder goes back to Gas24. _(B3)_
- **BRIEF-004** **Unused sealed gas is refunded, less a handling fee**, and Gas24 charges for the transport ([decision 035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md)). Seal state is recorded at collection and confirmed by Gas24. _(B4)_ (⚠ G17)
- **BRIEF-005** ~~**Camps choose a refund or a credit carried to next year.** The credit survives the edition. _(B5)_~~ (Removed — see change record 2026-12-23)
- **BRIEF-006** **Orders can be changed until the lock date.** After that only Fuel Management can approve changes, and every change is logged. _(B6)_ (⚠ RQ4)
- **BRIEF-007** **Every cylinder is tagged** with the camp code and its number, e.g. "DHA 3/6". _(B7)_ The tag also shows the camp's name, address and ERF, the gas, the size and the Gas Lead's name ([decision 038](decisions-record/decision-038-accepted-what-each-cylinder-tag-shows.md)).
- **BRIEF-008** **Fuel Management delivers from the compound**, in slots with daily cut-offs, and collects empties. Camps sign for handovers. _(B8)_

# 7. Rules carried over from the Container App ❌

Source: [`01-overview.md`](scope/01-overview.md) §Lessons carried over from the Container App

- **RULE-001** Every on-site number is shown **"as of [time]"**: nothing on site is real-time. The day board and stock view move only when a crew phone syncs (K1).
- **RULE-002** The Camp Gas Lead always signs for each handover on the Fuel Management crew's phone or tablet, offline at the camp, never on their own phone ([decision 032](decisions-record/decision-032-accepted-the-camp-gas-lead-signs-on-the-crew-s-device.md)).
- **RULE-003** A typed name is not proof: a handover needs a signature, or a photo when the signer won't sign ([decision 032](decisions-record/decision-032-accepted-the-camp-gas-lead-signs-on-the-crew-s-device.md)), plus the scanned cylinders (⚠ RQ5).
- **RULE-004** Gas24 sets its prices and locks them before ordering opens; Fuel Management can reject them if too expensive (⚠ RQ9). Orders are snapshotted ([decision 036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md)).
- **RULE-005** One order, one statement: deposits are settled against everything the camp owes.
- **RULE-006** Phone numbers from any country are accepted.

# 8. Offline ❌

Source: [`06-on-site.md`](scope/06-on-site.md) §6.1, §6.10, [`09-non-functional.md`](scope/09-non-functional.md) §Offline

- **OFFLINE-001** Offline support is required for the **crew app and the camp's on-site view** only. The admin and Gas24 surfaces stay online.
- **OFFLINE-002** A crew phone downloads the edition's slots and products, every camp's code, name, ERF and Camp Gas Lead contact, every cylinder ID and label, today's and tomorrow's runs and release lists, held kg per camp, and open requests.
- **OFFLINE-003** A camp phone downloads its own order, cylinders, held kg, deliveries, slots and cut-offs.
- **OFFLINE-004** Every queued action has a unique ID made on the device, the device time and the user. **The server applies each action exactly once.**
- **OFFLINE-005** Actions are sent in the order they were made. A failed photo upload never loses its action: the action syncs and the photo follows.
- **OFFLINE-006** Conflicts follow [`03-status-rules.md`](scope/03-status-rules.md) track C: latest device time wins, a `sync conflict` issue is raised, and nothing is lost.
- **OFFLINE-007** The app always shows **"Offline · [n] waiting"** or **"Synced [time]"**.
- **OFFLINE-008** A phone cannot sign out with items in its queue: it warns and refuses.
- **OFFLINE-009** The crew syncs before each run (to get the latest requests and release list) and after it. Requests that arrive after a run has left go on the next run (K2).
- **OFFLINE-010** The server never trusts a device clock for the cut-off on a camp's own request. **Proposed:** it does for crew-taken requests.
- **OFFLINE-011** The camp's own held-kg figure is shown with "updated [time]"; the crew's count at the stop is what counts (K3).
- **OFFLINE-012** **Paper fallback:** if the crew app fails, Fuel Management prints release lists, the crew records on paper, and everything is entered afterwards as overrides marked "entered from paper", so statements stay right.
- **OFFLINE-013** QR scanning with the phone camera works offline. (⚠ RQ5: tags have no QR code.)

# 9. Access control ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Access control

- **ACCESS-001** **Every request is checked on the server.**
- **ACCESS-002** A camp's gas data is visible to that camp's members (Camp Lead, alternates, Camp Gas Lead), Fuel Management and AfrikaBurn admins.
- **ACCESS-003** Gas24 sees only camps that ordered gas this edition, and only the fields in [`07-gas24.md`](scope/07-gas24.md) §7.1 ([decision 020](decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)).
- **ACCESS-004** Only Gas24 finance sees bank details and refunds ([decision 005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md)).
- **ACCESS-005** The crew sees the edition's camps, cylinders and runs (they need all of them offline). What it sees of money at sign-off, now that there are no top-ups, is still open ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md) follow-up).
- **ACCESS-006** Read-only staff can read only ([decision 022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).
- **ACCESS-007** Bank details are never visible to Fuel Management, AfrikaBurn admins, or the camp after entry ([decision 005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md)).
- **ACCESS-008** Invite links are single-use, tied to one email, and expire.
- **ACCESS-009** Sign-in, invite and bank-details endpoints are rate-limited.
- **ACCESS-010** Access rules are tested first, including negative cases (Gas24 cannot open a camp with no order; a crew member cannot see bank details; camp A cannot see camp B's statement).

# 10. Personal data (POPIA) ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Personal data

- **PRIV-001** Collect only name, email and phone, plus sign-off images and, for flame effects, the gas safety plan's photos, drawings and schematic (SCOPE-018). No ID numbers. **No card details, ever.**
- **PRIV-002** **Bank details:** only for an EFT refund, only at refund time, encrypted at rest, and deleted when the refund is marked paid or (**Proposed**) after 60 days. The audit log records that they were collected and deleted, never the details ([decision 005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md)).
- **PRIV-003** Phone numbers are stored in international format, from any country.
- **PRIV-004** A phone number is visible to: the person, their camp's leads, Fuel Management, the crew (Camp Gas Leads only) and Gas24 (Camp Gas Lead only).
- **PRIV-005** Sharing with Gas24 is a transfer to a third party. The privacy notice at ordering says what Gas24 receives and why.
- **PRIV-006** **Proposed:** sign-off images are kept for 2 editions, then deleted. Statements and payment records are kept as long as Gas24 and AfrikaBurn need them for accounting (to confirm with AfrikaBurn).

# 11. Audit ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Audit

- **AUDIT-001** Append-only logs of status changes (orders, payments, phases, settings, statements, overrides) and of every cylinder movement.
- **AUDIT-002** Every price, fee or setting change records who made it and when, including the prices Gas24 sets and locks.

# 12. Money ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Money, [`README.md`](scope/README.md) §Conventions

- **MONEY-001** Amounts are South African rand, stored as whole cents.
- **MONEY-002** Every total is calculated on the server.
- **MONEY-003** Orders are snapshotted on submit and on approved changes.
- **MONEY-004** The two worked examples in [`02-data-model.md`](scope/02-data-model.md) are automated tests.
- **MONEY-005** If a gateway is used (⚠ G1): an amount from the browser is never trusted; payment is confirmed on the server; duplicate notifications are ignored.
- **MONEY-006** The app never initiates a transfer. Refunds are made by Gas24 and recorded.
- **MONEY-007** Payment works in tracked mode first: Gas24 marks payments ([decision 004](decisions-record/decision-004-accepted-tracked-payment-mode-first.md)).

# 13. Safety ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Safety

- **SAFETY-001** ~~"The 100 kg rule is enforced, not advised (B2), at every point in `02`."~~ (Removed — see change record 2026-12-23)
- **SAFETY-002** A report of a leaking cylinder always shows the emergency instruction first.
- **SAFETY-003** Damaged cylinders cannot be loaded.
- **SAFETY-004** Weights are the cylinder's **nominal** size in kg, never a measured weight.

# 14. Time ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Time

- **TIME-001** Times are stored in UTC and shown in South African time (Africa/Johannesburg).
- **TIME-002** Offline events keep both the device time and the server time.

# 15. Reliability around the event ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Reliability around the event

- **REL-001** **Proposed:** a change freeze from 3 days before the Gas24 loads until the last return load is confirmed, apart from urgent fixes.
- **REL-002** Daily backups, with a restore tested before the event.
- **REL-003** A staging environment with realistic seed data (camps, orders, cylinders, runs) to rehearse a full event offline, including a multi-day offline crew phone.
- **REL-004** Printed release lists are the fallback (OFFLINE-012).

# 16. Performance and scale ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Performance and scale

- **PERF-001** About 100 camps, 400–600 cylinders, 12 event slots, 2–4 vehicles and a handful of crew phones.
- **PERF-002** A crew phone's download, without photos, is under 2 MB.
- **PERF-003** A scan responds in under half a second, offline. (⚠ RQ5)
- **PERF-004** Photo and signature uploads resume or retry, and never lose the queued action.

# 17. Devices and accessibility ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Devices and browsers, §Accessibility and outdoor use

- **UX-001** Camp: mobile-first, works from 360 px wide, also on desktop; no horizontal scrolling on phones.
- **UX-002** Fuel Management admin and Gas24: desktop, 1280 px and wider.
- **UX-003** On-site surfaces: installable, on current Chrome on Android and Safari on iOS at minimum.
- **UX-004** Tags print at the agreed size with no margins added by the browser. Release lists and manifests print cleanly on A4.
- **UX-005** WCAG 2.1 AA contrast; on-site screens are high-contrast and readable in direct sun.
- **UX-006** Tap targets of at least 44 px; tag labels, kg and slot in large type.
- **UX-007** Plain-language copy. No internal terms ("custodian", "stage", "phase") on camp screens.

# 18. Cost and running it ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Cost and running it

- **COST-001** Cheap hosting and simple operations, suitable for a volunteer team.
- **COST-002** No paid third-party services without the project lead agreeing first. Gas24's gateway is Gas24's cost.
- **COST-003** Settings carry over between editions.
- **COST-004** Reuse the Container App's offline engine and the Quagga Portal's login and supplier accounts rather than building them again (S1, S2, S4).

# 19. Stretch goals ❌

Nice to have. A product owner asked for these, but V1's core problems don't need them, so
they are built after V1's core if there is time. The maintainers moved them here for the
product owners to confirm, and a product owner can move one into V1
([`AGENTS.md`](AGENTS.md) §Stretch goals).

- **STRETCH-001** In-app messages between AfrikaBurn's approvers and a Camp Lead, and scheduling a chat or call in the app ([decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md)).
- **STRETCH-002** Reminders to approvers to approve orders, at the close-off time or periodically as orders come in ([decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md)).
