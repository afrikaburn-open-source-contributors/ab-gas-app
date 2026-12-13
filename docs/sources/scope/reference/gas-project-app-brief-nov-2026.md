# AfrikaBurn Gas Project App Brief

> Original brief by Graeme (project liaison), Nov 2026. Converted from .docx to markdown for this
> repository. Names of people outside the working group are replaced with their roles; the text is
> otherwise unchanged.

**To:** Fin and the development team · **Project liaison:** Graeme · **Gas initiative lead:** Stefan ·
**Gas supplier:** Gas24 · **AfrikaBurn Fuel Management:** the Fuel Management lead

## 1. Purpose

Develop a gas ordering, payment and cylinder-tracking module using the Container Project app as the starting point. The aim is to keep the existing gas handling process while managing orders, payments, delivery schedules, cylinder movements and final reconciliation in the app.

The app must track each cylinder through its full journey: Gas24 preparation and dispatch, receipt at the event gas compound, delivery to a camp, collection from the camp, return to the compound and handover to Gas24 after the event.

The app must work offline for on-site receiving, delivery and collection sign-offs, then synchronise records when a device reconnects.

## 2. Users and access

Provide appropriate access for:

- Camp Leads and Camp Gas Leads: manage camp information, place and amend orders, request collections, and confirm receipt or return of cylinders.
- Fuel Management Team: manage the event schedule, receive and issue cylinders, record camp deliveries and collections, and reconcile stock.
- Gas24: access relevant orders and cylinder records, prepare and tag bottles, supply pricing and invoice information, confirm payments and support post-event reconciliation.
- Administrators: configure event settings, manage users and correct records with a full audit history.

The app should record which person performed each action and when.

## 3. Camp registration and ordering

Each camp record should include:

- Camp name and camp code
- Event-site address / erf number
- Camp Lead and Camp Gas Lead contact details
- Refund preference: refund after the event or carry the credit forward to the following year
- Bank details if an EFT refund is required

Camps should be able to order:

- 9 kg or 19 kg cylinders
- LPG or propane, with LPG selected by default
- Quantities for each option

The app should display the current gas price, cylinder deposit and per-cylinder delivery charge, and calculate an itemised total and grand total.

Camps should be able to:

- Place their initial order by the published deadline
- Edit that order until the configured lock date
- Select an initial delivery date and morning or afternoon slot, if applicable
- Optionally submit a planned daily delivery schedule

The app should show order and payment deadlines clearly. Once the order is locked, changes should require Fuel Management or administrator approval and be logged.

The system must enforce the 100 kg maximum gas quantity per camp at any time, taking account of cylinders already held by the camp and any confirmed deliveries in transit.

## 4. Gas24 payment and invoicing

Gas24 is setting up an online household ordering system and has indicated that providing a payment gateway API for the app should be straightforward. The app should support payment by credit card or EFT, with payments settling directly into the agreed Gas24 account.

The development team should work with Gas24 to confirm the API documentation, test environment, payment confirmation method and available refund functions.

The app should:

- Create invoices using a Gas24-approved template and agreed invoice numbering system
- Send or make invoices available to camps
- Show payment status and record the gateway reference
- Allow Gas24 to log in and access or download orders and invoices
- Produce a final statement or invoice for each camp after event reconciliation

The app should not store card details. EFT bank details must be securely stored and visible only to authorised users.

## 5. Cylinder tags and identity

Gas24 will tag and collate the cylinders before delivering them to the Tankwa event gas compound. The app should generate a printable list of the text required on each tag for Gas24 to prepare.

Each tag should show:

- Camp name and camp code
- Gas contents: LPG or propane
- Cylinder size: 9 kg or 19 kg
- Camp cylinder number, such as 1/10
- Camp address / erf location

The tag size and whether Gas24 will print or handwrite the details must be agreed between Gas24 and Fuel Management.

The app must maintain an individual record for each tagged cylinder, including its camp code, bottle number, gas type, size, status and movement history. Camp cylinder numbers must not be duplicated. For later top-up deliveries, the app should continue the camp’s numbering sequence and preserve the identity of cylinders already tagged.

## 6. Receiving, delivery and collection

### Gas24 delivery to the event compound

When Gas24 delivers cylinders to the event gas compound, Fuel Management should record each cylinder as received in the app. The app should allow the team to check the delivery against Gas24’s order or manifest and flag discrepancies.

There must be an agreed preparation period between Gas24’s delivery to the compound and the first camp deliveries. This gives Fuel Management time to check and load the stock into the app.

### Camp delivery and collection

Camps should place event-day delivery orders online, subject to published cut-off times and available slots. Fuel Management should be able to confirm the daily schedule.

The app should produce a daily release list showing:

- Camp and delivery address
- Delivery slot
- Cylinder type, size and quantity to deliver
- Cylinder numbers to load
- Empty cylinders to collect

At the camp, Fuel Management should record the handover of full cylinders and the collection of empties. The Camp Gas Lead should confirm the exchange in the app. Each movement must update the cylinder’s location and custodian.

Fuel Management should be able to record cylinder condition as full, part-used or empty. The app should support partial deliveries, cancellations, damaged or missing tags, and other exceptions without losing the movement history.

## 7. Offline operation

Fuel Management should be able to use the app on a phone or tablet at the compound and at camps without an internet connection. The app should allow staff to:

- View the latest downloaded delivery and collection schedule
- Record cylinders loaded, delivered and collected
- Record camp sign-off
- Record exceptions and notes

Records should synchronise when connectivity returns. The system should prevent duplicate movements and flag any conflicting offline updates for review.

Camp order changes require an internet connection and must meet the relevant daily cut-off time.

## 8. Event close and financial reconciliation

At event close, Fuel Management should record every cylinder collected and reconcile the final stock against the app. The handover of cylinders from the event compound back to Gas24 must also be recorded.

The post-event process should support:

- Return of cylinder deposits for cylinders received back by Gas24
- Credit for unused sealed gas, less the agreed 15% handling fee
- Refund by card reversal where supported, or by EFT to the camp’s nominated bank account
- Carry-forward of credit where selected by the camp
- A final statement for each camp, showing charges, payments, returned cylinders, handling fees, deposits, credits and refunds

Gas24’s post-event return confirmation must be captured in the app so the final credits and deposits can be reconciled against the cylinders actually returned.

Cylinders not returned at event close must remain marked as outstanding, with the camp responsible for them identified. The rules for cylinders a participant may keep or collect after the event must be confirmed before launch.

## 9. Administration and reporting

Fuel Management administrators should be able to configure:

- Event dates and ordering window
- Order lock date and payment deadline
- Product choices, prices, deposits and delivery charges
- Delivery days, slots, cut-off times and first delivery date
- Final collection date and slot
- Camp capacity limits

The app should provide reports for:

- Gas24 delivery manifest versus cylinders received
- Compound stock by cylinder type, size and status
- Stock held by each camp
- Daily deliveries and collections
- Unpaid orders and payment reconciliation
- Missing, damaged or disputed cylinders
- Post-event returns, deposits, handling fees, credits and refunds

Reports and order lists should be downloadable for Gas24 and Fuel Management.

## 10. Decisions and inputs needed for development

- Gas24 API documentation, payment gateway test access and supported refund methods
- Gas24-approved invoice template and numbering system
- Final tag size and whether tags are printed or handwritten
- Required lead time between Gas24 delivery to the compound and the first camp delivery
- Event-day delivery slots, cut-offs and schedule ownership
- Final rules for cylinders not returned or kept by participants
- Confirmation of the process for Gas24’s post-event return and financial reconciliation
