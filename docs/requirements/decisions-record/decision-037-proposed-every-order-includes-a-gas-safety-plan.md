# Decision 037: Every order includes a gas safety plan
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's feedback from the clickable demo, [issue #20](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/20), 2026-12-20, waits on his answers to RQ10 and G19)
Status: proposed
Source: not in the pack
Related: SCOPE-002, SCOPE-009, ROLE-001, ROLE-009, PRIV-001, [decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md), [decision 029](decision-029-proposed-the-app-waits-for-the-contributors-app-link.md)

> **Proposed.** This is new scope. What the plan includes, and whether an order can be
> approved without it, wait on Graeme's answer to RQ10.

## Context

[Decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md) has AfrikaBurn approve gas purchases. The demo's AfrikaBurn page lists the orders waiting for approval, with each project's name and code.

On that page, on 2026-12-20, Graeme wrote:

- "The Address of each Peroject [sic] needs to be added here. Can be inpoutted [sic] here too by AB Org."
- Each Camp Lead should "describe their Fuel management system and how they positioning and using their gas", and upload images. This should show on the page, for AfrikaBurn to approve or look into, and be part of the Camp Lead's gas order.

## Decision (proposed)

- **When ordering, the Camp Lead describes how the project stores and uses its gas**: its fuel management, and where and how its cylinders are placed. They add photos.
- **AfrikaBurn sees the plan with the order**, to approve it or look into it.
- **AfrikaBurn's view of each order shows the project's address**, and AfrikaBurn can also enter the address there.

## Alternatives considered

None raised.

## Consequences

If accepted:

- New requirements for the order (SCOPE-002, ROLE-001) and for AfrikaBurn's approval (ROLE-009).
- Photos of a camp's gas storage are personal data the app doesn't collect today: PRIV-001 lists only name, email, phone and sign-off images. How long they are kept needs deciding, as PRIV-006 does for sign-off images.
- Entering the address by hand is a fallback that [decision 029](decision-029-proposed-the-app-waits-for-the-contributors-app-link.md) (proposed) rules out: there, the address comes from placement and the app has no import or hand entry.
- Risks: a plan written and photographed before the event may not match how gas is stored on site.

## Follow-up

- Question 8 to Graeme (RQ10): must each camp send in a plan before AfrikaBurn can approve its order? What must the plan include: a description, photos, a layout?
- Question 6 to Graeme (G19): whether the address and ERF come automatically from placement. If they do, when AfrikaBurn would still enter an address by hand, and who may change it, is for the team to propose.
