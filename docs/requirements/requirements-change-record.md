# Requirements change record

Parent: [Requirements](requirements.md)

> This log records changes to [`requirements.md`](requirements.md) **only**: what the
> requirements now say, why, and which IDs that affects. Decision records, minutes,
> member and link edits live in their own files.

| Date | Change | IDs |
| --- | --- | --- |
| 2026-12-13 | First requirements, restated from the frozen v1.0 scope pack: goals, scope, users, the year, hard constraints, fixed rules, offline and non-functional rules | All |
| 2026-12-15 | Graeme's product answers of 14 December 2026: no top-ups, own cylinders count, the 100 kg limit always blocks, signing, staff roles, the compound has no connection | GOAL-004, SCOPE-005, SCOPE-007, SCOPE-011 (removed), SCOPE-012, SCOPE-015, ROLE-001, ROLE-002, ROLE-003, ROLE-007, ROLE-008, ROLE-009, YEAR-004, YEAR-005, YEAR-007, CON-001, CON-004, CON-005, BRIEF-002, BRIEF-005, BRIEF-006, RULE-002, RULE-003, ACCESS-003, ACCESS-004, ACCESS-005, ACCESS-006, ACCESS-007, OFFLINE-013, PRIV-002, MONEY-007, PERF-003, SAFETY-001 |
| 2026-12-21 | Gas24 sends every camp a full invoice after the event | YEAR-007 |
| 2026-12-21 | What each cylinder tag shows | BRIEF-007 |
| 2026-12-21 | Every cylinder is tracked by its tag | GOAL-003, YEAR-004 |
| 2026-12-23 | The Camp Gas Lead signs on the crew's device | ROLE-002, RULE-002, RULE-003 |
| 2026-12-23 | Gas24 keeps its own prices in the app | SCOPE-001, YEAR-001, RULE-004, ROLE-005, AUDIT-002 |
| 2026-12-23 | No credit carries over; every camp is refunded | GOAL-005, SCOPE-007, ROLE-001, YEAR-002, YEAR-007, BRIEF-004, BRIEF-005 (removed) |
| 2026-12-23 | The ERF and camp code come from placement | SCOPE-009, SCOPE-016 (added), ROLE-010 (added) |
| 2026-12-23 | The 100 kg limit is a storage rule; AfrikaBurn approves orders by what the gas is for | GOAL-002 (removed), SCOPE-001, SCOPE-015 (removed), SCOPE-017 (added), YEAR-001, CON-003, BRIEF-002, SAFETY-001 (removed), ROLE-009, STRETCH-001 and STRETCH-002 (added) |
| 2026-12-23 | Flame effects need a gas safety plan | SCOPE-018 (added), PRIV-001 |

## 2026-12-13 — First requirements from the v1.0 scope pack
Recorded by: Beyers (maintainer)
Decided by: restated from the pack, no change of intent
Related: [decision 002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md), [`scope/`](scope/README.md)

### What changed
- Created `requirements.md` with every ID in [`requirement-index.md`](requirement-index.md).

### Why
- The pack was frozen. Its overview, offline rules and non-functional rules are restated
  as numbered requirements, each citing the pack section it comes from, so that
  specifications can cite them. The pack's flow, data-model and notification files stay
  requirements in the pack's own words until each milestone restates what it needs.
- Nothing was added that the pack does not say. Where the pack marks something
  **Proposed** or open, the requirement says so too.

## 2026-12-15 — Graeme's product answers of 14 December 2026
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally forms "Container & Gas apps: what we need first", "Container App: product questions" and "Gas App: product questions", submitted 2026-12-14
Related: [decision 003](decisions-record/decision-003-superseded-how-the-100-kg-limit-is-counted.md), [decision 004](decisions-record/decision-004-accepted-tracked-payment-mode-first.md), [decision 005](decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md), [decision 006](decisions-record/decision-006-superseded-the-camp-gas-lead-signs-on-the-crew-s-phone.md), [decision 007](decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md), [decision 008](decisions-record/decision-008-rejected-top-ups-are-booked-ahead-against-a-cut-off.md), [decision 009](decisions-record/decision-009-superseded-a-swap-takes-no-new-deposit.md), [decision 010](decisions-record/decision-010-rejected-every-top-up-is-a-new-tagged-cylinder.md), [decision 011](decisions-record/decision-011-accepted-no-tags-or-deliveries-for-unpaid-orders.md), [decision 012](decisions-record/decision-012-accepted-only-sealed-full-cylinders-earn-a-gas-credit.md), [decision 013](decisions-record/decision-013-superseded-gas24-keeps-the-deposit-on-unreturned-cylinders.md), [decision 014](decisions-record/decision-014-accepted-the-camp-gas-lead-has-an-account.md), [decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md), [decision 016](decisions-record/decision-016-accepted-a-cylinder-can-go-back-to-gas24-at-any-time-for-its-deposit.md), [decision 017](decisions-record/decision-017-accepted-every-kind-of-project-can-order-gas.md), [decision 018](decisions-record/decision-018-accepted-gas24-uploads-its-own-invoices-with-vat.md), [decision 019](decisions-record/decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md), [decision 020](decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md), [decision 021](decisions-record/decision-021-accepted-products-are-lpg-9-kg-and-19-kg-and-propane.md), [decision 022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md), [decision 023](decisions-record/decision-023-accepted-the-compound-has-no-connection-the-crew-syncs-at-the-central-wifi-box.md), [decision 024](decisions-record/decision-024-accepted-gas24-counts-returns-by-product-and-settles-differences-with-photos.md), [decision 025](decisions-record/decision-025-accepted-afrikaburn-approves-gas-purchases.md), [decision 026](decisions-record/decision-026-accepted-the-project-lead-owns-the-gas-terms.md); proposed [decision 027](decisions-record/decision-027-proposed-morning-and-afternoon-slots-and-fuel-management-owns-the-run-plan.md), [decision 028](decisions-record/decision-028-proposed-one-gas24-load-12-to-24-hours-before-the-first-delivery.md), [decision 029](decisions-record/decision-029-superseded-the-app-waits-for-the-contributors-app-link.md) and [decision 030](decisions-record/decision-030-proposed-key-dates-for-2027.md)

### What changed
- No top-ups ([decision 015](decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)): changed GOAL-004, SCOPE-005, SCOPE-012, ROLE-001, ROLE-002, YEAR-005, BRIEF-002 and ACCESS-005, and the purpose in §1. Graeme names the Camp Lead for changing the next day's numbers; whether the Camp Gas Lead can too is flagged in ROLE-002. Whether a change to the daily numbers is checked against the limit (BRIEF-002), and what the crew sees of money (ACCESS-005), are left open.
- Own cylinders count towards the limit ([decision 003](decisions-record/decision-003-superseded-how-the-100-kg-limit-is-counted.md)): removed SCOPE-011 and added SCOPE-015.
- The 100 kg limit always blocks ([decision 019](decisions-record/decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md)): changed BRIEF-002 and SAFETY-001.
- Signing: the crew's phone was rejected ([decision 006](decisions-record/decision-006-superseded-the-camp-gas-lead-signs-on-the-crew-s-phone.md)): changed RULE-002 and RULE-003, with the device left open (⚠ RQ3).
- Staff roles, with read-only access stopping at bank details ([decision 022](decisions-record/decision-022-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md), [decision 025](decisions-record/decision-025-accepted-afrikaburn-approves-gas-purchases.md)): changed ROLE-007 and ACCESS-006; added ROLE-008 and ROLE-009.
- What Gas24 sees ([decision 020](decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)): changed CON-004 and ACCESS-003.
- The compound has no connection ([decision 023](decisions-record/decision-023-accepted-the-compound-has-no-connection-the-crew-syncs-at-the-central-wifi-box.md)): changed CON-001 and ROLE-003.
- Flagged answers that conflict with the brief or the pack, without changing their meaning: BRIEF-005, SCOPE-007, ROLE-001 and YEAR-007 (⚠ G12); BRIEF-006 (⚠ RQ4); YEAR-004, OFFLINE-013 and PERF-003 (⚠ RQ5).
- Updated links to the renamed decisions 003 to 014 in CON-005, ACCESS-004, ACCESS-007, PRIV-002 and MONEY-007, and removed "proposed" where they were accepted.

### Why
- Graeme answered the pack's working answers W1 to W12 and open questions G2, G3, G4, G6, G8 to G11, G13, G15, G16, G18, G20, G21, S3, RQ1 and RQ2. Each answer is a decision record; these are the requirements those decisions change.
- His answers to G5, G7, G14 and G19 are recorded as proposed decisions and change no requirement yet: three ask for confirmation, and G14's event dates conflict with its other dates.

## 2026-12-21 — Gas24 sends every camp a full invoice after the event
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #14](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/14), 2026-12-20
Related: [decision 031](decisions-record/decision-031-accepted-gas24-sends-every-camp-a-full-invoice-after-the-event.md), [decision 018](decisions-record/decision-018-accepted-gas24-uploads-its-own-invoices-with-vat.md)

### What changed
- YEAR-007: each camp gets a full invoice from Gas24 after the event, as well as its statement.

### Why
- Graeme's feedback on the demo says camps need a full invoice from Gas24 after the event. Decision 018 already has Gas24 upload its own invoices; this says when.

## 2026-12-21 — What each cylinder tag shows
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #21](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/21), 2026-12-20
Related: [decision 038](decisions-record/decision-038-accepted-what-each-cylinder-tag-shows.md), [decision 007](decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md)

### What changed
- BRIEF-007: the tag also shows the camp's name, address and ERF, the gas, the size and the Gas Lead's name.

### Why
- Graeme listed what Gas24 prints on each tag. It adds the Gas Lead's name to the pack's tag, and keeps the address and the ERF apart.

## 2026-12-21 — Every cylinder is tracked by its tag
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), feedback from the clickable demo, [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22), 2026-12-20
Related: [decision 039](decisions-record/decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md), RQ5

### What changed
- GOAL-003: each cylinder is tracked by its tag label, from delivery to its return.
- YEAR-004: RQ5's flag says the crew records cylinders by their tag label.

### Why
- Graeme's feedback asks for every cylinder's whereabouts to be kept by its label, offline at the camp. It confirms GOAL-003 and partly answers RQ5.

## 2026-12-23 — The Camp Gas Lead signs on the crew's device
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 5
Related: [decision 032](decisions-record/decision-032-accepted-the-camp-gas-lead-signs-on-the-crew-s-device.md), [decision 006](decisions-record/decision-006-superseded-the-camp-gas-lead-signs-on-the-crew-s-phone.md) (superseded), RQ3

### What changed
- ROLE-002 and RULE-002: the Camp Gas Lead always signs on the Fuel Management crew's phone or tablet, never their own. RQ3 is closed.
- RULE-003: the photo for a refused signature now cites decision 032, which carries it over from the superseded decision 006.

### Why
- Graeme's demo feedback ([issue #15](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/15)) put signing on the crew's device, reversing his answer to decision 006. Asked to confirm, he answered "yes alway [sic] the delivery gas phone or tabet [sic]".

## 2026-12-23 — Gas24 keeps its own prices in the app
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 4
Related: [decision 036](decisions-record/decision-036-accepted-gas24-keeps-its-own-prices-in-the-app.md), RQ9

### What changed
- SCOPE-001, YEAR-001, RULE-004, ROLE-005 and AUDIT-002: Gas24 enters its own prices and locks them before ordering opens; Fuel Management can reject prices that are too expensive. RQ9 narrows to who can reject them, and who sets the deposits.

### Why
- Graeme's demo feedback ([issue #18](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/18)) asked for Gas24 to change its prices in the app. Asked who approves and whether prices can change, he answered that they are Gas24's prices, "we can reject them if they too expensive", and Gas24 will "lock them before ordering takes place".

## 2026-12-23 — No credit carries over; every camp is refunded
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 3
Related: [decision 035](decisions-record/decision-035-accepted-no-credit-carries-over-every-camp-is-refunded.md), [decision 012](decisions-record/decision-012-accepted-only-sealed-full-cylinders-earn-a-gas-credit.md), G12, G17

### What changed
- Removed BRIEF-005 (a refund or a credit carried to next year).
- GOAL-005, SCOPE-007 and YEAR-007: deposits and refunds, with every refund closed out within the year; no credit.
- ROLE-001 and YEAR-002: camps no longer set a refund preference.
- BRIEF-004: unused sealed gas is refunded less a handling fee, and Gas24 charges for the transport. Both amounts are open (⚠ G17).
- The list of terms at the top no longer includes credit.

### Why
- Graeme's demo feedback ([issue #17](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/17)) asked for the credit option to go. Asked to confirm, he answered "yes to all. All refunds must be closed out per year".

## 2026-12-23 — The ERF and camp code come from placement
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 6
Related: [decision 040](decisions-record/decision-040-accepted-the-erf-and-camp-code-come-from-placement.md), [decision 029](decisions-record/decision-029-superseded-the-app-waits-for-the-contributors-app-link.md) (superseded), G19, S2

### What changed
- Added SCOPE-016: each project's ERF number, camp code and address come from placement, automatically from the Contributors App if possible, otherwise entered by the theme camp wranglers or the Camp Lead. G19 is closed.
- Added ROLE-010, the theme camp wrangler, who enters them by hand.
- SCOPE-009: registration and placement themselves stay out of V1; it now points to SCOPE-016.
- New open question RQ11: whether placement is done before tags are printed.

### Why
- Graeme's demo feedback ([issue #19](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/19)) asked for the ERF and camp code to arrive from placement. Asked to confirm, he answered yes, ideally automatically, otherwise entered by the wranglers or the Camp Lead.

## 2026-12-23 — The 100 kg limit is a storage rule; AfrikaBurn approves orders by what the gas is for
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answers 1 and 2. STRETCH-001 and STRETCH-002 moved to stretch goals by the maintainers on 2026-12-23, for the product owners to confirm
Related: [decision 033](decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md), [decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md), [decision 003](decisions-record/decision-003-superseded-how-the-100-kg-limit-is-counted.md) and [decision 019](decisions-record/decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md) (superseded), RQ8

### What changed
- The 100 kg limit is a storage rule on site, not an order limit ([decision 033](decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)): changed SCOPE-001, YEAR-001, CON-003 and BRIEF-002; removed GOAL-002 (no camp over 100 kg), SCOPE-015 (own cylinders declared for the limit) and SAFETY-001 (the limit enforced at every point).
- AfrikaBurn approves each order by what its gas is for ([decision 034](decisions-record/decision-034-accepted-afrikaburn-approves-each-order-by-what-its-gas-is-for.md)): added SCOPE-017 and changed ROLE-009. Who approves, and what they can do, is RQ8.
- Added §19 Stretch goals, with STRETCH-001 (messaging and scheduling a chat with a Camp Lead) and STRETCH-002 (reminders to approvers).

### Why
- Graeme's demo feedback ([issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16)) said a project orders the gas it needs and AfrikaBurn signs off orders. Asked to confirm, he answered yes to the first, and said the approval checks what the gas is for.
- Messaging, scheduling and reminders are new features that the approval doesn't need, so they are stretch goals rather than V1's core.

## 2026-12-23 — Flame effects need a gas safety plan
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answers 8 and 2
Related: [decision 037](decisions-record/decision-037-accepted-flame-effects-need-a-gas-safety-plan.md), RQ10

### What changed
- Added SCOPE-018: a project ordering gas for flame effects adds a gas safety plan to its order, which the AfrikaBurn approver sees with the order.
- PRIV-001: the app also collects the plan's photos, drawings and schematic.
- RQ10 narrows to what counts besides flame effects, and whether the app records the fire safety officer's sign-off.

### Why
- Graeme's demo feedback ([issue #20](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/20)) asked for each camp to describe how it stores and uses its gas, with photos. Asked to confirm, he answered "Only when using special effects", and listed what the plan holds.
