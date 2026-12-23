# Decision 040: The ERF and camp code come from placement
Date: 2026-12-22
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), WhatsApp to Beyers, 2026-12-22, answer 6. First raised in his feedback from the clickable demo, [issue #19](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/19), 2026-12-20
Status: accepted
Source: pack G19, S2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-009, SCOPE-013, SCOPE-016, ROLE-010, BRIEF-007, [decision 037](decision-037-accepted-flame-effects-need-a-gas-safety-plan.md), [decision 029](decision-029-superseded-the-app-waits-for-the-contributors-app-link.md), [decision 017](decision-017-accepted-every-kind-of-project-can-order-gas.md), [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)

## Context

Open question G19 asked where camps and their ERFs come from. [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) answered from engineering: the Contributors App's login and camp data. Graeme's answer of 2026-12-14 ([decision 029](decision-029-superseded-the-app-waits-for-the-contributors-app-link.md)) was that if that link isn't ready in time, the app waits for it, with no spreadsheet import.

On the demo's Camp Lead home page, on 2026-12-20, he asked for each project's ERF number and camp code, which the placement team gives once placement is done, and whether they could arrive automatically once the theme camp wrangler assigns the project an address.

Asked to confirm, he answered on 2026-12-22: "yes, we just dont knw [sic] how the ycasn [sic] do it". Ideally it would be automatic, "if we used the same log in as the org to access or apps or another API way", or "the themecamp [sic] wranglers must do so". They can be alerted by email and WhatsApp to log in and allocate "all the projects codes and erf numbers and addresses". "This couls [sic] also be done when the project lead gets it, but it would be better and eliminate human error if it was automated".

## Decision

- **Each project's ERF number, camp code and address come from placement**, once the theme camp wranglers have placed it.
- **Automatically if possible**: through the shared login and camp data from the Contributors App ([ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)), or another link between the apps.
- **If not, entered in the app by hand**: the theme camp wranglers are alerted to log in and allocate each project's code, ERF number and address. The Camp Lead may enter them once placement gives them out. Automatic is preferred, to avoid mistakes.

## Alternatives considered

- The app waits for the Contributors App link, with no fallback ([decision 029](decision-029-superseded-the-app-waits-for-the-contributors-app-link.md)). Replaced by this decision: entry by hand is the fallback.
- Importing camps from a spreadsheet (S2's fallback). Not raised in his answer.

## Consequences

- Decision 029 is superseded. SCOPE-016 and ROLE-010 are added, SCOPE-009 points to them, and G19 is closed.
- A late Contributors App link no longer blocks the first season, but entry by hand needs accounts for theme camp wranglers (ROLE-010), and a way to tell them who is still to be placed.
- If a Camp Lead enters their own ERF and code, someone needs to check them.
- Tags show the camp's ERF and address ([decision 038](decision-038-accepted-what-each-cylinder-tag-shows.md)) and are printed after the lock date. If placement isn't done by then, the tags can't carry them (⚠ RQ11).
- Graeme asks for the wranglers to be alerted by email and WhatsApp. SCOPE-013 leaves WhatsApp out of scope, so the app sends email and in-app banners only, unless that changes.
- Which kinds of project the Contributors App holds is [decision 017](decision-017-accepted-every-kind-of-project-can-order-gas.md)'s question; this decision applies to every kind.

## Follow-up

- When placement is done, compared with the lock date (⚠ RQ11).
- Whether art wranglers do the same for artworks.
