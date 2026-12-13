# 05 — Fuel Management admin flows

Desktop, 1280 px and wider. Online. Used by the Fuel Management admin team before the event, at the compound
during it (⚠ G15), and after it.

**Wireframes:** [Gas App — Admin & Gas24](Gas%20App%20%E2%80%94%20Admin%20%26%20Gas24.html), row D. Where they
differ from this file, this file wins.

---

## 5.1 Layout

- A shared header on every page: the app name and role, an edition switcher (past editions read-only),
  search (camps and cylinder tags), the user.
- A **phase bar**: Setup · Ordering · Locked · Event · Close, with the current one highlighted, a hint ("Orders
  close Fri 26 Mar · lock Fri 2 Apr") and the next phase's action.
- Tabs: **Setup** · **Orders** · **Day board** · **Stock** · **Camps** · **Close** · Messages · Reports.
- Every list can be exported to CSV. Exports with personal data are logged (see [`09`](09-non-functional.md)).

---

## 5.2 Setup (phase `setup`, D1)

**Products**
- A table: product, size, gas price, deposit, on sale. Copied from last year, marked **"Gas24 hasn't confirmed
  [year] prices"** until Gas24 confirms in its own view ([`07`](07-gas24.md) §7.3). **Ask Gas24 to confirm**
  sends N24. Fuel Management can propose prices; only Gas24 confirms them (**Proposed**).
- **+ Add product** (⚠ G20).

**Fees and rules**
- Delivery charge per cylinder · handling fee on unused sealed gas (15%) · charge for a cylinder not returned
  (W11, ⚠ G10).
- **Most gas a camp can hold** (100 kg) and **how the limit counts** (W1, ⚠ G6).
- **Who can order:** camp types (⚠ G3).

**Dates** (⚠ G14): ordering opens, orders close, lock, pay by, first deliveries, final collection, return
deadline.

**Slots** (⚠ G7)
- A slot template: morning 08:00–12:00 (book by 18:00 the day before), afternoon 13:00–17:00 (book by 11:00
  the same day), Monday to Saturday. Per slot: vehicles and cylinders per vehicle. Generated into dated slots
  for the event; each can be closed or changed.
- First-delivery slots and final-collection slots are marked as such.

**Payments**
- Payment mode: **Tracked** (W2) or **Gas24 gateway** (disabled until the API is connected, ⚠ G1).
- Gas24's payment instructions (read from the supplier record, edited by Gas24).
- Unpaid after the deadline: hold tags and deliveries (W9) or deliver and invoice (⚠ G13).

**Terms text** (⚠ G21) and **spare tags per camp** (W5, S3).

**Open ordering** is disabled until the checklist in [`03`](03-status-rules.md) passes, showing what's
missing. Opening sends N1.

---

## 5.3 Orders and demand (phases `ordering` and `locked`, D2)

**Summary tiles:** orders (and camps waiting on eligibility), gas ordered (kg and cylinders), paid (amount
and count), unpaid (amount and count).

**Planned demand by slot**
- A grid: slots down, days across. Each cell shows full cylinders planned against capacity ("46 / 48"):
  first deliveries plus planned top-ups. Green under 80%, amber 80–100%, red over (**Proposed** thresholds).
- Click a cell for the camps in it.

**All orders**
- Filters: All · Unpaid · Near 100 kg (95 kg or more) · No Camp Gas Lead · Drafts.
- Columns: camp, Camp Gas Lead, cylinders, kg, first delivery, total, payment, open.
- **+ Order for a camp:** creates an order on a camp's behalf (late orders, camps without a phone), with the
  same checks. Logged.
- **Unpaid banner** near and after the payment deadline: "[n] orders unpaid with [n] days to the deadline",
  with **Remind [n] Camp Gas Leads** (N6) and ⚠ G13.

**Lock orders** (from the phase bar, on or after the lock date)
- A confirmation listing: orders to lock, drafts that won't be delivered (with **Remind** and **Submit for
  them**), unpaid orders (tags held, W9).
- Locking creates cylinder records and spare tags, the first-delivery requests, and sends N8 to camps and N25
  to Gas24.

---

## 5.4 Changes after lock

A queue of change requests: camp, what they ask, the price difference, the camp's note.

- **Approve:** the order updates and is re-checked against 100 kg and slot capacity. New lines create new
  cylinder records (tags `planned`; Gas24 is told to print them, N25). Removed lines void their cylinders;
  if a voided tag was already printed, Gas24 is told to remove it. A new first-delivery slot moves the request.
- **Deny** with a reason, or **approve with changes**.
- N10 tells the camp. Everything is logged.
- **Release tags for an unpaid order** (W9 override): with a reason, per camp.

---

## 5.5 Day board (phase `event`, D3)

The office laptop at the compound (or wherever there's a connection, ⚠ G15). The board only moves when a crew
phone syncs (K1).

**Header:** the day picker, "Office laptop at the compound · synced [time]", **+ Request taken at the
compound**.

**Runs** (one card per run)
- Run name (slot, vehicle, crew), status (Planning · Loaded · Out, not synced since [time] · Back, synced),
  stops and last synced.
- Each stop: camp, what's going in and out ("2 in · 2 out"), and its state with "as of [time]": Loaded ·
  Signed [name] [time] · Nobody at camp · Held: over 100 kg · Moved from morning.
- Planning a run: Fuel Management picks requests from the slot's list into a run, orders the stops (drag),
  and sees the full cylinders per vehicle against capacity. **Proposed:** an "auto-fill" that splits the
  slot's requests across its vehicles by area of site.
- **Print release list** for each run: camps in stop order, ERF, what to load (product and, for order
  cylinders, tag numbers), empties to collect, the Camp Gas Lead's phone number, a signature line per stop.
  The paper fallback.

**Waiting for a slot**
- Requests booked after a cut-off, missed stops moved forward, requests taken at the compound. Each with
  **Put on** [slot and run].

**Issues**
- Open issues with their "as of" time: over 100 kg, torn tags, leaking cylinders, nobody at camp, sync
  conflicts. Each can be assigned, noted and resolved.

**Requests taken at the compound**
- Camp (search by name or code), kind, slot, empties and full cylinders, with the same 100 kg check against
  the server's count. Source `fuel_admin`.

**Overrides**
- On any stop or cylinder: set the outcome or stage by hand, with a reason (e.g. paper-only delivery entered
  afterwards). Logged with source `override`.

---

## 5.6 Stock (D4)

- **Tiles:** from Gas24 (loads received) · compound full · on vehicles (with the oldest sync) · at camps ·
  compound empty (waiting for Gas24). Each "as of" the latest sync.
- **By product:** from Gas24, compound full, on vehicles, at camps, compound empty, **missing** (from Gas24
  minus everything scanned since). Red if missing is above zero.
- **Spare tags in use:** "[n] of [m]".
- **Low stock warning:** "[n] full [product] at the compound, [n] booked for the next two days. Ask Gas24 for
  another load" → **Request a Gas24 load** (N27, ⚠ G5).
- **Find a cylinder:** by tag or ID. Shows the product, camp, Gas24 serial, current stage and the full
  movement history with times and who.
- **Start a compound count:** opens a stocktake on the crew phones ([`06`](06-on-site.md) §6.7). The result
  appears here with differences.

---

## 5.7 Event close and reconciliation (phase `close`, D5)

**Checklist**
1. Final collection runs (all synced).
2. Compound count.
3. Hand back to Gas24 (return loads).
4. Gas24 confirms the count.
5. Statements to Gas24 for sign-off.

**Compound count vs Gas24**
- Per product: out to camps, our count back, Gas24's count, sealed full, difference. Differences link to the
  tags in dispute (⚠ G11).

**Cylinders not back**
- Tag, product, camp, last seen, Camp Gas Lead, how often chased. **Mark found** (scans it back in) and
  **Remind** (N18). At the return deadline they become `outstanding` (W11) and N19 is sent.

**Statements**
- Each camp's draft statement (D6). Fuel Management marks it **checked** once the camp's cylinders and issues
  are right. **Send statements to Gas24 for sign-off** sends N29.

**Close edition** is disabled until the checklist in [`03`](03-status-rules.md) passes.

---

## 5.8 Camp detail and statement (D6)

- Camp header: name, ERF, Camp Lead, Camp Gas Lead and phone, a status pill ("All cylinders back").
- **Cylinders:** every tag the camp had, with product, delivered, collected and the condition it came back in.
  "Most held at once: [n] kg · never over the limit" (or when it was over, and the issue).
- **Order:** lines, payments, invoice, change requests.
- **Deliveries:** every request and stop, with signoffs (signature or photo viewable).
- **Statement:** the lines as in [`02`](02-data-model.md), its status, and the camp's refund choice (⚠ G12).
- **Adjustments:** Fuel Management can propose an adjustment line with a reason; Gas24 accepts it at sign-off.

---

## 5.9 Messages

Send an email (N16) to one camp, a filtered list (e.g. "unpaid", "first delivery Mon morning", "cylinders not
back") or all camps with orders. To Camp Leads, alternate contacts and Camp Gas Leads. Logged.

---

## 5.10 Reports

All downloadable as CSV:
- Orders: by camp, product and status; payments and unpaid.
- Gas24 loads: manifest vs received.
- Stock: by product and stage, now and at any date.
- Per camp: cylinders held over time, highest kg.
- Daily: deliveries, collections, missed stops, requests by source.
- Issues by type.
- Close: returns, conditions, disputes, outstanding cylinders.
- Money: deposits held and refunded, gas credits, handling fees, refunds, credit carried forward, amounts due.

---

## 5.11 Access management

- Fuel Management admins invite crew members and other admins, and remove them.
- Gas24 users are managed by Gas24 in its supplier account (S4); Fuel Management can see who they are.
- AB admins can do everything, and every change is logged.

**Acceptance criteria (this file)**
- Lock orders creates exactly one cylinder record per ordered cylinder plus the edition's spare count per
  camp, and none for drafts.
- An approved change that adds 1 × LPG 9 kg to DHA after its tags are printed renumbers nothing. The new
  cylinder takes the next free number **after the spares** (e.g. "DHA 11"), so printed tags never change
  (**Proposed**). If no tags have been printed yet, the order is renumbered ("DHA 1/7" … "DHA 7/7").
- The day board shows a stop's outcome only after the crew's phone has synced, with its "as of" time.
- A compound count that misses a cylinder shows it as missing, with its last known stage.
