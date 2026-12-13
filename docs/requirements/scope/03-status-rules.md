# 03 — Status rules

Keep five separate tracks. They change for different reasons and are triggered by different people. Each
change is validated on the server and written to the StatusEvent log or the CylinderEvent log
([`02`](02-data-model.md)). The UI never makes up a status.

| Track | Lives on | Question it answers |
|---|---|---|
| A. Order status | Order | Can the camp still change its order? |
| B. Payment status | Order | Has the order been paid? |
| C. Cylinder stage | Cylinder | Where is this cylinder, who has it, what state is it in? |
| D. Delivery request status | DeliveryRequest | Will this visit happen, and did it? |
| E. Statement status | Statement | Is the money settled? |

Plus the **edition phase**, which controls what everyone can do and when.

---

## Edition phase

| Phase | Camps can | Moved on by |
|---|---|---|
| `setup` | See "Gas ordering opens [date]". Add a Camp Gas Lead and refund preference | Fuel Management: **Open ordering** (checklist below) |
| `ordering` | Create, edit, submit and pay orders | Fuel Management: **Close ordering** (prompted when the close date passes; **Proposed**: not automatic) |
| `locked` | See the order and tags, pay, ask for changes (Fuel Management approves). Save the order for offline | Fuel Management: **Lock orders** happens at the start of this phase. **Start event** moves on |
| `event` | Book top-ups and collections (at the wifi box), follow deliveries | Fuel Management: **Start close** |
| `close` | Follow the final collection and returns. See draft statements | Fuel Management: **Close edition** (checklist below) |
| `closed` | Read-only history. Statements and credit stay visible | — |

- **Open ordering checklist:** every product on sale has a confirmed price and deposit (Gas24) · delivery
  charge, handling fee and limit set · first-delivery slots exist · close, lock and payment dates set · Gas24
  payment instructions set (tracked mode) · terms text set.
- **Lock orders** (Fuel Management, on or after the lock date): every `submitted` order becomes `locked`.
  Drafts are left as drafts and the camps are told (N8). Cylinder records and spare tags are created for every
  locked order. Tags are **released** for paid orders (W9).
- Between `ordering` and `locked`, Fuel Management can reopen ordering (to extend the window) until any tag has
  been printed.
- **Close edition checklist:** every cylinder is `confirmed_by_gas24`, or `outstanding` / `missing` with a
  note · every statement is `signed_off` or later · no open issues on cylinders.

---

## A. Order status

```
draft ──submit──▶ submitted ──lock──▶ locked
  │                   │                  │
  └──delete           └──withdraw──▶ draft   ──cancel (approved change)──▶ cancelled
```

| From → To | Who | Conditions |
|---|---|---|
| `draft` → `submitted` | Camp Lead or Camp Gas Lead | Phase `ordering` · camp approved and allowed to order (⚠ G3, G19) · Camp Gas Lead set · refund preference set · within 100 kg · first delivery chosen · terms accepted |
| `submitted` → `draft` | Camp | Phase `ordering`. **Proposed:** allowed even if paid; the payment stays on the order |
| `submitted` → `locked` | System, on **Lock orders** | — |
| `draft` (at lock) | stays `draft` | Not delivered. Fuel Management can submit it for the camp later, which needs an approved change |
| `locked` → `locked` (changed) | Fuel Management approves a ChangeRequest | Re-checked against 100 kg. Price re-snapshotted. Cylinders added or voided (§5.4 of [`05`](05-fuel-management.md)) |
| any → `cancelled` | Camp while `draft` or `submitted`; Fuel Management after lock (approved change) | Any payment is refunded by Gas24 through the statement |

---

## B. Payment status (per order) — W2, ⚠ G1

`unpaid` → `part_paid` → `paid`

- Calculated from PaymentRecords against the order total. Only Gas24 records payments (B1).
- **Tracked mode:** Gas24 marks payments by hand or matches them from an uploaded bank statement CSV
  ([`07`](07-gas24.md) §7.4).
- **Gateway mode:** the gateway confirms the payment on the server. Duplicate notifications are ignored.
- **After the payment deadline** (W9, ⚠ G13): unpaid locked orders keep their cylinder records, but tags are
  not released for printing and the first delivery is **held**. Fuel Management can release one camp with a
  reason. If ⚠ G13 says "deliver and invoice", the hold becomes a warning.
- Payments after the event (amounts due, K5) are recorded on the statement, not the order.

---

## C. Cylinder stage

```
planned ─▶ tagged ─▶ at_gas24 ─▶ at_compound ─▶ loaded ─▶ at_camp ─▶ collected ─▶ at_compound ─▶ returned_to_gas24 ─▶ confirmed_by_gas24
                                       ▲            │                                      (condition recorded at
                                       └─unloaded───┘                                        collection and at return)

side stages: missing · damaged · outstanding · void
```

| Stage | Meaning | Set by |
|---|---|---|
| `planned` | Record exists; tag not printed yet. Spares start here too | System, at lock |
| `tagged` | Tag printed | Gas24 marks the camp's pack printed |
| `at_gas24` | On a Gas24 load manifest, not yet received | System, when Gas24 adds it to a load |
| `at_compound` | Scanned in at the compound, full | Crew (receiving, [`06`](06-on-site.md) §6.3) |
| `loaded` | On a vehicle for a named camp's stop | Crew (loading). Spares get their product here (W5) |
| `at_camp` | Handed over, with a signoff | Crew, at the stop. **Can't be set without a signoff** (except by override) |
| `collected` | Taken from the camp, with its condition (empty · part-used · sealed full) | Crew, at the stop |
| `at_compound` (back) | Unloaded at the compound, waiting to go back to Gas24 | Crew |
| `returned_to_gas24` | On a return load | Crew or Fuel Management |
| `confirmed_by_gas24` | Gas24 has counted it and recorded its condition | Gas24 ([`07`](07-gas24.md) §7.6) |
| `missing` | Expected somewhere and not found (receiving, a stop, the compound count) | Crew or Fuel Management, with a note |
| `damaged` | Damaged or leaking. Not loaded again | Crew, with a photo |
| `outstanding` | Still at a camp after the return deadline | System, at the deadline (W11) |
| `void` | Tag reprinted or order line removed | System or Gas24 |

**Rules**

- **Forward only** for the crew, one step at a time, on cylinders on their run or at their compound. The
  exception: `loaded` → `at_compound` ("unloaded") when a stop is missed or held.
- **No reuse in the same edition** (W8): a `collected` cylinder never goes back to `loaded`.
- **Override:** Fuel Management can set any stage, with a reason. Logged with source `override`.
- **Issues don't change the stage.** They sit on top as a badge.
- **Offline ordering:** every crew event carries its device time. Apply queued events in device-time order.
  Never move a cylinder backwards automatically. If an event conflicts with what's recorded (e.g. Fuel
  Management overrode it, or two crews scanned the same cylinder), keep the event with the latest device time
  and raise a `sync conflict` issue.
- **Found again:** a `missing` or `outstanding` cylinder that turns up is scanned straight to wherever it is,
  with a note, and the statement is recalculated if it isn't signed off yet.
- The 100 kg count reads `at_camp` and `loaded` for the camp ([`02`](02-data-model.md)).

---

## D. Delivery request status

```
saved_on_device ─▶ requested ─▶ scheduled ─▶ done
                        │            │    └─▶ partly_done
                        │            └──────▶ missed ─▶ (new request, or rescheduled)
                        └─▶ moved_to_next_slot (late) ─▶ scheduled
any before done ─▶ cancelled
```

| From → To | Who | Conditions |
|---|---|---|
| (new) → `saved_on_device` | Camp, offline | Passes the 100 kg check on the device's copy |
| `saved_on_device` → `requested` | System, when it reaches the server | Received before the requested slot's book-by time |
| `saved_on_device` → `moved_to_next_slot` | System | Received after the book-by time (W6). The camp sees why on next sync |
| (new) → `requested` | Crew (taken at the compound or a camp) or Fuel Management | Book-by time checked against the crew's device time for crew-taken requests (**Proposed**: the camp shouldn't lose a slot because the crew hadn't synced) |
| `requested` → `scheduled` | Fuel Management (day board) | Put on a run. Slot capacity checked |
| `scheduled` → `done` / `partly_done` | Crew | Stop completed with a signoff. Partly done when fewer cylinders were handed over or collected than requested |
| `scheduled` → `missed` | Crew | Nobody at camp, access blocked, over the limit. With a reason. **Proposed:** a missed swap goes to the top of the next slot's waiting list automatically (⚠ G7) |
| any → `cancelled` | Camp (before scheduled), Fuel Management | — |

The **first delivery** is created as `requested` at lock for every locked order, in the slot the camp chose,
unless the order is held for payment (W9).

---

## E. Statement status

```
draft ─▶ checked ─▶ signed_off ─▶ sent ─▶ refunded / credited / paid / settled
```

| Stage | Meaning | Set by |
|---|---|---|
| `draft` | Calculated from the cylinder log; changes as cylinders are confirmed | System, from phase `close` |
| `checked` | Fuel Management has checked the camp's cylinders and issues | Fuel Management |
| `signed_off` | Gas24 accepts the figures | Gas24 finance |
| `sent` | The camp can see it (N20) | System, on sign-off |
| `refunded` / `credited` / `paid` / `settled` | Refund paid, credit added to the ledger, amount due received, or balance zero | Gas24 finance |

- A camp can query a `sent` statement ("Something doesn't look right?"). That opens an issue; Gas24 can reopen
  the statement to `checked`, which notifies the camp again when re-signed.
- The camp can switch refund ↔ credit until the statement is `sent`.

---

## What camps see

| Camp-facing label | Comes from |
|---|---|
| Gas ordering opens [date] | Phase `setup` |
| Draft order | A = `draft` |
| Ordered · unpaid / paid | A = `submitted`, plus B |
| Locked · tags being printed | A = `locked`, tags not printed |
| Locked · your tags: DHA 1/6 … | A = `locked`, tags printed |
| Held: payment needed | A = `locked`, B ≠ `paid`, after the deadline (W9) |
| First delivery [day, slot] | D for the first delivery |
| You hold [n] / 100 kg · updated [time] | Held kg, as of the last sync (K3) |
| Top-up saved · not booked until it reaches wifi | D = `saved_on_device` |
| Top-up booked · [day, slot] | D = `requested` / `scheduled` |
| Moved to [slot] · booked after the cut-off | D = `moved_to_next_slot` |
| Missed · [reason] | D = `missed` |
| Final collection [day, slot] | The final collection request |
| [n] of [m] cylinders back | C, after the final collection |
| Statement on its way | E = `draft`, `checked` |
| Owed to you R [x] / You owe R [x] | E = `sent` |
| Refunded · credited for [year] · paid | E final states |

On-site labels always show **"as of [time]"** (K1, K3).
