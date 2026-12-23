# Decision 032: The Camp Gas Lead signs on the crew's device
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp messages to Beyers, 2026-12-22, answering the questions raised on the feedback pull requests, answer 5: "yes alway [sic] the delivery gas phone or tabet [sic]". First raised in his feedback from the clickable demo, [issue #15](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/15) and [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22), 2026-12-20
Status: accepted
Source: raised in this repository (RQ3); pack R2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: RULE-002, RULE-003, ROLE-002, BRIEF-008, [decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md), [decision 039](decision-039-accepted-every-cylinder-is-tracked-by-its-tag.md)

## Context

The working answer W4 had the Camp Gas Lead sign on the crew's phone. On 2026-12-14 Graeme rejected it ([decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md)): Fuel Management has the camp leads sign "on thoer phone of [sic] a dedicated tablet". Whose device, and which lead, became open question RQ3.

On 2026-12-20, on the demo's card for the Camp Gas Lead ("Phone, offline · Sign for a handover"), Graeme wrote: "This will happen on the Fuel/Gas Management crews tablet or phone where the camps gas laisoin/lead will sign." In [issue #22](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/22) he added that signing happens offline at the camp and updates the app once back in connectivity.

That reversed his answer to decision 006, so it was put back to him: does the Camp Gas Lead always sign on the crew's phone or tablet, never their own? On 2026-12-22 he answered yes.

## Decision

**The Camp Gas Lead always signs for each handover on the Fuel Management crew's phone or tablet**, at the camp and offline, never on their own phone. The crew's device keeps the signature and sends it when it reaches a connection.

## Alternatives considered

- The Camp Gas Lead signs in the camp's own app, as the brief describes. Rejected by the pack (R2) because the camp has no signal on site.
- The camp lead's own phone, as Graeme's answer of 2026-12-14 could be read ([decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md)). Replaced by this decision.

## Consequences

- RQ3 is answered. ROLE-002 and RULE-002 change: signing happens on the crew's device.
- The pack's sign-off on the crew's phone ([`06-on-site.md`](../scope/06-on-site.md) §6.5, wireframe C5) applies again, with a tablet allowed as well as a phone.
- A photo can still replace a refused signature ([decision 006](decision-006-rejected-the-camp-gas-lead-signs-on-the-crew-s-phone.md), RULE-003).
- The demo's card for the Camp Gas Lead says "Sign for a handover" on their own phone, and should change.
