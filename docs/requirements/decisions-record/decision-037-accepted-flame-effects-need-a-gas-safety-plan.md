# Decision 037: Flame effects need a gas safety plan
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp messages to Beyers, 2026-12-22, answering the questions raised on the feedback pull requests, answers 8 and 2. First raised in his feedback from the clickable demo, [issue #20](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/20), 2026-12-20
Status: accepted
Source: not in the pack
Related: SCOPE-002, SCOPE-009, SCOPE-016, ROLE-001, ROLE-009, PRIV-001, PRIV-006, [decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md)

## Context

[Decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md) has AfrikaBurn approve gas purchases. The demo's AfrikaBurn page lists the orders waiting for approval, with each project's name and code.

On that page, on 2026-12-20, Graeme wrote:

- "The Address of each Peroject [sic] needs to be added here. Can be inpoutted [sic] here too by AB Org."
- Each Camp Lead should "describe their Fuel management system and how they positioning and using their gas", and upload images. This should show on the page, for AfrikaBurn to approve or look into, and be part of the Camp Lead's gas order.

Asked whether every camp must send in a plan before its order is approved, and what it must include, he answered on 2026-12-22: "Only when using special effects." The plan has "Photos and drawings and description of system they use, how they protect thegas [sic] bottle and make it safe from tampering and their gas rated systems". The effect "need[s] to be signed off at the event by a fire saferty [sic] officer before th [sic] special effect can be used". Where the gas is placed may have to be marked in the theme camp placement tool; "all we need is the layot [sic] as a scematic [sic] to be uploaded for the gas app."

In his answer about AfrikaBurn's approval ([issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16)), he said that for flame effects AfrikaBurn checks in with the project, and confirms it has planned its gas sign-off, before approving the order.

## Decision

- **A project ordering gas for flame or other special effects adds a gas safety plan to its order.** Projects ordering gas only for other uses, such as a kitchen, don't.
- **The plan has**: a description of the gas system; photos and drawings of it; how the cylinders are protected and kept safe from tampering; the gas-rated equipment used; and the layout as a schematic, uploaded to the app.
- **AfrikaBurn sees the plan with the order**, to look into it before approving.
- **AfrikaBurn's view of each order shows the project's address**, which comes from placement with the ERF and camp code ([issue #19](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/19)).
- **A fire safety officer signs off each effect at the event** before it is used. Where the gas sits is marked in the theme camp placement tool, outside this app.

## Alternatives considered

- A plan with every order, as the feedback first read. Narrowed by his answer to special effects only.

## Consequences

- New requirement SCOPE-016. PRIV-001 changes: the app collects the plan's photos, drawings and schematic.
- How long the plan's files are kept needs deciding, as PRIV-006 does for sign-off images.
- AfrikaBurn no longer needs to enter an address by hand on this page: it comes from placement.
- Risks: a plan sent in before the event may not match how gas is set up on site. The fire safety officer's sign-off on site covers that.

## Follow-up

- Whether the app records the fire safety officer's sign-off at the event, and if so who that officer is in the app.
- What counts as a special effect, if anything besides flame effects.
