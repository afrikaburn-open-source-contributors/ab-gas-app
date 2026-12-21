# Decision 034: AfrikaBurn signs off the amount of every order
Date: 2026-12-20
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's feedback from the clickable demo, [issue #16](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/16), 2026-12-20, waits on his answer to RQ8)
Status: proposed
Source: not in the pack
Related: ROLE-009, YEAR-002, SCOPE-013, [decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md), [decision 033](decision-033-proposed-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)

> **Proposed.** Graeme's feedback answers part of decision 025's follow-up. Who
> approves, and what they can do, wait on his answer to RQ8.

## Context

[Decision 025](decision-025-accepted-afrikaburn-approves-gas-purchases.md) says AfrikaBurn must be able to approve gas purchases, and left open what the approval covers and when it happens. The demo has every order wait for AfrikaBurn's approval before the camp can pay Gas24.

On the order page, on 2026-12-20, Graeme wrote: "We do need to have AfrikaBurn as part of the process to sign the amount off before the order can be accepted." AfrikaBurn needs to be reminded to log in at the close-off time, or periodically, to approve orders as they are made. AfrikaBurn "can contact the Project lead directly by messaging in the App can even schedue [sic] a call" when something needs discussing before approval.

## Decision (proposed)

- **AfrikaBurn signs off the amount of every order before the order is accepted.**
- The app reminds AfrikaBurn's approvers to approve orders: at the close-off time, or periodically as orders come in.
- Before approving, an approver can message the project's lead in the app, and can set up a call.

## Alternatives considered

None raised.

## Consequences

If accepted:

- ROLE-009 says what the approval covers: the amount of each order.
- Messaging in the app is new. SCOPE-013 keeps notifications to email and in-app banners, and the pack's messages are emails from Fuel Management ([`05-fuel-management.md`](../scope/05-fuel-management.md) §5.9).
- The reminders are new notifications ([`08-notifications.md`](../scope/08-notifications.md)).
- With no 100 kg order limit ([decision 033](decision-033-proposed-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md), proposed), this approval is the check on how much a project orders.

## Follow-up

- Question 2 to Graeme (RQ8): who at AfrikaBurn approves gas orders, and what do they check: only the amount, or the project's gas safety plan too ([issue #20](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/20))? Can they reduce or reject an order, or only approve it?
- How often reminders go out, and whether "set up a call" means booking a time in the app or showing a phone number. These are for the team to propose.
