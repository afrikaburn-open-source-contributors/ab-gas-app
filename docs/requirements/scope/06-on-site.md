# 06 — On-site flows: Fuel Management crew, and how offline works

Two surfaces work offline:

- the **crew app** (this file), used by the Fuel Management crew on their phones, and
- the **camp's on-site view**, used by the Camp Gas Lead ([`04`](04-camp.md) §4.7–4.10).

Both are installable web apps (or native, see [`10`](10-developer-questions.md)), high contrast, large type,
usable in direct sun with dusty hands. The crew app should be the same app as the Container App's driver app,
with a gas view (S1).

**Wireframes:** [Gas App — Flows](Gas%20App%20%E2%80%94%20Flows.html), row C (C1–C7).

---

## 6.1 How sync works on site

The rules are the Container App's ([`ab-container-app: 06-on-site.md`](https://github.com/afrikaburn-open-source-contributors/ab-container-app/blob/main/docs/requirements/scope/06-on-site.md)
§6.1), applied to gas.

**Where there's a connection**
- The **central wifi box**. Camps sync here.
- The **compound**, if it has signal or wifi (⚠ G15). **Proposed** baseline: the compound has a connection
  (a router on the same link as the wifi box). If it doesn't, the crew syncs at the wifi box at the start and
  end of each run, and the office laptop sits there too.

**What each device keeps**

| Device | Downloads | Queues |
|---|---|---|
| Crew phone | The edition's slots and products; every camp's code, name, ERF, Camp Gas Lead name and phone; every cylinder ID and label; today's and tomorrow's runs and release lists; held kg per camp; open requests | Every scan and stage change, condition, signoff (with image), issue (with photos), request taken, compound count |
| Camp phone | Its own order, cylinders, held kg, deliveries, slots and cut-offs ([`04`](04-camp.md) §4.7) | Top-up and collection requests, problem reports |

Target: a crew phone's full download, without photos, under 2 MB.

**Queue rules**
- Every queued action has a unique ID made on the device, the device time, and the user. The server applies
  each one **exactly once**; sending it twice does nothing.
- Actions are sent in the order they were made. A failed photo upload never loses the action it belongs to:
  the action syncs, the photo follows.
- Conflicts are handled as in [`03`](03-status-rules.md) track C: latest device time wins, a `sync conflict`
  issue is raised, nothing is lost.
- The app shows, always: **Offline · [n] waiting** or **Synced [time]**.
- The phone must not be able to sign out with items in the queue (it warns and refuses).

**Sync points for the crew** (K2)
- **Before each run:** at the compound, sync to get the latest requests and the release list. If the compound
  has no connection, the run uses the list as of the last sync, and requests that arrived since go on the next
  run.
- **After each run:** sync so the day board and the camps see what happened.

**Clocks:** device times are kept, but the server never trusts a device clock for a cut-off on a camp's own
request (W6). For crew-taken requests it does (**Proposed**, [`03`](03-status-rules.md) track D).

---

## 6.2 Crew app: home

- A dark header: "Fuel crew", the user, the place (compound, stop [n] of [m]), and the sync state.
- **Today's runs** assigned to this user, then **Compound tasks**: receive a Gas24 load, compound count,
  return load, take a request.
- Search any tag or camp (works offline).

---

## 6.3 Receive a Gas24 load (C1)

1. Pick the load ("Load 1 of 3 · Sat 24 Apr · manifest 212 cylinders").
2. **Scan the next tag.** Each scan shows the result in large type: "DHA 3/6 · 19 kg LPG · on manifest"
   (green), "not on this manifest" (red), "already scanned" (amber), "voided tag" (red).
3. A running table per product: scanned vs manifest.
4. **Type a tag number instead** for torn or unreadable tags. The cylinder is flagged "tag typed by hand" so
   Gas24 can reprint it (an issue).
5. Damaged cylinder: mark it damaged with a photo. It doesn't go to stock.
6. **Finish load:** shows the problems (missing, extra, damaged, typed). Problems are sent to Fuel
   Management and Gas24 after sync. Untagged stock for top-ups is counted by product ("+ 74 × LPG 19 kg for
   top-ups").

Every received cylinder becomes `at_compound`. ⚠ G5: how much time there is between the load and the first
deliveries decides whether scanning every cylinder is realistic; if not, scan at loading only and receive by
count.

**Acceptance criteria**
- Scanning the same tag twice counts it once.
- A load received offline and synced later sets the stage with the device time of each scan.

---

## 6.4 Release list and loading (C2, C3)

**Release list (C2)**
- "Wed 28 Apr · morning run", vehicle, number of camps, "top-ups booked by 18:00 yesterday", list as of
  [time].
- Totals: full to load, empties to collect.
- One card per stop: camp, ERF, **Deliver** (product and quantity; tag numbers for order cylinders),
  **Collect** (tags the camp ticked, or "any [n]").
- **Start loading.**

**Load the bakkie (C3)**
- A progress bar ("7 of 11 loaded") and **Scan a full cylinder**.
- **Order cylinders:** the scan must match the stop; a wrong tag shows "That's [tag], for [camp] on another
  run" and isn't loaded.
- **Top-ups (W5):** scan a full untagged cylinder, then the app asks which camp it's for and offers that camp's
  next spare tag ("DHA 7 (spare)"). The crew sticks it on and **scans the spare tag to link it**. The spare
  takes the cylinder's product, and its stage goes to `loaded` for that camp. If the camp has no spares left,
  a blank pool spare is used and the crew writes the camp code on it.
- **100 kg warning** per stop if the loaded cylinders plus the camp's held kg minus the empties to collect
  would go over.
- **Still to load:** what's left per stop.
- **Leave compound** (all `loaded` cylinders are on the vehicle).

---

## 6.5 At the camp: deliver, collect, sign (C4, C5)

**At the camp (C4)**
- Header: camp name, ERF, Camp Gas Lead and phone.
- **1 · Collect empties first** (so the count never goes over): scan each cylinder handed over and record its
  condition: **Empty · Part-used · Sealed full** (B4, W10). Sealed full means the seal is unbroken. A
  cylinder that isn't this camp's is refused ("That's [tag], [camp]") and raises a "wrong cylinder" issue.
- **2 · Deliver full:** scan each cylinder off the vehicle.
- **Held kg after this stop**, calculated from the scans: green "Camp holds 94 / 100 kg after this stop. OK to
  hand over", or red with the overage and what to do (K4).
- **Can't complete this stop** → exceptions (§6.6). **Get Camp Gas Lead to sign** → C5.

**Sign-off on the crew's phone (C5, W4)**
- The header changes to "Hand the phone to the camp".
- **Check and sign:** what the crew took (tags, conditions), what the camp received (tags, products), the
  camp's kg after this stop, and "Goes on your final statement: R [x]" for top-ups (W7).
- The signer's name (prefilled with the Camp Gas Lead) and a signature pad, with **Clear**.
- **Not the Camp Gas Lead — I'm signing for the camp** (a camp member can sign; it's recorded).
- **Proposed:** if the signer won't sign, the crew can take a photo of the cylinders at the cage instead, with a
  note. A typed name alone is never enough.
- **Confirm and hand back.** Stages move to `at_camp` and `collected`; the stop is `done` or `partly_done`.

**Acceptance criteria**
- The crew can't confirm a stop that would leave the camp over 100 kg.
- The DHA swap (DHA 1/6 and 2/6 out empty, DHA 7 and 8 in) leaves DHA at 94 kg and puts R 1 400 on its
  statement.
- A stop completed offline appears on the day board and in the camp's view only after the crew phone syncs,
  with the device time of the signature.

---

## 6.6 Exceptions (C6)

**What went wrong?**

| Exception | What the crew does | What the app does |
|---|---|---|
| Nobody at camp | Leave full cylinders on the vehicle. **Don't take empties without a signature.** Leave a note at the cage | Stop `missed`. Request goes to the next slot's waiting list (⚠ G7). Camp sees why after sync |
| Over 100 kg | Hand over fewer, or collect more first. If the camp has more cylinders than the app shows (its own, ⚠ G6), photograph them | Issue for Fuel Management. Delivery `held` |
| Tag missing or damaged | Type the number, or link a spare tag to the cylinder | Issue; Gas24 sees the old ID as void if a spare replaces it |
| Wrong cylinder | A cylinder at this camp belongs to another camp or isn't in the app | Collected if it's a Gas24 cylinder, with an issue; the other camp's record is corrected by Fuel Management |
| Cylinder damaged or leaking | **Don't load it.** Follow the safety procedure. Mark it and photograph it | Stage `damaged`. Gas24 and Fuel Management told |
| Access blocked | Note and photo | Stop `missed` |
| Something else | Note | Issue |

A note and photos are optional for every exception and required for "damaged". **Save and go to next stop.**

---

## 6.7 Compound count (stocktake)

Started from the Stock page ([`05`](05-fuel-management.md) §5.6). On the crew phones: scan every cylinder in
the compound and record its condition. Several phones can count at once; a cylinder scanned twice counts once.
**Finish count** shows what's expected but not found, and what's found but not expected. Both become issues.

---

## 6.8 Final collection and return loads

- **Final collection runs** are ordinary runs whose requests are `final_collection`: collect every cylinder
  the camp holds. The release list shows every tag the camp should have.
- Cylinders the camp can't find stay `at_camp` and appear on the "not back" list (D5).
- **Return load:** at the compound, scan cylinders onto a return load for Gas24, with their condition (as
  collected, re-checked if needed). **Hand over** records the time and the Gas24 driver's name and signature
  (or photo). Stages move to `returned_to_gas24`.

---

## 6.9 Sync screen (C7)

At a connection: "Wifi box · connected" (or compound), then **Sent**: one row per stop with a tick or a
warning ("Nobody at camp · moved to next run"), then **Got from the office**: new requests for the next run.
**Open [next] list.**

---

## 6.10 Paper fallback

If the crew app fails, Fuel Management prints the release lists ([`05`](05-fuel-management.md) §5.5). The crew
writes tag numbers, conditions and signatures on paper. Fuel Management enters them afterwards as overrides,
with "entered from paper" as the reason. The statement treats them like any other movement.
