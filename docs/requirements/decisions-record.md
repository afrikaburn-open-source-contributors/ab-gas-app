# Decisions record

Parent: [Requirements](requirements.md)

Product decisions (WHAT / WHY) for the Gas App, and the questions still open.
Engineering decisions (HOW) live in
[`../engineering-decisions/`](../engineering-decisions/README.md). How to add or
change a record: [`AGENTS.md`](AGENTS.md).

The v1.0 scope pack notes that nothing in this app had yet been decided in a meeting.
Its fixed requirements (B1–B8, from Graeme's brief) are in
[`requirements.md`](requirements.md) §6. Its working answers (W1–W12) were recorded
below as **proposed** decisions: the pack and its wireframes assume them. Graeme answered
them on 2026-12-14; each record now says whether he accepted, changed or rejected it.
Status follows his answer: **accepted** when he agreed, with any change recorded beside
the original text; **rejected** when he answered no; **superseded** when his answer
replaced the working answer with a different rule, recorded as a new decision.

## Decisions

| # | Decision | Status | Date | Pack ID |
| --- | --- | --- | --- | --- |
| [001](decisions-record/decision-001-accepted-decision-record-format.md) | Record decisions as decision records | accepted | 2026-12-13 | — |
| [002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md) | Freeze the v1.0 scope pack | accepted | 2026-12-13 | — |
| [003](decisions-record/decision-003-superseded-how-the-100-kg-limit-is-counted.md) | How the 100 kg limit is counted | superseded | 2026-11-25 | W1 |
| [004](decisions-record/decision-004-accepted-tracked-payment-mode-first.md) | Tracked payment mode first | accepted | 2026-11-25 | W2 |
| [005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md) | Bank details only at refund time | accepted | 2026-11-25 | W3 |
| [006](decisions-record/decision-006-superseded-the-camp-gas-lead-signs-on-the-crew-s-phone.md) | The Camp Gas Lead signs on the crew's phone | superseded | 2026-11-25 | W4 |
| [007](decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md) | Tie-on tags printed by Gas24, with spares and no QR code | accepted | 2026-11-25 | W5 |
| [008](decisions-record/decision-008-rejected-top-ups-are-booked-ahead-against-a-cut-off.md) | Top-ups are booked ahead against a cut-off | rejected | 2026-11-25 | W6 |
| [009](decisions-record/decision-009-superseded-a-swap-takes-no-new-deposit.md) | A swap takes no new deposit | superseded | 2026-11-25 | W7 |
| [010](decisions-record/decision-010-rejected-every-top-up-is-a-new-tagged-cylinder.md) | Every top-up is a new tagged cylinder | rejected | 2026-11-25 | W8 |
| [011](decisions-record/decision-011-accepted-no-tags-or-deliveries-for-unpaid-orders.md) | No tags and no deliveries for unpaid orders | accepted | 2026-11-25 | W9 |
| [012](decisions-record/decision-012-accepted-only-sealed-full-cylinders-earn-a-gas-credit.md) | Only sealed-full cylinders earn a gas credit | accepted | 2026-11-25 | W10 |
| [013](decisions-record/decision-013-superseded-gas24-keeps-the-deposit-on-unreturned-cylinders.md) | Gas24 keeps the deposit on a cylinder not returned by the deadline | superseded | 2026-11-25 | W11 |
| [014](decisions-record/decision-014-accepted-the-camp-gas-lead-has-an-account.md) | The Camp Gas Lead has an account | accepted | 2026-11-25 | W12 |
| [015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md) | No top-ups: the order is held at the compound and the camp sets its daily numbers | accepted | 2026-12-14 | G8, G9, G16 |
| [016](decisions-record/decision-016-accepted-a-cylinder-can-go-back-to-gas24-at-any-time-for-its-deposit.md) | A cylinder can go back to Gas24 at any time for its deposit | accepted | 2026-12-14 | G10 |
| [017](decisions-record/decision-017-accepted-every-kind-of-project-can-order-gas.md) | Every kind of project can order gas | accepted | 2026-12-14 | G3 |
| [018](decisions-record/decision-018-accepted-gas24-uploads-its-own-invoices-with-vat.md) | Gas24 uploads its own invoices, with VAT | accepted | 2026-12-14 | G2 |
| [019](decisions-record/decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md) | The 100 kg limit blocks at every point | superseded | 2026-12-14 | RQ2 |
| [020](decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md) | Gas24 also sees the Camp Lead's name and email | accepted | 2026-12-14 | RQ1 |
| [021](decisions-record/decision-021-accepted-products-are-lpg-9-kg-and-19-kg-and-propane.md) | Products are LPG 9 kg and 19 kg, and propane | accepted | 2026-12-14 | G20 |
| [022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md) | AfrikaBurn staff get read-only and finance roles | accepted | 2026-12-14 | — |
| [023](decisions-record/decision-023-accepted-the-compound-has-no-connection-the-crew-syncs-at-the-central-wifi-box.md) | The compound has no connection; the crew syncs at the central wifi box | accepted | 2026-12-14 | G15 |
| [024](decisions-record/decision-024-accepted-gas24-counts-returns-by-product-and-settles-differences-with-photos.md) | Gas24 counts returns by product, and settles differences with photos | accepted | 2026-12-14 | G11 |
| [025](decisions-record/decision-025-accepted-afrikaburn-approves-gas-purchases.md) | AfrikaBurn approves gas purchases | accepted | 2026-12-14 | — |
| [026](decisions-record/decision-026-accepted-the-project-lead-owns-the-gas-terms.md) | The project lead owns the gas terms | accepted | 2026-12-14 | G21 |
| [027](decisions-record/decision-027-proposed-morning-and-afternoon-slots-and-fuel-management-owns-the-run-plan.md) | Morning and afternoon slots, and Fuel Management owns the run plan | proposed | 2026-12-14 | G7 |
| [028](decisions-record/decision-028-proposed-one-gas24-load-12-to-24-hours-before-the-first-delivery.md) | One Gas24 load, 12 to 24 hours before the first delivery | proposed | 2026-12-14 | G5 |
| [029](decisions-record/decision-029-superseded-the-app-waits-for-the-contributors-app-link.md) | The app waits for the Contributors App link | superseded | 2026-12-14 | G19 |
| [030](decisions-record/decision-030-proposed-key-dates-for-2027.md) | Key dates for 2027 | proposed | 2026-12-14 | G14 |
| [031](decisions-record/decision-031-accepted-gas24-sends-every-camp-a-full-invoice-after-the-event.md) | Gas24 sends every camp a full invoice after the event | accepted | 2026-12-20 | — |
| [032](decisions-record/decision-032-accepted-the-camp-gas-lead-signs-on-the-crew-s-device.md) | The Camp Gas Lead signs on the crew's device | accepted | 2026-12-22 | RQ3 |
| [033](decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md) | The 100 kg limit is a storage rule on site, not an order limit | accepted | 2026-12-22 | B2 |
| [034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md) | AfrikaBurn approves each order by what its gas is for | accepted | 2026-12-22 | — |
| [035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md) | No credit carries over; every camp is refunded | accepted | 2026-12-22 | B5, G12 |
| [036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md) | Gas24 keeps its own prices in the app | accepted | 2026-12-22 | — |
| [037](decisions-record/decision-037-accepted-flame-effects-need-a-gas-safety-plan.md) | Flame effects need a gas safety plan | accepted | 2026-12-22 | — |
| [038](decisions-record/decision-038-accepted-what-each-cylinder-tag-shows.md) | What each cylinder tag shows | accepted | 2026-12-20 | B7 |
| [039](decisions-record/decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md) | Every cylinder is tracked by its tag | accepted | 2026-12-20 | — |
| [040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md) | The ERF and camp code come from placement | accepted | 2026-12-22 | G19 |

## Open questions

Not yet decided. The person or group in **Answered by** gives the answer; the product
owners record the decision ([`GOVERNANCE.md`](../../GOVERNANCE.md)). Full wording: the
pack's [`DECISIONS.md`](scope/DECISIONS.md).

| ID | Question | Answered by | Proposed answer | Blocks |
| --- | --- | --- | --- | --- |
| G1 | **Gas24 API:** documentation, test access, payment confirmation, refunds and reversals; whether the gateway takes foreign cards (they must: decision 004) | Gas24 | Decision 004 | MONEY-005, MONEY-007 |
| G5 | **Lead time** between Gas24's delivery to the compound and the first camp delivery; number of loads; extra stock during the event | Fuel Management + Gas24 | [decision 028](decisions-record/decision-028-proposed-one-gas24-load-12-to-24-hours-before-the-first-delivery.md) (proposed, awaiting Fuel Management) | YEAR-004 |
| G7 | **Deliveries:** days, slots, cut-offs, vehicles, who owns the daily schedule, do missed stops move automatically? | Fuel Management | [decision 027](decisions-record/decision-027-proposed-morning-and-afternoon-slots-and-fuel-management-owns-the-run-plan.md) (proposed, awaiting Fuel Management) | BRIEF-008 |
| G14 | **2027 dates:** event dates, and from them the ordering window, lock date, payment deadline, first delivery and final collection | AfrikaBurn | [decision 030](decisions-record/decision-030-proposed-key-dates-for-2027.md) (proposed; event dates and lock date to confirm) | YEAR-001 to YEAR-007 |
| G17 | **Unused sealed gas: the handling fee and the transport charge.** Is the fee 10% or 15%? The brief says 15% (B4); Graeme (2026-12-22) answered yes to a question that said 15%, then wrote "minus 10 percent". And does "charge for the transport" mean the order's delivery charge, or a further charge for taking the cylinder back? ([decision 035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md)) | Gas24 / product owners | — | BRIEF-004 |
| G20 | **Propane sizes.** The rest of G20 is [decision 021](decisions-record/decision-021-accepted-products-are-lpg-9-kg-and-19-kg-and-propane.md) | Gas24 | — | SCOPE-001 |
| S1 | **One offline field app for Containers and Gas:** build the crew app as a view in the Container App's driver app? | The platform meeting (Ryan, Graeme, Stefan, Fin) | Recommended in [`background/platform-options.md`](scope/background/platform-options.md) | COST-004 |
| S2 | **The shared spine:** what the Quagga Portal exposes (login, camps, ERFs, roles, supplier accounts) and by when. Fallback: import camps from a spreadsheet | Ryan / AfrikaBurn | Login and camp data: [ENG-002](../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md). If the link isn't ready: entry by hand ([decision 040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md)). What it exposes beyond that, and by when, is still open | SCOPE-016, COST-004 |
| S4 | **Gas24's login:** a supplier account in the Quagga Portal's Suppliers app, with two roles: orders and tags, finance | Not named in the pack | **Proposed** in `07` §7.1 | ROLE-005 |
| RQ4 | **Can an order change after it is placed?** Graeme's note on form 1, 1.4: amounts can't be changed once ordered. BRIEF-006 lets orders change until the lock date. Raised in this repository | Product owners | — | BRIEF-006 |
| RQ5 | **What the crew scans.** Tags have no QR code ([decision 007](decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md)), but the pack has the crew scan cylinders at loading, at handover and at the compound. Raised in this repository. Partly answered by [decision 039](decisions-record/decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md): each cylinder is tracked by its tag label; how the crew records it is still open | Gas24 + Fuel Management | — | YEAR-004, RULE-003, OFFLINE-013, PERF-003 |
| RQ6 | **Extra Gas24 stock given to a camp:** the camp signs, Fuel Management adds it, and Gas24 invoices it separately. Graeme wants this confirmed with Gas24 and discussed in a meeting ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)) | Gas24 / product owners | — | RULE-005 |
| RQ9 | **Gas24's prices: who can reject them, and who sets the deposits?** Graeme (2026-12-22): Gas24 sets and locks its own prices, and "we can reject them if they too expensive" ([decision 036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md)). The requirements take "we" as Fuel Management. Raised in this repository | Graeme | — | YEAR-001, RULE-004 |
| RQ11 | **When is placement done?** Tags show each camp's ERF and address ([decision 038](decisions-record/decision-038-accepted-what-each-cylinder-tag-shows.md)) and are printed after the lock date (SCOPE-003). If placement isn't done by then, the tags can't carry them ([decision 040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md)). Raised in this repository | AfrikaBurn / Graeme | — | BRIEF-007, SCOPE-016 |
| RQ8 | **AfrikaBurn's approval: who approves, can they reduce or reject an order, and which uses besides a kitchen are approved automatically?** Graeme's answer of 2026-12-22 says what they check, as his understanding ([decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md)). Raised in this repository | Graeme / AfrikaBurn | — | ROLE-009, SCOPE-017 |
| RQ10 | **Flame effects: what counts, and is the fire safety officer's sign-off recorded?** Graeme (2026-12-22) asks for a gas safety plan "only when using special effects", and a fire safety officer's sign-off at the event before use ([decision 037](decisions-record/decision-037-accepted-flame-effects-need-a-gas-safety-plan.md)). Does anything besides flame effects count? Does the app record the sign-off, and who the officer is? Raised in this repository | Graeme / AfrikaBurn | — | SCOPE-018 |
| L1 | **Licence** for this repository (not a product question, but the product owners are asked). None chosen yet | Product owners | — | — |

## Where the older documents disagree

The pack records where it departs from Graeme's brief and the May 2026 scope (tag numbering,
on-site requests, where handovers are confirmed, cylinder size):
[`DECISIONS.md`](scope/DECISIONS.md) §Where the older docs disagree. Those departures are
part of the pack's requirements, except where Graeme's answers of 2026-12-14 changed
them: on-site requests went with the top-ups ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)),
and the numbering for top-up spares has no top-ups left to serve
([decision 007](decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md)).
