# ENG-002: Sign-in and camp data come from the Contributors App
Date: 2026-12-13
Owner: Beyers (maintainer)
Status: accepted
Related: open questions G19 and S2 ([decisions record](../requirements/decisions-record.md)), SCOPE-009, COST-004, ROLE-002, [decision 014](../requirements/decisions-record/decision-014-accepted-the-camp-gas-lead-has-an-account.md)

## Context

The Gas App needs to know who a user is, which camps exist and who leads them, whether
each camp is approved for the edition, and each camp's ERF (SCOPE-009). The pack assumes
these come from a shared camp registry and the Quagga Portal's login, with a spreadsheet
import of camps as the fallback (COST-004, S2).

Whether that's the source is open question **G19**, the same question as the Container
App's Q8. What the Quagga Portal exposes, and by when, is **S2**
([`DECISIONS.md`](../requirements/scope/DECISIONS.md)). The pack's developer questions ask
whether the app can use the Portal's login, camps, ERFs and roles from day one, or should
start with an import and switch later
([`10-developer-questions.md`](../requirements/scope/10-developer-questions.md) question 1).

## Decision

- **Sign-in:** the Gas App signs users in with the **AfrikaBurn Contributors App (Quagga
  Portal) login**. Users don't create a separate Gas App account.
- **Camp data:** the Gas App **integrates with the Contributors App** to pull what it needs
  from there: camps and their leads, each camp's registration approval for the edition,
  and ERFs. The Contributors App is the source of this data; the Gas App doesn't keep its
  own camp registry.
- **Gas data stays here:** the Gas App keeps its own data (orders, cylinders, deliveries,
  statements).
- **Not decided here:**
  - How the data is pulled (an API, an export, or something else). That depends on the
    stack ([ENG-001](README.md#the-first-one)) and is agreed with the Contributors App's
    maintainers.
  - Gas24's login in the Portal's Suppliers app (S4, still proposed).

The Container App takes the same approach, recorded from its side as its own ENG-002.

## Alternatives considered

- **Importing camps from a spreadsheet:** the pack's fallback (S2).
- **An import instead of the shared registry:** the other option in G19.

## Consequences

- Positive:
  - A camp lead uses one account for the Contributors App, the Container App and the Gas
    App.
  - There is no separate camp registry to keep in step (COST-004).
- Negative:
  - Sign-in and ordering eligibility depend on the Contributors App being up, and on the
    interface it exposes. A change there can break sign-in here.
- Risks:
  - **Timing.** The Contributors App's own record of its integration with the Container
    App (its Decision 016, proposed) does not yet treat it as 2027 work. What this app
    does if the link isn't ready in time: Graeme's answer is that it waits for the link
    ([decision 029](../requirements/decisions-record/decision-029-proposed-the-app-waits-for-the-contributors-app-link.md),
    proposed), so the pack's spreadsheet fallback (S2) is in question until that is confirmed.
  - **Coverage.** Every kind of project may order gas
    ([decision 017](../requirements/decisions-record/decision-017-accepted-every-kind-of-project-can-order-gas.md)). It
    isn't confirmed that the Contributors App holds artworks and mutant vehicles.
  - **The Camp Gas Lead's account.** With
    [decision 014](../requirements/decisions-record/decision-014-accepted-the-camp-gas-lead-has-an-account.md) accepted, the Camp Gas
    Lead's account is a Contributors App account (ROLE-002).
  - **Users will notice this.** Camp leads sign in with their Contributors App account.
    Under [`GOVERNANCE.md`](../../GOVERNANCE.md) §Who decides what, the product owners
    give feedback on anything a user would notice.

## Follow-up

- **G19 and S2 stay open for the product owners' part:** what happens if the link isn't
  ready in time, which projects are covered, and when ERFs are known. Until they decide,
  SCOPE-009 keeps its ⚠ G19 marker.
- **Agree the interface** with the Contributors App's maintainers, and record it from this
  side, in ENG-001 or its own record. The Contributors App records the integration from its
  own side.
