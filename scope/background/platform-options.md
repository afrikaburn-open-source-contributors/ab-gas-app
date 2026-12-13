# 03 — Plugins or standalone apps?

> **Background.** This was the first-pass note (23 Nov 2026). The build scope in the folder above supersedes it; where they disagree, the spec wins.

**Answers Graeme's question:** should Gas and Containers be plugins on the Theme Camp App or Quagga Portal, or
standalone apps, with the Quagga Portal linking to everything (including AB's ticketing)?

## What's already agreed

From the Shared Working Scope (v0.3, July 2026) and the Container App Scope:

- The Quagga Portal is already **several apps on one codebase and one database** (participant, org and suppliers
  apps), sharing one login, camps with roles, notifications and an audit trail.
- **"Configurable modules yes; community-made plugins no."**
- Container transport is **its own app, on the shared login** (Container App decision D1: built fresh, separate).
- Only containers, gas and water get offline builds.
- **The platform never holds money.** It tracks payments; others collect.
- **Ticketing stays with Quicket.** We link to it and record status at most.

## The three options

| | A. Plugins inside one app | **B. Separate apps on a shared spine (recommended)** | C. Fully standalone apps |
|---|---|---|---|
| What it is | Gas and Containers live inside the Theme Camp App / Quagga Portal | Each logistics service is its own app, but uses the Portal's login, camps, ERFs, roles and supplier accounts | Each app has its own login and its own copy of camps |
| Login | One | **One** | One per app (2026 Base44 container app) |
| Camp, ERF, contacts | Shared | **Shared**: typed once, used everywhere | Re-typed or re-imported per app |
| Offline field use | Hard: a big app is heavy to load and keep offline on a phone | **Each field app stays small and offline-first** | Small and offline, but duplicated |
| Who can build what | Everyone in one codebase, more coordination | **Teams build modules in parallel** against one spine | Fully independent, lots of duplication |
| Risk | One slow or broken part affects everything | Spine must exist and be stable | Data drifts; camps update details in 3 places |

## Recommendation

**Option B**, which is what the Quagga Portal monorepo already does:

1. **Quagga Portal is the front door.** One login, the camp profile, registration, and tiles linking to each
   service: Containers, Gas, Water, Ice, and Tickets (a link out to Quicket).
2. **The spine provides** what every service needs: login, camps (and artworks and MVs if they use services),
   codes and ERFs, roles (camp lead, alternates, **Camp Gas Lead**, **collection person**), supplier accounts
   (**Gas24**, the container transport contractor), notifications and the audit trail.
3. **Each logistics service is its own app or module**, so it can be offline-first and built by its own team.
4. **Containers and Gas share one offline field app for crews** (**Proposed**). Container drivers and the Fuel
   Management team need the same things: download the day's list, work offline, scan or tick, get a sign-off,
   sync at the gate or wifi box. One field app with role-based views means building that hard part once.
5. **Payments go through each supplier's own channel** (Gas24's gateway for gas; AB's channel for containers).
   The platform records status and references only.

## If the spine isn't ready in time

Each app can start by importing camps from a spreadsheet (Container Q8's fallback), then switch to the shared
login and camp registry when it's ready. That keeps Containers and Gas from waiting on the Portal.

## Decision needed

One online meeting with Ryan (Quagga Portal), Graeme, Stefan and Fin to agree:

1. Option B as the shape.
2. What the spine exposes to the apps (login, camps and ERFs, roles, supplier accounts) and by when.
3. Whether Containers and Gas share one field app.

The gas-specific questions (G1–G14 in `breakdown.md`) are a separate conversation with Gas24 and Fuel Management.
