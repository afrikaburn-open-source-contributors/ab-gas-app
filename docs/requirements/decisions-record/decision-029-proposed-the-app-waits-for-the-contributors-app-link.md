# Decision 029: The app waits for the Contributors App link
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's answer on Tally form "Container & Gas apps: what we need first", answer 1.2, submitted 2026-12-14, asks for confirmation with Gas24, Fuel Management, AfrikaBurn and the team)
Status: proposed
Source: pack G19, S2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-009, [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)

> **Proposed.** Graeme's answer asks for confirmation before it is settled. An
> engineer takes it back to the product owners and records whether they accept, change
> or reject it.

## Context

Open question G19 asked where camps and their ERFs come from. [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) answered that from engineering: the Contributors App's login and camp data. Still open were what happens if that link isn't ready in time, which projects it covers, and when ERFs are known.

## Decision (proposed)

If the link to the Contributors App isn't ready in time, **the app waits for it**: no spreadsheet import. The Contributors App holds **artworks and mutant vehicles** as well as theme camps. A project's **ERF is known once the theme camp wranglers finish placement**.

## Further feedback (2026-12-20)

Recorded 2026-12-21 by Beyers (maintainer).

- On the demo's Camp Lead home page ([issue #19](https://github.com/afrikaburn-open-source-contributors/ab-gas-app/issues/19)), Graeme asks for each project's **ERF number and camp code**, which the placement team gives once placement is done. He asks whether they can arrive **automatically once the theme camp wrangler has assigned the project an address**, or must be loaded by hand by AfrikaBurn. Loading them by hand would mean giving people in set AfrikaBurn roles (participant, theme camp wrangler, art wrangler) access to the app's back end.
- The engineering answer is automatic: [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) takes camps and their ERFs from the Contributors App, where placement happens. Whether the camp code comes from placement too isn't recorded yet.
- Question 6 to Graeme (G19): should the ERF and camp code come into the app automatically once placement gives the camp an address? Is the camp code the one placement gives?

## Alternatives considered

- Importing camps from a spreadsheet (S2's fallback). Not chosen in this answer.

## Consequences

- If accepted, the app has no fallback for a late link, so the link's delivery date is on the path for the first season.
