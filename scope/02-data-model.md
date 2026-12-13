# 02 — Data model

This is a logical model. Name the tables, keys and storage however suits your stack. The key split is between
**permanent** records (users, camps, the supplier, credit balances), which carry over every year, and
**per-edition** records (orders, cylinders, runs, statements), which belong to one year.

Camps, users and roles come from the **shared spine** (the Quagga Portal) if it's ready (⚠ G19, S2). This app
owns everything else.

```
User ──< CampMember >── Camp ──< CampEdition (approval, ERF per year)
                          │
                          └──< CreditEntry (permanent ledger, held by Gas24)

Supplier (Gas24) ──< SupplierUser

Edition ──< Product
   │    ──< Slot
   │    ──< GasLoad ──< LoadItem >── Cylinder
   │    ──< Run ──< RunStop ──< DeliveryRequest
   │    ──< ReturnLoad ──< Cylinder
   └──< Order (camp × edition) ──< OrderLine >── Product
              │                ──< PlannedTopUp
              ├── PaymentRecord, Invoice, ChangeRequest
              ├──< Cylinder ──< CylinderEvent (movement log)
              ├──< DeliveryRequest ──< RequestLine
              └── Statement ──< StatementLine
                       └── Refund, BankDetailsRequest
Issue, Signoff, StatusEvent (audit), NotificationLog
```

---

## Permanent records

### User
| Field | Notes |
|---|---|
| name | Display name |
| email | Unique, verified |
| phone | Mobile from any country, stored in international format. Required to be a Camp Gas Lead or crew member |
| sign-in | From the shared spine. **Proposed** fallback: email (magic link) plus Google |
| roles | Camp memberships (CampMember), supplier membership (SupplierUser), and app roles: `fuel_admin`, `fuel_crew`, `ab_admin`, `read_only` |

### Camp
From the shared camp registry (⚠ G19). The Gas App reads it and never edits it.

| Field | Notes |
|---|---|
| name | e.g. "The Department of Homely Affairs" |
| code | e.g. "DHA". Unique, upper case. Printed on every tag. **Must not change after an order is locked** in an edition (tags are printed with it) |
| types | theme camp · artwork · mutant vehicle · other. Which may order is an edition setting (⚠ G3) |
| members | Via CampMember |

### CampMember
User + camp + role: `lead` · `alt_contact` · `gas_lead`. A camp has at most one Camp Gas Lead per edition
(**Proposed**). One person can hold several roles.

### CampEdition (camp × edition)
| Field | Notes |
|---|---|
| registration status | `approved` unlocks ordering. Source: ⚠ G19 |
| ERF and position | e.g. "ERF DHA · 8ish & F". May arrive late. Must exist before the first delivery |

### Supplier and SupplierUser
| Field | Notes |
|---|---|
| Supplier | Name ("Gas24"), contact details, payment instructions (bank details shown to camps for EFT), invoice prefix |
| SupplierUser | User + supplier + role: `orders` (orders, tags, loads, returns) · `finance` (payments, invoices, statements, refunds, bank details). One user can have both |

**Proposed:** this is the Quagga Portal's Suppliers app account (S4).

### CreditEntry (permanent ledger)
One line per movement in a camp's carried-forward credit. Gas24 holds the money; the app only keeps the
ledger (B5, ⚠ G12).

| Field | Notes |
|---|---|
| camp | |
| amount | Positive when credit is added, negative when used |
| edition | The edition it came from or was used in |
| source | `statement` (added at close) · `order` (used on next year's order) · `adjustment` (Gas24 finance, with a note) · `expiry` (⚠ G12) |
| recorded by, at | |

The camp's balance is the sum. It shows on next year's order and is used before payment.

---

## Per-edition records

### Edition
| Field | Notes |
|---|---|
| year | e.g. 2027 |
| event dates | ⚠ G14 |
| gas phase | `setup` → `ordering` → `locked` → `event` → `close` → `closed` (see [`03`](03-status-rules.md)) |
| settings | Below. Copied forward from the previous edition |

### Edition settings (Fuel Management admin; prices confirmed by Gas24)
| Setting | Default (2027 example) |
|---|---|
| Products | See Product. Copied from last year, marked "not confirmed" until Gas24 confirms (⚠ G20) |
| Delivery charge per cylinder delivered | R 60. Charged on every full cylinder delivered, first delivery and top-ups |
| Handling fee on unused sealed gas | 15% (B4) |
| Most gas a camp can hold | 100 kg (B2) |
| How the limit counts | `nominal_all_held` (W1) · `nominal_all_held_plus_own` (camps declare their own cylinders on the order) (⚠ G6) |
| Who can order | Camp types allowed (⚠ G3) |
| Ordering opens / orders close | Mon 1 Feb / Fri 26 Mar, 23:59 |
| Lock date | Fri 2 Apr |
| Payment deadline | Fri 9 Apr |
| Unpaid after the deadline | `no_tags_no_delivery` (W9) · `deliver_and_invoice` (⚠ G13) |
| First delivery days | Which days camps can choose for their first delivery, e.g. Mon 26 – Tue 27 Apr |
| Final collection | Dates and slots, e.g. Mon 3 – Wed 5 May |
| Return deadline | Cylinders not back by then are `outstanding`, e.g. Fri 14 May (W11) |
| Charge for a cylinder not returned | `deposit_kept` (W11) or an amount (⚠ G10) |
| Spare tags per camp | 4 (W5, S3) |
| Blank spare tags (pool) | 40 (S3) |
| Payment mode | `tracked` (W2) · `gateway` (⚠ G1) |
| Top-ups paid | `on_statement` (W7) · `before_delivery` (⚠ G16) |
| Unused gas credit | `sealed_full_only_at_price_paid` (W10) (⚠ G17) |
| Terms text and version | Shown at ordering (⚠ G21) |
| Late-request rule | `next_open_slot` (W6) |

### Product
| Field | Notes |
|---|---|
| name | e.g. "LPG 19 kg" |
| gas | `lpg` · `propane` |
| size | Nominal kg: 9 · 19 (⚠ G20) |
| gas price | e.g. R 640 |
| deposit | e.g. R 750 |
| on sale | Can be ordered this edition |
| confirmed by Gas24 | Who and when. Ordering can't open until every product on sale is confirmed |

2027 example prices (made up):

| Product | Gas | Deposit |
|---|---|---|
| LPG 19 kg | R 640 | R 750 |
| LPG 9 kg | R 320 | R 450 |
| Propane 19 kg | R 720 | R 750 |
| Propane 9 kg | R 360 | R 450 |

### Slot
| Field | Notes |
|---|---|
| date, window | e.g. Wed 28 Apr, 08:00–12:00 ("morning") |
| book-by | The cut-off, e.g. 18:00 the day before for a morning slot, 11:00 the same day for an afternoon slot (⚠ G7) |
| vehicles | Number of bakkies running |
| cylinders per vehicle | e.g. 24 |
| capacity | Calculated: vehicles × cylinders per vehicle, counted as **full cylinders delivered** (empties ride back in the space freed) (**Proposed**) |
| kind | `first_delivery` · `event` · `final_collection` |
| open | Fuel Management can close a slot (weather, breakdown) |

### Order (camp × edition, one per camp per edition)
| Field | Notes |
|---|---|
| reference | `<CAMP CODE>-GAS-<yy>`, e.g. "DHA-GAS-27". Used as the payment reference |
| camp, edition | |
| status | `draft` · `submitted` · `locked` · `cancelled` (see [`03`](03-status-rules.md) track A) |
| Camp Gas Lead | User reference, plus a snapshot of name and phone at submission |
| refund preference | `refund` · `credit` (B5). Can be changed until the statement is signed off |
| first delivery | A slot of kind `first_delivery` |
| planned top-ups | Optional list of PlannedTopUp. Not bookings: they help Fuel Management see demand and remind the camp to book |
| own cylinders declared | Only if the limit counts them (⚠ G6): number and size |
| price snapshot | Taken at submission and again at any approved change: per line gas, deposit, delivery; credit used; total |
| credit used | From the camp's CreditEntry balance, if any |
| terms accepted | Who, when, which version (⚠ G21) |
| payment status | `unpaid` · `part_paid` · `paid` (track B) |
| tags released | Whether tags may be printed (paid, or an override with a reason, W9) |
| submitted by and at, locked at | |
| internal notes | Fuel Management and Gas24 only |

### OrderLine
Product, quantity, and the snapshot prices. Quantity × size counts towards the 100 kg check.

### PlannedTopUp (**Proposed**)
Order, day, slot kind (morning or afternoon), a description ("swap 2 × 19 kg"). Shown on the demand grid and in
the camp's on-site view as "planned, not booked yet".

### ChangeRequest (after lock)
Order, what changes (lines, first delivery, Camp Gas Lead, cancel), the camp's note, status (`open` ·
`approved` · `denied`), decided by, note back, price difference. Approval updates the order, snapshots the
new price and, if lines changed, adds or voids cylinder records and tags (see [`05`](05-fuel-management.md) §5.4).

### PaymentRecord
Order (or statement), amount (positive for a payment, negative for a refund), method (`gateway` · `eft` ·
`card_on_site` · `other`), reference (gateway reference or bank reference), date, recorded by (a Gas24 user or
the gateway). Created by Gas24 only (B1).

### Invoice
Order, Gas24 invoice number (⚠ G2), PDF (uploaded by Gas24 or generated), issued at. A second invoice for
top-ups is attached to the statement if Gas24 needs one.

### Cylinder
One record per tag. Created at lock for every cylinder on the order, and for each camp's spare tags.

| Field | Notes |
|---|---|
| cylinder ID | e.g. "AB27-DHA-003". In the QR code. Unique per edition |
| label | e.g. "DHA 3/6" for order cylinders, "DHA 7" for spares |
| camp | Every tag belongs to a camp, except blank pool spares until they're linked |
| product | Set for order cylinders. **Empty for spares until the crew links one** to a full cylinder (W5) |
| source | `order` · `spare` · `pool_spare` |
| Gas24 serial | Optional, if Gas24 wants its own cylinder number recorded |
| tag status | `planned` · `printed` · `void` (a reprint voids the old ID) |
| stage | See [`03`](03-status-rules.md) track C |
| custodian | Calculated from the stage: `gas24` · `compound` · `vehicle` · `camp` |
| condition | Latest recorded: `full_sealed` · `part_used` · `empty` · `damaged` |
| condition at return | What Gas24 confirmed, which wins for credit (⚠ G11) |
| delivered on, delivery request | For the statement |
| deposit carried from | The cylinder whose deposit this one took on a swap (W7) |

### GasLoad (Gas24 → compound)
Load number, expected date, the manifest (LoadItem: cylinder ID expected), received at, received by, and per
item `received` · `missing` · `extra` · `wrong_product` · `damaged` · `tag_unreadable`. Extras that aren't in
the app (e.g. untagged top-up stock) are counted by product (**Proposed**).

### DeliveryRequest
Any booked visit to a camp.

| Field | Notes |
|---|---|
| camp, order | |
| kind | `first_delivery` · `swap` · `collect_only` · `final_collection` |
| slot | Requested slot, and the slot it was finally scheduled in |
| full to deliver | Lines of product × quantity (empty for collect-only) |
| empties to collect | Specific cylinders the camp ticked, or "any N" (**Proposed:** specific when the camp knows, otherwise the crew scans what's handed over) |
| source | `order` (the first delivery) · `camp_app` (sent from the wifi box) · `crew` (taken at the compound or a camp) · `fuel_admin` |
| created on device at, received at | Device time and server time. The **received** time decides the cut-off (W6) |
| status | See [`03`](03-status-rules.md) track D |
| projected kg | The camp's kg after this visit, calculated when it's received |
| reason | If moved, missed or cancelled |

### Run and RunStop
| Field | Notes |
|---|---|
| Run | Edition, slot, vehicle name ("Bakkie 2"), crew (users), status (`planning` · `loaded` · `out` · `back`), last synced |
| RunStop | Run, camp, order of the stop, delivery requests served, outcome (`done` · `partly_done` · `missed` · `held`), signoff, issues, device time |

Fuel Management builds runs from the scheduled requests for a slot. One camp has at most one stop per run.

### CylinderEvent (movement log)
Append-only. Every change to a cylinder's stage, custodian or condition: cylinder, from stage, to stage,
condition, run, stop, actor and role, source (`app` · `offline_sync` · `override` · `import`), device time,
server time, note. The cylinder's current state is calculated from this log.

### Signoff
Run stop, signer's name, whether they are the Camp Gas Lead or "signing for the camp", a signature image or a
photo (at least one), the cylinders handed over and taken (as scanned), the camp's kg after the stop, device
time, sync time. **A typed name on its own isn't a sign-off** (Container App lesson).

### Issue
| Field | Notes |
|---|---|
| on | Cylinder, stop, run, load, delivery request or statement |
| type | Crew: nobody at camp · over 100 kg · tag missing or unreadable · wrong cylinder · cylinder damaged or leaking · access blocked · other. Camp: cylinder problem · delivery didn't come · other. Gas24: load short · seal dispute. System: sync conflict · late request moved · unpaid delivery held |
| note, photos | |
| raised by, role, device time, sync time | |
| status | `open` · `in_progress` · `resolved`, with a resolution note |

### CompoundCount (stocktake)
Started by Fuel Management, scanned by the crew: each cylinder found, its condition, and the count by product
compared with what the app expects. Differences become issues.

### ReturnLoad (compound → Gas24)
Number, date, cylinders handed over (with the crew's condition), Gas24's received count and condition per
cylinder, disputes (`open` · `accepted_crew` · `accepted_gas24`), confirmed at, confirmed by.

### Statement (one per order)
| Field | Notes |
|---|---|
| lines | StatementLine: kind (`gas` · `delivery` · `deposit` · `payment` · `deposit_back` · `gas_credit` · `handling_fee` · `credit_used` · `not_returned` · `adjustment`), description, amount, cylinder(s) |
| balance | Charges minus payments and credits. Negative = owed to the camp |
| status | See [`03`](03-status-rules.md) track E |
| outcome | `refund_card` · `refund_eft` · `credit` · `amount_due` · `settled` |
| signed off by Gas24 | Who and when |

### Refund
Statement, amount, method (`card` · `eft`), Gas24 reference, paid at, paid by.

### BankDetailsRequest (W3)
Statement, requested at, the account details the camp entered (encrypted), visible only to Gas24 finance,
**deleted once the refund is marked paid** (or after 60 days, **Proposed**). Never shown to Fuel Management or
AB staff.

### StatusEvent (audit) and NotificationLog
As in the Container App: every change to an order, payment, phase, setting, statement or override, with the
actor, source, device time, server time and note. Every email with recipient, template, related record and
result.

---

## Pricing rules

All amounts come from the order's price snapshot (pre-event) and the edition's prices at the time of each
top-up (**Proposed**: top-ups use the same edition prices, which are fixed once ordering opens).

| Line | When | Amount |
|---|---|---|
| Gas | Every full cylinder delivered | The product's gas price |
| Delivery | Every full cylinder delivered | The edition's delivery charge |
| Deposit | Every cylinder delivered **that isn't replacing one collected at the same stop** | The product's deposit. On a swap, the deposit on the collected cylinder carries to the full one (W7). If sizes differ, the difference in deposit is charged or credited |
| Deposit back | Every cylinder Gas24 confirms it received after the event | The deposit held against it |
| Unused gas credit | Every cylinder Gas24 confirms as **sealed full** | The gas price the camp paid for it (W10) |
| Handling fee | On each unused gas credit | 15% of that credit (B4), rounded to the nearest cent |
| Not returned | Every cylinder still at the camp at the return deadline | The deposit is kept (W11). No gas credit |
| Credit used | On the order | Up to the order total, from the camp's credit balance |

- **Pre-event order total** = gas + delivery + deposits for every cylinder on the order − credit used. This is
  what the camp pays before the event.
- **Top-ups** (gas and delivery) go on the statement (W7, ⚠ G16).
- **Statement balance** = everything charged − payments − deposits back − unused gas credit + handling fees.
  Negative: Gas24 owes the camp (refund or credit, as the camp chose). Positive: the camp owes Gas24 (K5).
- Money is whole cents, calculated on the server.

**Worked example 1: DHA** (the wireframe camp). Order: 4 × LPG 19 kg + 2 × LPG 9 kg = 94 kg.

| | Amount |
|---|---|
| Gas: 4 × R 640 + 2 × R 320 | R 3 200 |
| Deposits: 4 × R 750 + 2 × R 450 | R 3 900 |
| Delivery: 6 × R 60 | R 360 |
| **Order total, paid 18 Mar** | **R 7 460** |

During the event: two swaps, each 2 × LPG 19 kg for two empty 19 kg cylinders (Wed: DHA 1/6 and 2/6 out,
DHA 7 and 8 in; Fri: DHA 3/6 and 4/6 out, DHA 9 and 10 in). Each swap: gas 2 × R 640 + delivery 2 × R 60 =
R 1 400. No new deposits. The camp holds 94 kg throughout. At the final collection all 10 cylinders come back;
Gas24 confirms DHA 10 sealed full.

| Statement | Amount |
|---|---|
| Gas on order | R 3 200 |
| Gas on top-ups: 4 × R 640 | R 2 560 |
| Delivery: 10 × R 60 | R 600 |
| Deposits | R 3 900 |
| **Total charged** | **R 10 260** |
| Paid 18 Mar | − R 7 460 |
| Deposits back (6 deposits, all cylinders returned) | − R 3 900 |
| Unused sealed gas, DHA 10 | − R 640 |
| Handling fee 15% | + R 96 |
| **Balance** | **− R 1 644 (owed to the camp, refund to card)** |

**Worked example 2: KWS** (a cylinder not returned). Order: 4 × LPG 9 kg = 36 kg. Gas R 1 280 + deposits
R 1 800 + delivery R 240 = **R 3 320**, paid by EFT. One swap of 2 × LPG 9 kg: gas R 640 + delivery R 120.
At close KWS 2/4 is still missing after the return deadline. No sealed-full cylinders.

| Statement | Amount |
|---|---|
| Gas: R 1 280 + R 640 | R 1 920 |
| Delivery: 6 × R 60 | R 360 |
| Deposits | R 1 800 |
| **Total charged** | **R 4 080** |
| Paid by EFT | − R 3 320 |
| Deposits back: 3 of 4 (KWS 2/4 not returned, deposit kept) | − R 1 350 |
| **Balance** | **− R 590 (owed to the camp, EFT refund, needs bank details)** |

Use both as test cases.

---

## The 100 kg rule (B2, W1)

**Held kg** for a camp = the nominal size of every cylinder whose stage is `at_camp` for that camp, plus every
cylinder `loaded` on a vehicle for that camp.

| Check | When | Rule | If it fails |
|---|---|---|---|
| Order | Submitting or changing the order | Sum of order lines (plus declared own cylinders if ⚠ G6 says so) ≤ limit | Can't submit. The order screen shows the meter and how much is left |
| Delivery request | Created (on the device) and again when received | Held kg (as last known) − empties to collect + full to deliver ≤ limit | On the device: can't save. On receipt: kept, flagged "over the limit as of [time]" for Fuel Management |
| Loading | Crew loads cylinders for a stop | Held kg (crew's copy) + loaded for this camp − empties to collect ≤ limit | Warning on the crew's phone |
| Handover | At the stop, after scanning | Held kg after the stop, from the scans ≤ limit | **The crew can't complete the handover.** They collect first, hand over less, or raise an "over 100 kg" issue (K4) |

Part-used and empty cylinders count at full size until collected (W1). This is deliberate: it is simple, and
it is the safe side.
