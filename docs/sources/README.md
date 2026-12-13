# Sources

| Field                  | Value                                                              |
| ---------------------- | ------------------------------------------------------------------ |
| **Category**           | Planning                                                           |
| **Doc status**         | Historical — frozen on 2026-12-13                                  |
| **Normative language** | Descriptive only                                                   |
| **Requirement IDs**    | N/A — primary sources; `requirements.md` cites them                |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                       |

The primary sources this app was scoped from. They are kept **verbatim** and are
**never edited** to match the app. They are evidence, not authority:
[`../requirements/`](../requirements/README.md) is the source of truth, and where a
source disagrees with it, the source is out of date.

## What is here

| Path | What it is |
| --- | --- |
| [`scope/`](scope/README.md) | The Gas App scope pack, v1.0 draft (25 Nov 2026) by Fin: overview, data model, status rules, camp, Fuel Management, crew and Gas24 flows, offline sync, notifications, non-functional rules, developer questions and wireframes, the first-pass background notes, and Graeme's original brief (Nov 2026). |

## Frozen on 2026-12-13

The scope pack was written to be edited: its `DECISIONS.md` says it "overrides
everything else", and asks for answered questions to be moved into it and the spec
files updated. That was how the pack worked while it was the working document.

**From 2026-12-13 it is frozen** ([decision record 002](../requirements/decisions-record/decision-002-accepted-freeze-the-scope-pack-as-a-source.md)).
Answers and changes now go into `requirements.md`, the decision records and the
specifications. The pack's own "overrides everything else" no longer applies.

## Changes made on import

The pack is the author's text, apart from these changes made when it was published
to this public repository:

- Graeme's brief was converted from .docx to markdown (`reference/gas-project-app-brief-nov-2026.md`), because the .docx stored its author's name in its metadata. Names of people outside the working group were replaced with their roles; the text is otherwise unchanged.
- In `background/breakdown.md`, names of people outside the working group were replaced with their roles.
- Links to Fin's private wireframe canvases were pointed at the HTML exports in this folder.
- Links to the Container App's pack were pointed at [`ab-container-app`](https://github.com/afrikaburn-open-source-contributors/ab-container-app), and updated when that pack moved to `docs/sources/scope/` on 2026-12-13.
- The pack moved from `scope/` to `docs/sources/scope/` on 2026-12-13.

## Citing a source

Cite the file and section: `docs/sources/scope/02-data-model.md` §Pricing rules.
The pack's own IDs (for example `B2, W1, G6`) are kept in the decision
records that replace them, so a reference in the pack can always be followed.
