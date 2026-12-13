# Decisions record

Parent: [Requirements](requirements.md)

Product decisions (WHAT / WHY) for the Gas App, and the questions still open.
Engineering decisions (HOW) live in
[`../engineering-decisions/`](../engineering-decisions/README.md). How to add or
change a record: [`AGENTS.md`](AGENTS.md).

The v1.0 scope pack notes that nothing in this app had yet been decided in a meeting.
Its fixed requirements (B1–B8, from Graeme's brief) are in
[`requirements.md`](requirements.md) §6. Its working answers (W1–W12) are recorded
below as **proposed** decisions: the pack and its wireframes assume them, and the
product owners accept, change or reject each one.

## Decisions

| # | Decision | Status | Date | Pack ID |
| --- | --- | --- | --- | --- |
| [001](decisions-record/decision-001-accepted-decision-record-format.md) | Record decisions as decision records | accepted | 2026-12-13 | — |
| [002](decisions-record/decision-002-accepted-freeze-the-scope-pack-as-a-source.md) | Freeze the v1.0 scope pack as a source | accepted | 2026-12-13 | — |
| [003](decisions-record/decision-003-proposed-how-the-100-kg-limit-is-counted.md) | How the 100 kg limit is counted | proposed | 2026-11-25 | W1 |
| [004](decisions-record/decision-004-proposed-tracked-payment-mode-first.md) | Tracked payment mode first | proposed | 2026-11-25 | W2 |
| [005](decisions-record/decision-005-proposed-bank-details-only-at-refund-time.md) | Bank details only at refund time | proposed | 2026-11-25 | W3 |
| [006](decisions-record/decision-006-proposed-the-camp-gas-lead-signs-on-the-crew-s-phone.md) | The Camp Gas Lead signs on the crew's phone | proposed | 2026-11-25 | W4 |
| [007](decisions-record/decision-007-proposed-spare-pre-numbered-tags-for-top-ups.md) | Spare pre-numbered tags for top-ups | proposed | 2026-11-25 | W5 |
| [008](decisions-record/decision-008-proposed-top-ups-are-booked-ahead-against-a-cut-off.md) | Top-ups are booked ahead against a cut-off | proposed | 2026-11-25 | W6 |
| [009](decisions-record/decision-009-proposed-a-swap-takes-no-new-deposit.md) | A swap takes no new deposit | proposed | 2026-11-25 | W7 |
| [010](decisions-record/decision-010-proposed-every-top-up-is-a-new-tagged-cylinder.md) | Every top-up is a new tagged cylinder | proposed | 2026-11-25 | W8 |
| [011](decisions-record/decision-011-proposed-no-tags-or-deliveries-for-unpaid-orders.md) | No tags and no deliveries for unpaid orders | proposed | 2026-11-25 | W9 |
| [012](decisions-record/decision-012-proposed-only-sealed-full-cylinders-earn-a-gas-credit.md) | Only sealed-full cylinders earn a gas credit | proposed | 2026-11-25 | W10 |
| [013](decisions-record/decision-013-proposed-unreturned-cylinders-forfeit-their-deposit.md) | A cylinder not returned by the deadline keeps its deposit | proposed | 2026-11-25 | W11 |
| [014](decisions-record/decision-014-proposed-the-camp-gas-lead-has-an-account.md) | The Camp Gas Lead has an account | proposed | 2026-11-25 | W12 |

## Open questions

Not yet decided. The person or group in **Answered by** gives the answer; the product
owners record the decision ([`GOVERNANCE.md`](../../GOVERNANCE.md)). Full wording: the
pack's [`DECISIONS.md`](../sources/scope/DECISIONS.md).

| ID | Question | Answered by | Proposed answer | Blocks |
| --- | --- | --- | --- | --- |
| G1 | **Gas24 API:** documentation, test access, payment confirmation, refunds and reversals, foreign cards | Gas24 | Decision 004 | MONEY-005, MONEY-007 |
| G2 | **Invoices:** Gas24's template and numbering; does the app generate them or does Gas24 upload its own; is VAT shown? | Gas24 | — | YEAR-002 |
| G3 | **Who can order:** theme camps only, or artworks and mutant vehicles too? | Stefan / AfrikaBurn | — | ROLE-001 |
| G4 | **Tags:** sticker or tie-on, who prints, printer and stock, size, QR code, top-up option | Gas24 + Fuel Management | Decision 007 | BRIEF-007, UX-004 |
| G5 | **Lead time** between Gas24's delivery to the compound and the first camp delivery; number of loads; extra stock during the event | Fuel Management + Gas24 | — | YEAR-004 |
| G6 | **The 100 kg rule:** do part-used and empty cylinders count fully; do camps' own cylinders count? | Fuel Management / AfrikaBurn safety | Decision 003 | BRIEF-002, SAFETY-001 |
| G7 | **Deliveries:** days, slots, cut-offs, vehicles, who owns the daily schedule, do missed stops move automatically? | Fuel Management | — | BRIEF-008 |
| G8 | **On-site requests without signal:** wifi box, crew at the compound, crew at the camp, or all three? | Fuel Management | Decision 008 | OFFLINE-009 |
| G9 | **Swap model:** is every top-up a new tagged cylinder; can a part-used or sealed-full cylinder go out again? | Gas24 + Fuel Management | Decision 010 | SCOPE-012 |
| G10 | **Cylinders not returned or kept:** charge, deadline, who chases | Stefan / Gas24 | Decision 013 | YEAR-007 |
| G11 | **Returns:** how Gas24 confirms what came back, and whose count wins in a dispute | Gas24 | — | YEAR-006 |
| G12 | **Carry-forward credit:** does it expire; what if the camp doesn't order next year? | Gas24 | — | BRIEF-005 |
| G13 | **Unpaid orders after the payment deadline:** no tags and no delivery, or deliver and invoice? | Stefan / Gas24 | Decision 011 | YEAR-003 |
| G14 | **2027 dates:** event dates, and from them the ordering window, lock date, payment deadline, first delivery and final collection | AfrikaBurn | — | YEAR-001 to YEAR-007 |
| G15 | **Connectivity at the compound:** signal or wifi there, or does the crew sync at the wifi box? | Fuel Management | — | CON-001, OFFLINE-009 |
| G16 | **When top-ups are paid:** on the final statement against deposits, or before delivery? | Gas24 | Decision 009 | RULE-005 |
| G17 | **Unused gas credit:** sealed full only; at the price paid; is the 15% on the gas value only? | Gas24 | Decision 012 | BRIEF-004 |
| G18 | **Camp Gas Lead account:** required, or a name and phone number only? | Fuel Management | Decision 014 | ROLE-002 |
| G19 | **Where camps come from:** a shared login and camp registry with another app, or an import? Where does the ERF come from? | Ryan (Contributors App) / AfrikaBurn | — | SCOPE-009 |
| G20 | **Product range:** 9 kg and 19 kg, LPG and propane; any other sizes? (The May scope said 18 kg) | Gas24 | — | SCOPE-001 |
| G21 | **Terms:** wording of the gas terms camps accept when ordering, including safety rules, and who owns it | Stefan / AfrikaBurn safety | — | YEAR-002 |
| S1 | **One offline field app for Containers and Gas:** build the crew app as a view in the Container App's driver app? | Platform meeting: Ryan, Graeme, Stefan, Fin | — | COST-004 |
| S2 | **The shared spine:** what an existing platform could provide (login, camps, ERFs, roles, supplier accounts) and by when; fallback is a spreadsheet import | Platform meeting: Ryan, Graeme, Stefan, Fin | — | SCOPE-009, COST-004 |
| S3 | **Spare tag packs:** how many spares per camp, plus a pool of blank spares | Gas24 + Fuel Management | Decision 007 | BRIEF-007 |
| S4 | **Gas24's login:** a supplier account on an existing platform, with two roles | Product owners | — | ROLE-005 |
| L1 | **Licence** for this repository. None chosen yet | Product owners | — | — |
