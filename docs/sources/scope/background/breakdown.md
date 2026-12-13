# 01 — Gas App: process and flow breakdown

> **Background.** This was the first-pass note (23 Nov 2026). The build scope in the folder above supersedes it; where they disagree, the spec wins.

**Status:** first pass, for discussion. Built from Graeme's *AfrikaBurn Gas Project App Brief* (Nov 2026, in
`reference/`), the May 2026 preliminary gas scope, and what we learned specifying the Container App. Nothing
here is decided yet. Items marked **Proposed** are suggestions; **G#** are questions that need an answer
(listed at the end).

**Roles named in the brief:** project liaison (Graeme) · gas initiative lead (Stefan) · Gas24's contact
(supplier) · the AfrikaBurn Fuel Management lead.

---

## 1. The process in one page

```
SETUP ─▶ ORDERING ─▶ PAYMENT ─▶ LOCK & TAGGING ─▶ GAS24 → COMPOUND ─▶ DELIVERIES & SWAPS ─▶ EVENT CLOSE ─▶ RECONCILIATION
(Fuel     (camps,     (Gas24      (order frozen,     (receive and         (daily release list,   (collect all,      (deposits, credits,
 Mgmt)     online)     gateway)    tag list to        check against        deliver full,          count stock,       refunds, final
                                   Gas24)             manifest)            collect empties)       hand to Gas24)     statements)
                                                           ▲                        │
                                                           └── top-up orders ───────┘
```

The big difference from containers: a container is one known object that goes out and comes back. Gas is
**inventory**. Many cylinders, each with an identity, moving between four custodians (Gas24, the compound,
a camp, back to Gas24), with money attached to every movement (deposit, gas used, unused gas credited back).

---

## 2. Who uses it

| Who | Where they work | What they do |
|---|---|---|
| **Camp Lead / Camp Gas Lead** | Online before the event; on site only at the wifi box | Camp details and refund preference, order, pay, choose delivery slots, request top-ups and collections, confirm handovers |
| **Fuel Management team** | Compound and camps, **offline** | Receive stock from Gas24, run daily deliveries and collections, record cylinder condition, handle exceptions, close out stock |
| **Fuel Management admin** | Online | Event settings, prices, slots, cut-offs, approvals after lock, reports |
| **Gas24** | Online, external company | See orders, prepare and tag cylinders, supply invoices and pricing, confirm payments, confirm post-event returns |
| **AB admin** | Online | Users, corrections with an audit trail |

**Proposed:** Gas24 is a **supplier account**, not a staff account. The Quagga Portal already has a Suppliers
app (self-registration, onboarding, documents), which is the natural home for Gas24's login.

---

## 3. Processes and flows

### 3.1 Setup (Fuel Management admin)
- Event dates, ordering window, order lock date, payment deadline.
- Products: size (9 kg, 19 kg) × gas (LPG default, propane). Price per product, cylinder deposit,
  per-cylinder delivery charge.
- Delivery days, slots (morning / afternoon), daily cut-off times, first delivery date, final collection date
  and slot.
- Capacity: the **100 kg per camp** limit, and **Proposed** a cap on cylinders per delivery slot (vehicle size).
- Users: Fuel Management team, Gas24 accounts.
- Prep period between Gas24's delivery to the compound and the first camp delivery (G5).

### 3.2 Camp setup and ordering (Camp Lead / Gas Lead, online)
1. **Camp record.** Name, code and ERF should come from the shared camp registry (the same input the Container
   App needs, Container Q8), not be typed again. Camp adds: Camp Gas Lead, refund preference (refund after the
   event, or carry credit forward), and bank details only if they want an EFT refund.
2. **Order.** Quantity per product. The app shows gas price, deposit and delivery charge per line, and an
   itemised total. It blocks any order that would take the camp over 100 kg.
3. **Delivery plan.** First delivery date and slot. **Optional:** a planned daily schedule ("2 × 19 kg every
   second morning").
4. **Edit until the lock date.** After that, changes go to Fuel Management for approval and are logged.
5. **Deadlines** are visible on the order: order deadline, lock date, payment deadline.

### 3.3 Payment and invoicing (Gas24)
- Pay by card or EFT through **Gas24's gateway**; money settles directly with Gas24. The app records status and
  the gateway reference. This fits the platform rule "the platform never holds money" (Shared Scope v0.3).
- Invoices on Gas24's template and numbering. Gas24 can log in and download orders and invoices.
- No card details stored. Bank details for refunds: see risk R6.

### 3.4 Lock and tagging (app → Gas24)
- At lock, the app creates **one record per cylinder** (camp code, camp number such as 3/10, size, gas) and
  produces the **tag print file** for Gas24. Format and size: [`tags-and-labels.md`](tags-and-labels.md).
- Top-up orders continue the camp's numbering (11/14, 12/14 …). Existing cylinders keep their identity.

### 3.5 Gas24 delivers to the event compound (Fuel Management, offline)
- Gas24 brings tagged cylinders plus a manifest (generated by the app, **Proposed**, so both sides check the
  same list).
- Fuel Management receives each cylinder: scan or tick it off. Missing, extra, wrong size or gas, damaged or
  untagged cylinders are flagged as discrepancies.
- Stock "at compound" becomes the starting point for deliveries.

### 3.6 Event-day deliveries and swaps (Fuel Management, offline)
1. **Requests.** Camps book deliveries and top-ups by the daily cut-off. **Catch:** camps have no signal on
   site (risk R1).
2. **Daily release list** per slot: camp, ERF, slot, what to deliver (size, gas, quantity, cylinder numbers to
   load), empties to collect.
3. **At the camp:** hand over full cylinders, collect empties, record each cylinder's condition (full, part-used,
   empty). The Camp Gas Lead confirms on the Fuel Management device (**Proposed**, same as Container D4).
4. **Each movement** updates the cylinder's location and custodian. The 100 kg count updates as cylinders
   arrive and leave.
5. **Exceptions:** partial delivery, cancelled, nobody at camp, damaged cylinder, missing or illegible tag,
   wrong cylinder at the camp, camp over the limit. History is never lost.

### 3.7 Event close (Fuel Management, offline then online)
- Final collection round on the final collection date and slot.
- Count compound stock and reconcile against the app: every cylinder is accounted for, or marked outstanding
  against a named camp.
- Hand cylinders back to Gas24; record the handover. Gas24 confirms what it received (sealed full, part-used,
  empty).

### 3.8 Financial reconciliation (Gas24 + Fuel Management)
- **Deposit** back for every cylinder Gas24 received back.
- **Unused sealed gas** credited, less the **15% handling fee**.
- Refund by card reversal where the gateway supports it, otherwise EFT; or **carry the credit forward** to next
  year if the camp chose that.
- **Final statement** per camp: charges, payments, cylinders returned, handling fees, deposits, credits, refunds.
- Cylinders not returned stay **outstanding**, against the responsible camp.

### 3.9 Reports
Manifest vs received · compound stock by type, size and status · stock held per camp · daily deliveries and
collections · unpaid orders and payment reconciliation · missing, damaged and disputed cylinders · post-event
returns, deposits, fees, credits and refunds. All downloadable.

---

## 4. One cylinder's life (the core of the data model)

```
ordered ─▶ tagged ─▶ dispatched ─▶ at_compound ─▶ loaded ─▶ at_camp ─▶ collected ─▶ at_compound ─▶ returned_to_gas24 ─▶ reconciled
                                         │                      │            (full / part / empty)
                                         └─ discrepancy         └─ outstanding · damaged · missing · disputed
```

- Each step records who, when (device time and sync time) and the cylinder's condition.
- Custodian at any moment: Gas24, the compound, or a camp. The 100 kg rule reads from "at camp" plus "loaded
  for that camp".
- A cylinder can loop: collected part-used, back to the compound, out again to the same camp? (G9)

---

## 5. What the Container App already gives us

The brief says to start from the Container App. Most of the hard parts carry over:

| Container App piece | Gas App use |
|---|---|
| Shared login, camps, ERFs, roles | Same. Camp Gas Lead is a new role on the camp |
| Offline driver app: preload, queue, sync at the gate, idempotent server | Fuel Management on-site app, same engine |
| Slots, runs, manifests, printed paper fallback | Delivery slots, daily release lists |
| Proof of delivery on the driver's device (D4) | Camp Gas Lead sign-off on the Fuel Management device |
| Ready to receive, issues queue, sync conflicts | Same patterns for delivery requests and exceptions |
| Coordinator board with "as of" times (K1) | Fuel Management day board |
| Payments in gateway mode (Container Q1 option B) | Gas24 gateway |
| Audit log, notifications | Same |

**New for gas:** per-cylinder inventory and numbering · the 100 kg rule in real time · tag printing (and
probably scanning) · stock-take and reconciliation · a supplier with its own login, invoices and gateway ·
deposits, credits and a 15% fee · refunds and carry-forward credit across years.

---

## 6. Things that look amiss in the brief

Graeme asked to be alerted to anything amiss. These need attention before the brief goes to developers.

| # | Issue | Why it matters | Suggestion |
|---|---|---|---|
| R1 | **Camps order deliveries "online" on site, but there's no signal on site** except the central wifi box (Master Brief hard constraint). | Same lesson as containers: a camp can't place a same-day order from its ERF. | Camps book days ahead before the event, or at the wifi box against a cut-off that allows for the walk. **Proposed:** Fuel Management can also take a request at the compound or at the camp, on their offline device. |
| R2 | **Camp sign-off "in the app"** doesn't say whose device. | Camp Gas Leads are offline at their ERF. | **Proposed:** they sign on the Fuel Management device (signature or photo), as in Container D4. |
| R3 | **Top-up cylinders during the event need tags too.** Gas24 tags everything before the event. | A top-up ordered on Wednesday can't be tagged in Gas24's yard. | A label printer at the compound, or spare pre-numbered tags. See `tags-and-labels.md`. This decides the sticker question more than size does. |
| R4 | **Is it a swap or does a camp keep its own cylinders?** The brief numbers cylinders per camp (1/10), but a full cylinder delivered on a swap could be any cylinder. | Changes tagging, numbering and the 100 kg count. | Confirm: each top-up is a new tagged cylinder for that camp, and collected empties go back to the compound (no refilling on site). G9. |
| R5 | **The 100 kg rule needs a definition.** "At any time", counting cylinders held and in transit. | A part-used 19 kg cylinder: does it count as 19 kg? Camps bringing their own gas? | **Proposed:** count nominal size of every cylinder the camp holds plus any loaded for it, whatever its fill. Ask whether own gas counts (G6). |
| R6 | **Storing camp bank details** for EFT refunds. | POPIA risk, and a volunteer platform shouldn't hold bank details for 100+ camps. | Refund through Gas24's gateway where possible. Otherwise collect bank details at refund time, visible only to Gas24 finance, and delete after. |
| R7 | **Carry-forward credit across years: who holds it?** | Gas24 holds the money. The app only tracks it. | Gas24 must agree to honour credits next year; the app shows the balance on next year's order. |
| R8 | **"Unused sealed gas" needs a seal check.** | Credit depends on telling sealed-full from part-used. | Record the seal state at collection (sealed full · opened · empty) and again when Gas24 confirms return. Gas24's count wins in a dispute? (G11) |
| R9 | **Cylinder size: 18 kg or 19 kg?** The May scope says 18 kg; Graeme's brief says 19 kg. | Pricing, the 100 kg rule and tags. | 19 kg is the common South African size. Confirm with Gas24. |
| R10 | **Unpaid orders.** The brief has a payment deadline but not what happens after it. | Same gap as Container Q1. | Decide: no tags or delivery until paid, or delivered and invoiced. |
| R11 | **Artworks and mutant vehicles.** The brief says "camps". | Fire art uses a lot of gas, under fire safety rules. | Confirm who can order (G3). |
| R12 | **Gas24's API is assumed, not confirmed.** | Gateway, payment confirmation and refunds all depend on it. | Make the app work in "tracked" mode first (Gas24 confirms payments by hand), and switch to the API when it's ready. |

---

## 7. Open questions (G1–G14)

| # | Question | Owner |
|---|---|---|
| G1 | Gas24 API: documentation, test access, payment confirmation (webhook?), refunds and card reversals | Gas24 |
| G2 | Invoice template and numbering | Gas24 |
| G3 | Who can order: theme camps only, or artworks and mutant vehicles too? | Stefan / AB |
| G4 | Tags: printed or handwritten, size, label stock, who prints top-up tags on site (see `tags-and-labels.md`) | Gas24 + Fuel Mgmt |
| G5 | Lead time between Gas24 delivering to the compound and the first camp delivery | Fuel Mgmt |
| G6 | 100 kg rule: does a part-used cylinder count fully? Do camps' own cylinders count? | Fuel Mgmt / AB safety |
| G7 | Delivery days, slots, cut-offs, vehicle capacity per slot, who owns the daily schedule | Fuel Mgmt |
| G8 | How do camps request event-day deliveries without signal? (R1) | Fuel Mgmt |
| G9 | Swap model: is every top-up a new tagged cylinder? Can a part-used cylinder go out again? | Gas24 + Fuel Mgmt |
| G10 | Rules for cylinders not returned or kept by participants: charge, deadline, who chases | Stefan / Gas24 |
| G11 | Post-event: how Gas24 confirms returns, and whose count wins in a dispute | Gas24 |
| G12 | Who holds carry-forward credit, and does it expire? | Gas24 |
| G13 | Unpaid orders after the payment deadline: deliver or not? | Stefan / Gas24 |
| G14 | 2027 event dates (shared with Container Q10) | AB |

---

## 8. Suggested next step

Get answers to G1–G14 (most sit with Gas24 and Fuel Management), log decisions, then write the full spec in
the same shape as the Container App Scope: overview, data model, status rules, camp flows, Fuel Management
flows, Gas24 flows, offline sync, notifications, non-functional, developer questions.
