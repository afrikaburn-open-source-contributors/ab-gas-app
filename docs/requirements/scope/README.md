# AfrikaBurn Gas App — Build Scope

**Version:** 1.0 draft · 25 Nov 2026 · owner: Fin

This folder is the full scope for the app that runs gas supply to AfrikaBurn camps, from ordering through to
the final statement. Gas24 supplies the cylinders. AfrikaBurn's Fuel Management team delivers them on site.
The app covers:

- Fuel Management setting up the year: products, prices, deposits, the 100 kg limit, delivery slots and cut-offs
- camps ordering and paying Gas24 before the event
- locking orders and producing the cylinder tags Gas24 prints
- receiving Gas24's stock at the compound
- daily deliveries, swaps and collections on site, with offline tools for the crew and the camp
- event close: collecting every cylinder, counting stock and handing it back to Gas24
- final statements: deposits back, credit for unused sealed gas, refunds and credit carried to next year

It's written for the developer building it. It describes **what** the app must do and the rules it must
follow. **How** to build it (stack, hosting, libraries) is yours to propose. See
[`10-developer-questions.md`](10-developer-questions.md).

The Container App ([`ab-container-app`](https://github.com/afrikaburn-open-source-contributors/ab-container-app/blob/main/docs/requirements/scope/README.md)) solves many of the same
problems: offline field work, sync at a wifi point, sign-off on the crew's device, a board that shows "as of"
times. This spec reuses those patterns and says so where it does. If both apps are built by the same team,
build the shared parts once (S1).

## How to read it

| # | File | What's in it |
|---|---|---|
| — | [`DECISIONS.md`](DECISIONS.md) | What the brief fixes, the working answers this spec assumes, and what's still open. **Read this second.** It overrides everything else |
| 01 | [`01-overview.md`](01-overview.md) | The problem, users, the year at a glance, hard constraints, glossary. **Read this first** |
| 02 | [`02-data-model.md`](02-data-model.md) | Entities, fields, relationships, pricing rules, the 100 kg rule |
| 03 | [`03-status-rules.md`](03-status-rules.md) | Status tracks, allowed transitions, who can trigger what |
| 04 | [`04-camp.md`](04-camp.md) | Camp Lead and Camp Gas Lead flows: details, order, pay, on-site top-ups, statement |
| 05 | [`05-fuel-management.md`](05-fuel-management.md) | Fuel Management admin flows: setup, orders, day board, stock, event close |
| 06 | [`06-on-site.md`](06-on-site.md) | Fuel Management crew flows, the camp's on-site view, and how offline sync works |
| 07 | [`07-gas24.md`](07-gas24.md) | Gas24 flows: orders, tag printing, payments and invoices, returns, statements, refunds |
| 08 | [`08-notifications.md`](08-notifications.md) | Every email the app sends and when |
| 09 | [`09-non-functional.md`](09-non-functional.md) | Security, privacy (POPIA), reliability, accessibility, cost |
| 10 | [`10-developer-questions.md`](10-developer-questions.md) | Questions for you before you start |
| — | [Wireframes](#wireframes) | Two design canvases. Screen IDs (A1, C4, D3…) are used throughout the spec |
| — | [`background/`](background/) | The first-pass breakdown (risks R1–R12), the tag format note and the platform options note. The spec files win where they disagree |
| — | [`reference/`](reference/gas-project-app-brief-nov-2026.md) | Graeme's original *AfrikaBurn Gas Project App Brief* (Nov 2026), converted to markdown |

## Wireframes

Both canvases are exported as HTML files in this folder. Download one and open it in a browser.

| Canvas | Screens |
|---|---|
| [Gas App — Flows (mobile)](Gas%20App%20%E2%80%94%20Flows.html) | **A1–A6** camp ordering · **B1–B4** camp on site and after · **C1–C7** Fuel Management crew, offline |
| [Gas App — Admin & Gas24](Gas%20App%20%E2%80%94%20Admin%20%26%20Gas24.html) | **D1–D6** Fuel Management desktop · **E1–E4** Gas24, including the A4 tag sheet |

Where a wireframe and the spec differ, the spec wins.

## Markers used in the spec

- **⚠ G#**: waiting on an answer (listed in `DECISIONS.md`, with who owns it). Build around it. Each one is
  kept to a setting or a single screen so the answer doesn't force a rewrite.
- **Proposed**: the brief said nothing, so this is a sensible default. Confirm it before you build it.
- **W#**: a working answer this spec and the wireframes assume until it's confirmed.
- **B# / S# / K#**: a requirement fixed by the brief, an item still to scope, or a knock-on effect (see
  `DECISIONS.md`).

## Suggested build order

| Milestone | What | Why this order |
|---|---|---|
| M1 Foundations | Sign-in and roles on the shared spine (camps, ERFs, Camp Gas Lead, Gas24 supplier account), edition setup | Nothing else works without camps and roles. If the spine isn't ready, import camps from a spreadsheet (S2) |
| M2 Ordering and payment | Camp details, order wizard, price snapshot, payment in tracked mode, Gas24 order and payment views, invoices | The ordering window is the first deadline camps feel |
| M3 Lock and tags | Locking orders, creating cylinder records, tag print files, load manifests, spare tag packs | Gas24 needs tags weeks before the event |
| M4 Operations (online) | Day board, release lists (printable), delivery requests taken by Fuel Management, stock view, issues | Gives a working event even if offline slips |
| M5 On-site (offline) | Crew app (receive, load, deliver, collect, sign-off), the camp's on-site view, offline queue and sync | The hardest part. Start a spike early, alongside M1. Shared with the Container App driver app if possible (S1) |
| M6 Close and money | Final collection, compound count, return to Gas24, statements, refunds, carry-forward credit, reports | Needed after the event, so it can land last, but it must exist before deposits are refunded |

Printed release lists and tag lists (M4) are the fallback if M5 isn't solid by the event. Fuel Management
plus paper can run deliveries, as it did before this app existed. Everything done on paper must be entered
afterwards so the statements are right.

## Conventions

- "Camp" means any registered project that orders gas (theme camp, and possibly artworks and mutant
  vehicles, ⚠ G3).
- "Camp Lead" includes alternate contacts. The **Camp Gas Lead** is a separate role on the camp and can be the
  same person.
- Money is South African rand, stored as whole cents. Every total is calculated on the server.
- The platform **never holds money** (B1). Gas24 is paid and refunds directly. The app records amounts,
  statuses and references.
- Times are stored in UTC and shown in South African time (SAST). Offline actions also record the time on the
  device.
- Weights are the cylinder's **nominal** size in kg (9 or 19), never a measured weight.
- Camp codes are stored in upper case and are unique (they come from the shared camp registry).
- Example camps, people, dates and prices are made up.
