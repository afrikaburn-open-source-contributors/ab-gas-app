# Decision 032: The Camp Gas Lead signs on the crew's device
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's feedback from the clickable demo, [issue #15](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/15) and [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22), 2026-12-20, waits on his answer to RQ3)
Status: proposed
Source: raised in this repository (RQ3); pack R2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: RULE-002, RULE-003, ROLE-002, BRIEF-008, [decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md)

> **Proposed.** Graeme's feedback answers RQ3, but it reverses his answer to
> [decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md), so it is taken back to him to confirm. An engineer records
> whether he accepts, changes or rejects it.

## Context

The working answer W4 had the Camp Gas Lead sign on the crew's phone. On 2026-12-14 Graeme rejected it ([decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md)): Fuel Management has the camp leads sign "on thoer phone of [sic] a dedicated tablet". Whose device, and which lead, became open question RQ3.

On 2026-12-20, on the demo's card for the Camp Gas Lead ("Phone, offline · Sign for a handover"), Graeme wrote: "This will happen on the Fuel/Gas Management crews tablet or phone where the camps gas laisoin/lead will sign." In [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22) he adds that the signing happens "on their phone or tablet at the theme camp with no internet connection", is saved offline, and updates "from the gas leads terminal" once back in connectivity. Whose device "their" and "the gas leads terminal" mean isn't clear.

## Decision (proposed)

**The Camp Gas Lead signs for each handover on the Fuel Management crew's phone or tablet**, at the camp and offline. The crew's device keeps the signature and sends it when it reaches a connection.

## Alternatives considered

- The Camp Gas Lead signs in the camp's own app, as the brief describes. Rejected by the pack (R2) because the camp has no signal on site.
- Graeme's answer of 2026-12-14, "on thoer phone of [sic] a dedicated tablet", read as the camp lead's own phone.

## Consequences

If accepted:

- RQ3 is answered, and RULE-002 and ROLE-002 change: signing happens on the crew's device.
- The pack's sign-off on the crew's phone ([`06-on-site.md`](../scope/06-on-site.md) §6.5, wireframe C5) applies again, with a tablet allowed as well as a phone.
- The demo's card for the Camp Gas Lead says "Sign for a handover" on their own phone, and should change.

## Follow-up

- Question 5 to Graeme: does the Camp Gas Lead always sign on the crew's phone or tablet, never their own? And whose device is "the gas leads terminal" in issue #22?
