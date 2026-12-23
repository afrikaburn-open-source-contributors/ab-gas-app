# Decision 029: The app waits for the Contributors App link
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's answer on Tally form "Container & Gas apps: what we need first", answer 1.2, submitted 2026-12-14, asks for confirmation with Gas24, Fuel Management, AfrikaBurn and the team)
Status: superseded
Source: pack G19, S2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-009, [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)

> **Superseded** by [decision 040](decision-040-accepted-the-erf-and-camp-code-come-from-placement.md) on 2026-12-22: the ERF and camp code come
> from placement, automatically if possible, or entered by hand.

## Context

Open question G19 asked where camps and their ERFs come from. [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) answered that from engineering: the Contributors App's login and camp data. Still open were what happens if that link isn't ready in time, which projects it covers, and when ERFs are known.

## Decision (as proposed)

If the link to the Contributors App isn't ready in time, **the app waits for it**: no spreadsheet import. The Contributors App holds **artworks and mutant vehicles** as well as theme camps. A project's **ERF is known once the theme camp wranglers finish placement**.

## Alternatives considered

- Importing camps from a spreadsheet (S2's fallback). Not chosen in this answer.

## Consequences

- The app would have had no fallback for a late link, so the link's delivery date is on the path for the first season.
