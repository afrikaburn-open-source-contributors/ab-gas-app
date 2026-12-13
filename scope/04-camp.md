# 04 — Camp flows: Camp Lead and Camp Gas Lead

Mobile-first responsive web. Desktop works too. Alternate contacts have the same rights as the Camp Lead. The
Camp Gas Lead can do everything in this file for gas, but can't manage camp members.

**Wireframes:** [Gas App — Flows](Gas%20App%20%E2%80%94%20Flows.html), rows A (ordering) and
B (on site and after). Where they differ from this file, this file wins.

The on-site part (§4.7–4.9) is offline-first. How it syncs is in [`06`](06-on-site.md) §6.1.

---

## 4.1 Access and the gas home (A1)

**Stories**
- As a Camp Lead, I sign in with the same account I use for the rest of the AfrikaBurn platform and see my
  camp's gas.
- As someone in several camps, I can switch camps.

**Behaviour**
- Sign-in and camp membership come from the shared spine (⚠ G19, S2).
- **Eligibility:** ordering needs the camp approved for the edition and its type allowed to order (⚠ G3). If
  not: "Gas ordering is for [allowed types] approved for [year]. Your status: [status]."
- **Gas home states:**
  1. **Before ordering opens:** "Gas ordering opens [date]", the dates card (order by, lock, pay by, first
     deliveries), a three-step "How it works" (order and pay before the event · Fuel Management delivers and
     swaps empties · deposits and unused gas come back after), and **Add your Camp Gas Lead**.
  2. **No order yet** (A1): the same, with **Start your gas order**. If no Camp Gas Lead is set, an amber
     prompt above it.
  3. **Order in progress or submitted:** the order summary card, payment status and the next deadline.
  4. **On site:** the on-site home (B1).
  5. **After the event:** the statement (B4).
- **Credit from last year** shows on the home: "You have R [x] credit with Gas24 from [year]. It's used on
  this order."

**Acceptance criteria**
- A user who isn't a member of the camp can't see its gas data, even by guessing a link.
- An ineligible camp can't submit an order (the server rejects it, not just the UI).

---

## 4.2 Camp details, Camp Gas Lead and refund preference (A2)

**Fields**

| Field | Rules |
|---|---|
| Camp profile | Read-only from the registry: name, code, ERF. "Wrong? Update it in your camp profile" (link to the Portal) |
| Camp Gas Lead | Required to submit. "That's me" fills the current user. Otherwise name, email, mobile (any country). If the email isn't a user, an invite goes out on submit (N2, W12) |
| Refund preference | Required. **Refund it to me** (to the card used, or by EFT if paid by EFT) · **Keep it as credit for [next year]** (⚠ G12) |

- Copy under refund: "After the event you get your deposits back, and credit for any sealed cylinders you
  didn't use, less a 15% handling fee." Bank details are **not** asked for here (W3).
- Changing the Camp Gas Lead after lock is self-service until 3 days before the first delivery (**Proposed**,
  as in the Container App), then through a change request.

---

## 4.3 Order (A3)

- One row per product on sale: name, gas price, deposit, a stepper (− n +).
- **The 100 kg meter** above the list: "[n] / 100 kg". Amber from 80 kg, red over. A **+** that would take the
  camp over the limit is disabled, with "That would take you over 100 kg". Copy under it: "Every cylinder at
  your camp counts at its full size, even when it's part-used" (W1, ⚠ G6).
- If ⚠ G6 says own cylinders count: "Are you bringing your own gas?" with a number and size, which counts on
  the meter.
- Running total: gas + deposits (delivery is added on the next step, once the camp knows how many deliveries).
- **Next** is disabled with no cylinders.

**Acceptance criteria**
- Ordering 6 × LPG 19 kg (114 kg) is impossible on the screen and rejected by the server.
- The worked example in [`02`](02-data-model.md) shows R 3 200 gas + R 3 900 deposits on this step.

---

## 4.4 Delivery plan (A4)

- **First delivery:** a day (from the edition's first-delivery days) and a slot (morning or afternoon,
  ⚠ G7). Copy: "Someone from your camp must be at your ERF to sign for the cylinders."
- **Planned top-ups (optional):** "Planning to swap empties during the week? Tell us roughly when, so we bring
  enough gas." Pick days and morning/afternoon, with a short description. Copy: "This isn't a booking. You'll
  book each top-up on site."
- **How top-ups work** (W6): "On site there's no signal. Book a top-up at the wifi box by the cut-off (18:00
  the day before for a morning slot), or ask the crew at the compound."

---

## 4.5 Review and pay (A5, A6)

**Review**
- Lines: gas per product, deposits, delivery (cylinders × R 60), credit used, **total**.
- Camp Gas Lead, refund preference, first delivery, planned top-ups, each with **Edit**.
- **Terms** (⚠ G21): a tick to accept the gas terms (safety rules, the 100 kg limit, returning every
  cylinder, the handling fee). Required.

**Pay** (B1: the money goes to Gas24)
- **Tracked mode (W2):** Gas24's bank details, the reference (e.g. "DHA-GAS-27") and the amount. **Submit
  order** submits it as `unpaid`. Copy: "You pay Gas24 directly. Gas24 marks it paid when your payment comes
  through." If Gas24 accepts cards through a link outside the app, show it.
- **Gateway mode (⚠ G1):** **Pay R [total] by card**. Success submits it as `paid`. Failure: **Try again** or
  **Submit now and pay by EFT**.
- Deadlines shown: "You can change this order until [lock date]. Pay by [payment deadline]."

**Order submitted / paid (A6)**
- "Your gas order", the payment banner (paid, card, date, Gas24 reference), the order summary, **Download
  Gas24 invoice** (once Gas24 has issued it, ⚠ G2).
- **Your cylinder tags:** before lock, "Gas24 tags each cylinder before the event". After lock, the camp's tags
  (DHA 1/6 … 6/6) and its spare tags, so the camp knows them on site.
- **Change order** (until lock) · **Save for offline before you go** (see §4.7).
- Sends N3 to the Camp Lead, alternate contacts and the Camp Gas Lead.

**Acceptance criteria**
- The DHA worked example shows R 7 460 on review, from figures the server returned.
- A draft left at the delivery plan reopens there with everything filled in.
- Submitting is rejected by the server if: the phase isn't `ordering`, the camp isn't eligible, there's no
  Camp Gas Lead or refund preference, it's over 100 kg, there's no first delivery, or the terms aren't
  accepted.

---

## 4.6 Changing an order

- **Until the close date:** edit or withdraw freely. Editing reopens the order with everything filled in. If
  it's been paid and the total changes, the difference shows: more to pay, or "Gas24 will refund the
  difference after the event" (on the statement).
- **After lock** (B6): **Ask Fuel Management for a change**: what to change (cylinders, first delivery, Camp
  Gas Lead, cancel) and a note. One open change request at a time. The order stands until it's decided (N10).
- **Proposed:** cancelling after lock refunds everything except the delivery charge, through the statement.

---

## 4.7 Before going to site: save for offline

- **Save for offline** downloads the camp's on-site pack: order, tags and spare tags, first delivery, planned
  top-ups, slots and cut-offs, the site map with the wifi box and compound marked, and the Camp Gas Lead's and
  Fuel Management's numbers.
- N11, two days before the first delivery, asks the Camp Gas Lead to open the app while they have signal.
- The on-site view needs the user signed in. Sessions must last at least 14 days offline (as in the Container
  App).

---

## 4.8 On site: home and booking a top-up (B1, B2, B3)

**On-site home (B1)**
- An offline bar: "No signal · showing what's saved · updated [time]".
- **You hold [n] / 100 kg**, a meter, and a grid of the camp's cylinders by tag (K3).
- Last delivery: "Delivered Mon 26 Apr, 09:40 · signed by Nomsa D."
- **Planned top-up** reminder: "Planned top-up: Wed 28 Apr, morning. Not booked yet. Book it at the wifi box
  by 18:00 today, or tell the crew at the compound."
- **Book a top-up or collection** · **Where's the wifi box?** · **Report a problem with a cylinder**.

**Book a top-up (B2)**
- **What do you need?** Swap empties for full · Collect only.
- **When:** the open slots, each with its book-by time. Slots whose cut-off has passed (by the device clock)
  aren't offered.
- **Empties to collect:** tick the camp's cylinders by tag. Copy: "Put them by your cylinder cage."
- **Full cylinders:** product and number (swap only).
- **100 kg check** (on the device's copy): "Fits the 100 kg limit: 94 kg − 38 kg collected + 38 kg
  delivered = 94 kg." If it doesn't fit, **Save** is disabled with the reason.
- **Cost:** "[n] × gas + [n] × delivery = R [x]", with "No new deposit on a swap. Top-ups go on your final
  statement" (W7, ⚠ G16).
- **Save — send at the wifi box.**

**Saved (B3)**
- "Top-up saved", what it is, and **Not booked until it reaches wifi**.
- "It has to reach the wifi box by 18:00 today to make tomorrow morning. After that it goes to the next open
  slot" (W6).
- **Send now — I'm at the wifi box** (sends if there's a connection; otherwise stays queued).
- After it syncs: "Booked · Wed 28 Apr morning ✓ [time]" or "Moved to Wed 28 Apr afternoon: it reached us at
  18:12, after the cut-off" (N12 by email too).

**Report a problem**
- Pick a cylinder and a type (leaking or smells of gas · damaged · tag missing · other), a note and a photo.
  Queued and sent at the wifi box.
- **A leaking cylinder is an emergency, not an app task.** The screen shows, before anything else: "Gas leak?
  Turn off the valve, move people away, and go to [emergency point / Rangers]." (**Proposed**, wording from
  AB safety.)

**Acceptance criteria**
- Save a top-up offline, close the app, reopen: still queued. Reach signal: sent once, with its device time.
- A top-up received after the book-by time is moved to the next open slot, and the camp's view says so after
  its next sync.
- A top-up that would take the camp over 100 kg (on the device's copy) can't be saved.

---

## 4.9 Deliveries at the camp

The camp doesn't confirm anything in its own app (W4). At each stop the crew hands their phone to the Camp
Gas Lead, who checks the list and signs ([`06`](06-on-site.md) §6.5). The camp's view updates after both
phones have synced: "Wed 28 Apr 08:52: 2 in, 2 out · signed by Nomsa D. · you hold 94 kg".

N13 emails a summary after the crew's phone syncs.

---

## 4.10 Final collection and statement (B4)

**Final collection**
- From the last event day: "Final collection [day, slot]. Hand over every cylinder, empty or not." (N17)
- Each cylinder in the grid shows whether it's back: "[n] of [m] cylinders back · as of [time]".
- Cylinders not back after the final collection: a red banner, the tags, and "Bring them to the compound by
  [date] or your deposit is kept" (N18, W11).

**Statement (B4)**
- Shown when Gas24 signs it off (N20). Before that: "Your statement is being checked."
- Banner: "All [n] cylinders returned. Nothing outstanding." or the cylinders still out.
- **Charges:** gas on order, gas on top-ups, delivery, deposits, total.
- **Paid and credited:** payments, deposits back, unused sealed gas (by tag), handling fee.
- **Balance:** "Owed to you R [x]" with what happens next (refund to card within [X] days, EFT refund, or
  "credited for 2028"), or "You owe R [x]" with Gas24's payment details and reference.
- **EFT refunds only** (W3): "Add your bank details so Gas24 can pay you" → a form (account holder, bank,
  account number, branch code, type). Copy: "Only Gas24's finance team sees this, and it's deleted once
  you're paid."
- **Download statement (PDF)** · **Something doesn't look right?** (opens an issue to Gas24 and Fuel
  Management).

**Acceptance criteria**
- The DHA worked example shows a balance owed of R 1 644; the KWS example shows R 590 owed and asks for bank
  details.
- Bank details entered by the camp are never visible to the Camp Lead afterwards (only "Bank details sent ✓"),
  nor to Fuel Management.
