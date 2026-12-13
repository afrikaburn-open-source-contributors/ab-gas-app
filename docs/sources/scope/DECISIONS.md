# Requirements, working answers, open questions and scoping backlog

The living log for the Gas App. Started 25 Nov 2026, kept by Fin. **This file overrides every other file in
the folder.** When a question is answered, move it to the right table and update the spec files it affects
(the "Blocks" column says which).

Nothing in this app has been decided in a meeting yet. The **B** table is what Graeme's brief (Nov 2026) fixes.
The **W** table is what this spec and the wireframes assume until someone says otherwise.

---

## Requirements from the brief

| ID | Requirement | What it means for the build |
|---|---|---|
| B1 | **Gas24 is paid directly.** Camps pay through Gas24's gateway or by EFT to Gas24. The platform never holds money. | The app records payments, statuses and references. Refunds are made by Gas24 ([`07`](07-gas24.md) §7.4, §7.7) |
| B2 | **No camp may hold more than 100 kg of gas at any time.** | Checked when ordering, when booking a top-up, and by the crew at every stop ([`02`](02-data-model.md) "The 100 kg rule") |
| B3 | **Every cylinder carries a deposit**, refunded when the cylinder goes back to Gas24. | Deposits are per cylinder on the statement ([`02`](02-data-model.md) pricing rules) |
| B4 | **Unused sealed gas is credited back, less a 15% handling fee.** | Seal state is recorded at collection and confirmed by Gas24 ([`03`](03-status-rules.md) track C) |
| B5 | **Camps choose a refund or credit carried to next year.** | Refund preference on the camp's order; a credit balance that survives the edition ([`02`](02-data-model.md) CreditEntry) |
| B6 | **Orders can be changed until the lock date.** After that, only Fuel Management can approve changes, and every change is logged. | Order status and change requests ([`03`](03-status-rules.md) track A, [`04`](04-camp.md) §4.6) |
| B7 | **Every cylinder is tagged** with the camp code and its number, e.g. "DHA 3/6". | Cylinder records and tag print files ([`02`](02-data-model.md) Cylinder, [`07`](07-gas24.md) §7.2) |
| B8 | **Fuel Management delivers from the compound**, in slots, with daily cut-offs, and collects empties. Camps sign for handovers. | The crew app and day board ([`05`](05-fuel-management.md), [`06`](06-on-site.md)) |

---

## Working answers (Proposed, used in the spec and wireframes)

Each one answers, or stands in for, an open question below. Confirm or replace them before the build starts.

| ID | Working answer | Stands in for | Where |
|---|---|---|---|
| W1 | The 100 kg limit counts the **nominal size of every cylinder** the camp holds, plus any loaded on a vehicle for that camp, full, part-used or empty. Camps' own cylinders aren't counted. | G6, R5 | [`02`](02-data-model.md), A3, B2, C4 |
| W2 | **Tracked payment mode first.** Gas24 marks payments by hand (or from a bank statement CSV). The gateway is switched on when Gas24's API is confirmed. | G1, R12 | [`07`](07-gas24.md) §7.4, D1, E2 |
| W3 | **Bank details only at refund time,** and only for camps that need an EFT refund. Seen by Gas24 finance only, deleted after the refund is paid. | R6 | [`07`](07-gas24.md) §7.7, B4, E3 |
| W4 | **The Camp Gas Lead signs on the crew's phone.** No sign-off in the camp's own app. | R2 | [`06`](06-on-site.md) §6.5, C5 |
| W5 | **Spare pre-numbered tags for top-ups.** Gas24 prints each camp's pack with its order tags plus spares (DHA 7, DHA 8…). The crew links a spare to a full cylinder when loading it. | G4, R3, option A in [`background/tags-and-labels.md`](background/tags-and-labels.md) | [`07`](07-gas24.md) §7.2, C3, E4 |
| W6 | **Top-ups are booked ahead, at the wifi box or with the crew,** against a cut-off. A request that arrives after the cut-off goes to the next open slot. | G8, R1 | [`04`](04-camp.md) §4.8, B2, B3 |
| W7 | **A swap takes no new deposit.** The deposit on the empty carries to the full cylinder. Top-ups and their delivery charges go on the final statement and are settled against deposits after the event. | G16 | [`02`](02-data-model.md) pricing rules, B2, B4 |
| W8 | **Every top-up is a new tagged cylinder** for that camp. Collected cylinders (empty, part-used or sealed full) go back to the compound and then to Gas24. Nothing goes out again to a camp in the same edition. | G9, R4 | [`03`](03-status-rules.md) track C |
| W9 | **No tags and no deliveries for unpaid orders.** Fuel Management can override for a named camp, with a reason. | G13, R10 | [`03`](03-status-rules.md) track B, E1 |
| W10 | **Only sealed-full cylinders earn a gas credit,** at the gas price the camp paid, less 15%. Part-used and empty cylinders earn the deposit back only. | G17, R8 | [`02`](02-data-model.md) pricing rules, D6 |
| W11 | **A cylinder not back by the return deadline keeps its deposit** (Gas24 keeps it). Fuel Management chases until the deadline. | G10 | [`05`](05-fuel-management.md) §5.7, D5 |
| W12 | **The Camp Gas Lead has an account** (as the Container App's collection person does, Container D3), so they can use the on-site view. | G18 | [`04`](04-camp.md) §4.2 |

---

## Open questions

| ID | Question | Owner | Blocks |
|---|---|---|---|
| G1 | **Gas24 API.** Documentation, test access, how payments are confirmed (webhook?), card refunds and reversals, whether foreign cards work. | Gas24 | Payment mode, refunds ([`07`](07-gas24.md) §7.4, §7.7). W2 is the baseline |
| G2 | **Invoices.** Gas24's template and numbering. Does the app generate the invoice, or does Gas24 upload its own? Is VAT shown? | Gas24 | [`07`](07-gas24.md) §7.5 |
| G3 | **Who can order.** Theme camps only, or artworks and mutant vehicles too (fire art uses a lot of gas, under fire safety rules)? | Stefan / AB | Camp eligibility ([`04`](04-camp.md) §4.1, D1) |
| G4 | **Tags.** Sticker or tie-on, who prints, printer and label stock, size, QR code yes or no, top-up option A/B/C. | Gas24 + Fuel Mgmt | Print files ([`07`](07-gas24.md) §7.2). W5 is the baseline |
| G5 | **Lead time** between Gas24 delivering to the compound and the first camp delivery. How many Gas24 loads, and can Fuel Management call for more stock during the event? | Fuel Mgmt + Gas24 | Receiving ([`06`](06-on-site.md) §6.3), stock ([`05`](05-fuel-management.md) §5.6) |
| G6 | **The 100 kg rule.** Does a part-used or empty cylinder count fully? Do camps' own cylinders count, and if so how are they declared? | Fuel Mgmt / AB safety | [`02`](02-data-model.md). W1 is the baseline |
| G7 | **Deliveries.** Days, slots, cut-offs, vehicles and cylinders per vehicle, who owns the daily schedule, and whether a missed stop moves to the next run automatically. | Fuel Mgmt | Edition settings, day board ([`05`](05-fuel-management.md) §5.5) |
| G8 | **On-site requests without signal.** Wifi box only, crew at the compound, crew at the camp, or all three? | Fuel Mgmt | [`04`](04-camp.md) §4.8. W6 is the baseline |
| G9 | **Swap model.** Is every top-up a new tagged cylinder? Can a part-used or sealed-full cylinder go out again? | Gas24 + Fuel Mgmt | Cylinder track ([`03`](03-status-rules.md)). W8 is the baseline |
| G10 | **Cylinders not returned or kept.** Charge, deadline, who chases. | Stefan / Gas24 | Event close ([`05`](05-fuel-management.md) §5.7). W11 is the baseline |
| G11 | **Returns.** How Gas24 confirms what came back (scan or count), and whose count wins in a dispute. | Gas24 | [`07`](07-gas24.md) §7.6 |
| G12 | **Carry-forward credit.** Gas24 holds it. Does it expire? What if the camp doesn't order next year? | Gas24 | [`02`](02-data-model.md) CreditEntry, [`07`](07-gas24.md) §7.7 |
| G13 | **Unpaid orders after the payment deadline.** No tags and no delivery, or deliver and invoice? | Stefan / Gas24 | [`03`](03-status-rules.md) track B. W9 is the baseline |
| G14 | **2027 dates.** Event dates (shared with Container Q10), and from them the ordering window, lock date, payment deadline, first delivery and final collection. | AB | Edition settings |
| G15 | **Connectivity at the Fuel Management compound.** Is there signal or wifi there, or does the crew sync at the central wifi box? | Fuel Mgmt | Sync points ([`06`](06-on-site.md) §6.1) |
| G16 | **When top-ups are paid.** On the final statement, against deposits (W7), or before delivery? Gas24 carries the risk of a camp owing money after the event. | Gas24 | Pricing rules, statements |
| G17 | **Unused gas credit.** Sealed full only? At the price paid? Is the 15% on the gas value only? | Gas24 | [`02`](02-data-model.md) pricing rules. W10 is the baseline |
| G18 | **Camp Gas Lead account.** Required, or can the Camp Gas Lead be a name and phone number only? | Fuel Mgmt | [`04`](04-camp.md) §4.2. W12 is the baseline |
| G19 | **Where camps come from.** Shared login and camp registry with the Quagga Portal, or an import (the same question as Container Q8)? Where does the ERF come from? | Ryan / AB | Sign-in, camp records ([`04`](04-camp.md) §4.1) |
| G20 | **Product range.** 9 kg and 19 kg, LPG and propane? Any other sizes (48 kg)? R9: the May scope said 18 kg. | Gas24 | Edition settings |
| G21 | **Terms.** Wording of the gas terms camps accept when ordering, including safety rules, and who owns it. | Stefan / AB safety | [`04`](04-camp.md) §4.5 |

---

## To scope

| ID | Item | Status |
|---|---|---|
| S1 | **One offline field app for Containers and Gas.** Container drivers and the Fuel Management crew need the same machinery: download a day's list, work offline, scan or tick, get a sign-off, sync at a wifi point. | Recommended in [`background/platform-options.md`](background/platform-options.md). Needs the platform meeting (Ryan, Graeme, Stefan, Fin) |
| S2 | **The shared spine.** What the Quagga Portal exposes (login, camps, ERFs, roles, supplier accounts) and by when. Fallback: import camps from a spreadsheet. | Open, G19 |
| S3 | **Spare tag packs.** How many spares per camp, plus a pool of blank spares for camps that run out. | Drafted as W5. Confirm numbers with Gas24 and Fuel Mgmt |
| S4 | **Gas24's login.** A supplier account in the Quagga Portal's Suppliers app, with two roles: orders and tags, finance. | Proposed in [`07`](07-gas24.md) §7.1 |

---

## Knock-on effects

| ID | From | Effect | Handled in |
|---|---|---|---|
| K1 | Offline crew (B8) | The day board and stock view only move when a crew phone syncs. Nothing on site is real-time. | Every run shows "last synced"; every stop and stock count shows "as of" ([`05`](05-fuel-management.md) §5.5) |
| K2 | W6 | A top-up booked at the wifi box after the crew last synced won't be on their list. | The crew syncs before each run. Requests that arrive after a run has left go on the next run ([`06`](06-on-site.md) §6.1) |
| K3 | Offline camp view | The camp's "you hold 94 kg" is only as fresh as the camp's last sync. | Shown with "updated [time]". The crew's count at the stop is what counts ([`04`](04-camp.md) §4.8) |
| K4 | W1, W8 | A camp can be over 100 kg at a stop because its own count was stale or it has extra cylinders. | The crew can't hand over cylinders that would take the camp over. They raise an exception ([`06`](06-on-site.md) §6.6) |
| K5 | W7 | A camp can owe Gas24 money after the event (top-ups bigger than deposits plus credit). | The statement shows an amount due, and Gas24 collects it ([`07`](07-gas24.md) §7.7) |

---

## Where the older docs disagree

| Older doc says | This spec says |
|---|---|
| Brief: cylinder numbering "1/10" for every cylinder | Order cylinders are "DHA 3/6" (number of the locked order). Top-up cylinders take spare tags "DHA 7", "DHA 8", because the total isn't known in advance (W5) |
| Brief: camps request deliveries "online" on site | No signal on site. Requests go through the wifi box or the crew (W6) |
| Brief: camp confirms handover "in the app" | On the crew's phone (W4) |
| May scope: 18 kg cylinders | 19 kg, pending G20 |
| `background/tags-and-labels.md` option A: spares have no camp until loaded | Spares are printed per camp in each camp's pack, with a small pool of blank spares as backup (W5, S3) |
