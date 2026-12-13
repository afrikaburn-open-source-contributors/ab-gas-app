# Requirements

What the Gas App must do, for whom, and why. Requirements come first and are written at
user-story level: they do not cover every edge case. The engineers' airtight account of
what to build lives in [`../specifications/`](../specifications/README.md). Full rules:
[`../README.md`](../README.md).

The product owners decide what goes in here ([`GOVERNANCE.md`](../../GOVERNANCE.md)). They
don't work in this repository: engineers record their decisions.

## What is here

| Path | Role |
| ---- | ---- |
| [`scope/`](scope/README.md) | The v1.0 scope pack: Fin's v1.0 draft (25 Nov 2026), with the overview, data model, status rules, camp, Fuel Management, crew and Gas24 flows, offline sync, notifications, non-functional rules, developer questions and wireframes, the first-pass background notes, and Graeme's original brief (Nov 2026). **Frozen** on 2026-12-13 |
| [`requirements.md`](requirements.md) | Requirements with stable `PREFIX-NNN` IDs, restated from the pack milestone by milestone, plus anything decided since |
| [`requirement-index.md`](requirement-index.md) | Every ID, one row each |
| [`requirements-change-record.md`](requirements-change-record.md) | Append-only log of changes to `requirements.md` only |
| [`decisions-record.md`](decisions-record.md) + `decisions-record/` | Product decisions, proposed decisions awaiting the product owners, and open questions |
| [`member-list.md`](member-list.md), [`links.md`](links.md) | People (by role) and references |
| [`meeting-minutes/`](meeting-minutes/README.md) | Notes from product-owner and stakeholder meetings |
| [`AGENTS.md`](AGENTS.md) | How to edit **this** folder |

Where these disagree, the later word wins: an accepted decision record over
`requirements.md`, and `requirements.md` over the pack.

## The scope pack is frozen

The pack was written to be edited: its `DECISIONS.md` says it "overrides everything
else", and asks for answered questions to be moved into it. That was how it worked while
it was the working document.

**From 2026-12-13 it is frozen** ([decision 002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md)).
It is still a requirement, cited by file and section. Answers and changes now go into
decision records and `requirements.md`. The pack's own "overrides everything else" no
longer applies.

### Changes made when it was published

The pack is the author's text, apart from these changes made when it was published to
this public repository:

- Graeme's brief was converted from .docx to markdown (`reference/gas-project-app-brief-nov-2026.md`), because the .docx stored its author's name in its metadata. Names of people outside the working group were replaced with their roles; the text is otherwise unchanged.
- In `background/breakdown.md`, names of people outside the working group were replaced with their roles.
- Links to Fin's private wireframe canvases were pointed at the HTML exports in this folder.
- Links to the Container App's pack were pointed at [`ab-container-app`](https://github.com/afrikaburn-open-source-contributors/ab-container-app), and updated when that pack moved to `docs/requirements/scope/` on 2026-12-13. They point at that repository's `main`, so they resolve once its seed pull request is merged.
- The pack moved from `scope/` to `docs/requirements/scope/` on 2026-12-13.

The pack's own IDs (for example `B2, W1, G6`) are kept in the decision records
that carry them forward, so a reference in the pack can always be followed.
