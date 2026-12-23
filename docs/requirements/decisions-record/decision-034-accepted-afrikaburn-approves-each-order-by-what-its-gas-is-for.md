# Decision 034: AfrikaBurn approves each order by what its gas is for
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp messages to Beyers, 2026-12-22, answering the questions raised on the feedback pull requests, answer 2. First raised in his feedback from the clickable demo, [issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16), 2026-12-20
Status: accepted
Source: not in the pack
Related: ROLE-009, SCOPE-013, SCOPE-016, YEAR-002, [decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md), [decision 033](decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)

## Context

[Decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md) says AfrikaBurn must be able to approve gas purchases, and left open what the approval covers and when it happens. The demo has every order wait for AfrikaBurn's approval before the camp can pay Gas24.

On the order page, on 2026-12-20, Graeme wrote: "We do need to have AfrikaBurn as part of the process to sign the amount off before the order can be accepted." AfrikaBurn needs reminding, at the close-off time or periodically, to approve orders as they are made, and "can contact the Project lead directly by messaging in the App can even schedue [sic] a call".

Asked who approves, what they check, and whether they can reduce or reject an order, he answered on 2026-12-22 that "they need to check what the gas is used for". Kitchen use "would automaticakly [sic] be approved". For flame effects, AfrikaBurn would "chek [sic] in with the project and ascertain what they doing and they have planned gas sign off etc before approving their gas order". They may need to talk to all the flame-effect projects, which "should happen and scheduled via the app". He added: "Well at least thats my understanding."

## Decision

- **Each order says what its gas is for, and AfrikaBurn approves the order before it is accepted.**
- **Gas for a kitchen is approved automatically.**
- **For flame effects, AfrikaBurn checks in with the project** and makes sure it knows what the project is doing and that the project has planned its gas sign-off, then approves the order.
- AfrikaBurn can message a project's lead in the app and schedule a chat or call there. The app reminds approvers to approve orders, at the close-off time or periodically as orders come in.

## Alternatives considered

None raised.

## Consequences

- ROLE-009 says what the approval covers, and SCOPE-016 adds what the gas is for, the approval and in-app messaging to the scope.
- Messaging and scheduling in the app are new. SCOPE-013 keeps notifications to email and in-app banners, and the pack's messages are emails from Fuel Management ([`05-fuel-management.md`](../scope/05-fuel-management.md) §5.9).
- The reminders are new notifications ([`08-notifications.md`](../scope/08-notifications.md)).
- With no 100 kg order limit ([decision 033](decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)), this approval is the check on what a project orders.
- Risks: Graeme gave this as his understanding. AfrikaBurn's approvers haven't confirmed it.

## Follow-up

- Who at AfrikaBurn approves, and whether they can reduce or reject an order (⚠ RQ7). Graeme's answer didn't say.
- Which uses besides a kitchen, such as hot water or heating, are approved automatically.
- How a flame-effect project's gas safety plan feeds the approval ([issue #20](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/20)).
