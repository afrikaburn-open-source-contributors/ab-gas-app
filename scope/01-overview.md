# 01 — Overview

## The problem

Camps cook, heat water and run fire art on LPG. Until now each camp has brought its own cylinders, with no
check on how much gas sits in any one camp. AfrikaBurn wants gas supplied centrally: Gas24 provides tagged
cylinders, AfrikaBurn's Fuel Management team delivers them from a compound on site, swaps empties for full
ones during the event, and takes everything back afterwards. No camp may hold more than 100 kg at a time.

That means tracking a few hundred cylinders, each with an owner (Gas24), a camp it's assigned to, a place it's
at (Gas24, the compound, a vehicle, a camp) and money attached to it (gas, deposit, delivery, credit). Most of
the movement happens on site, where there's no signal.

There is no previous app. In 2026 there was only the May preliminary scope. This app is new, and is meant to
sit on the same shared platform as the Container App (S2).

## Goals

1. Camps order and pay for their gas in one pass before the event, see an itemised price, and know when the
   first delivery comes.
2. No camp goes over 100 kg, and Fuel Management can show it.
3. Every cylinder can be found: where it is, who has it, and what state it's in.
4. Deliveries, swaps and collections work with **no signal**, and nothing gets lost.
5. After the event, every camp gets a correct statement within days, and deposits, credits and refunds
   follow from it without spreadsheets.
6. Gas24 sees exactly what to prepare, what's been paid, and what came back.

## Not in V1

- **Taking money.** Gas24 takes it (B1). The app records it.
- **Camp registration and placement.** The camp and its ERF come from the shared camp registry (⚠ G19).
- **Containers, water and ice.** Separate apps on the same spine.
- **Camps' own cylinders.** Not tracked, unless G6 decides they count towards the limit.
- **Refilling on site.** Every swap is a new cylinder (W8).
- **SMS or WhatsApp.** Email only, plus in-app banners.
- **Real-time tracking of vehicles.**

## Users and roles

| Role | Who | Device and connectivity | Main jobs |
|---|---|---|---|
| **Camp Lead** | The camp's main contact, plus alternate contacts with the same rights | Phone or desktop, online before the event | Set the Camp Gas Lead and refund preference, order, pay, see the statement |
| **Camp Gas Lead** | Named by the camp. Has an account (W12). Can be the Camp Lead | Phone, offline on site | Everything the Camp Lead can do for gas, plus: book top-ups at the wifi box, receive deliveries, sign for handovers on the crew's phone |
| **Fuel Management admin** | AfrikaBurn staff or volunteers running gas | Desktop, online (at the compound if G15 allows) | Setup, orders and demand, day board, stock, issues, event close, approving late changes |
| **Fuel Management crew** | The team driving the bakkies | Phone, **offline** most of the time | Receive Gas24's stock, load, deliver, collect, record condition, get sign-off, take requests, sync |
| **Gas24** | The supplier. Two roles: **orders and tags**, **finance** (S4) | Desktop, online, external company | Confirm prices, see orders, print tags, mark payments, invoice, confirm returns, sign off statements, refund |
| **AB admin** | AfrikaBurn platform staff | Desktop | Users and roles, corrections with an audit trail |

**Proposed:** a read-only AB staff role that can see everything and change nothing (same as the Container App).

## The year at a glance

Example dates for 2027 (⚠ G14). Event Mon 26 Apr – Sun 2 May.

| Phase | When | Camp | Fuel Management | Gas24 |
|---|---|---|---|---|
| **1. Setup** | January | — | Sets products and deposits from Gas24's price list, the 100 kg limit, slots, cut-offs and dates. **Opens ordering** | Confirms the price list |
| **2. Ordering** | Mon 1 Feb – Fri 26 Mar | Camp details, Camp Gas Lead, refund preference, order, delivery plan, pay | Watches orders and demand by slot | Marks payments, issues invoices |
| **3. Locked** | Fri 2 Apr – event | Sees the order and its tags. Changes go to Fuel Management. Pays by Fri 9 Apr | **Locks orders**, approves changes, chases unpaid orders | Prints tags, prepares cylinders, plans loads to the compound |
| **4. Compound** | Sat 24 – Sun 25 Apr | — | Crew receives Gas24's loads and scans them in against the manifest | Delivers to the compound |
| **5. Event** | Mon 26 Apr – Sun 2 May | Receives the first delivery, books top-ups at the wifi box, signs for handovers | Runs the day board: release lists, runs, requests, issues | Supplies extra stock if asked (G5) |
| **6. Close** | Mon 3 – Fri 7 May | Hands over every cylinder at the final collection | Final collection, compound count, hands everything back to Gas24 | Counts what came back, confirms seals |
| **7. Settle** | By mid-May | Gets the statement. Refund, credit or amount due | Checks statements, chases missing cylinders until the return deadline | Signs off statements, refunds, holds credit |

## Hard constraints

1. **No signal on site.** Only the **central wifi box** has a connection, and possibly the compound (⚠ G15).
   The crew and the camp's on-site view must work offline and queue everything until they reach a connection.
2. **The platform never holds money** (B1). Gas24 takes payments and makes refunds.
3. **100 kg per camp at all times** (B2). This is a safety rule, so the app enforces it rather than warns.
4. **Gas24 is an outside company.** It sees only its own business: orders, payments, tags, returns,
   statements. It doesn't see camp members' details beyond the Camp Gas Lead's name and number.
5. **POPIA.** Collect as little personal data as possible. No card details ever. Bank details only when needed
   and only for Gas24 finance (W3).
6. **Volunteer-run.** Keep running costs low and operations simple. Paper must still work as a fallback.

## Lessons carried over from the Container App

| Container lesson | Gas App |
|---|---|
| Nothing on site is real-time; drivers only sync at a wifi point (Container K1) | Every on-site number shows "as of [time]" |
| Sign-off belongs on the driver's device (Container D4) | The Camp Gas Lead signs on the crew's phone (W4) |
| A typed name isn't proof of delivery | A signature or a photo, plus the scanned cylinders |
| Prices changed mid-season in 2026 | Gas24 confirms prices before ordering opens; orders are snapshotted |
| Return legs went unpaid | One order, one statement: deposits are settled against everything the camp owes |
| About 4 in 10 phone numbers were from outside South Africa | Phone numbers from any country |

## Glossary

| Term | Meaning |
|---|---|
| **Camp** | Any registered project that orders gas (⚠ G3) |
| **Camp code** | The camp's short code from the registry, e.g. "DHA". Printed on every tag |
| **ERF** | The camp's plot on AB's site map, shown with its position, e.g. "ERF DHA · 8ish & F" |
| **Camp Gas Lead** | The person at the camp responsible for gas: receives deliveries, signs, books top-ups |
| **Fuel Management** | AfrikaBurn's team that runs fuel and gas on site |
| **Compound** | Fuel Management's fenced store on site where cylinders are received, kept and loaded |
| **Wifi box** | The central wifi point on site. The only reliable connection |
| **Gas24** | The gas supplier |
| **Product** | A size and gas, e.g. "LPG 19 kg". Has a gas price and a deposit |
| **Cylinder** | One physical cylinder, tracked by its tag |
| **Tag** | The label on a cylinder: camp code and number, product, QR code, cylinder ID. "DHA 3/6" is the 3rd of 6 on DHA's order |
| **Spare tag** | A pre-printed tag with a camp code and number but no product, used for top-ups: "DHA 7" (W5) |
| **Cylinder ID** | The machine ID in the QR code, e.g. "AB27-DHA-003" |
| **Order** | A camp's pre-event gas order for one edition, with a reference such as "DHA-GAS-27" |
| **Lock date** | After this, orders can't be changed by camps (B6) |
| **Slot** | A delivery window, e.g. Wed 28 Apr morning. Has a book-by cut-off |
| **First delivery** | The delivery of the camp's locked order, usually on day one |
| **Top-up / swap** | During the event: full cylinders delivered and empties collected in one visit |
| **Collection** | Empties (or all cylinders) taken back to the compound. The **final collection** takes everything |
| **Delivery request** | Any booked visit: first delivery, swap, collect-only or final collection |
| **Run** | One vehicle and crew working one slot's stops |
| **Release list** | What a run must load and where it goes: camps, cylinders, empties to collect |
| **Load (Gas24)** | One Gas24 delivery of cylinders to the compound, with a manifest |
| **Return load** | Cylinders handed back to Gas24 after the event |
| **Condition** | What the crew records at collection: empty · part-used · sealed full |
| **Statement** | The camp's final account: charges, payments, deposits back, credits, fees, balance |
| **Credit** | Money Gas24 holds for a camp for next year (B5) |
| **Edition** | One year's event, e.g. 2027 |
