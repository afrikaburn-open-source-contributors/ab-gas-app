# AGENTS.md

Operating guide for AI agents working in this repository. Humans are welcome to read it
too. It is a **digest**: the rules an agent needs on hand, distilled from the sources of
truth below. It never overrides them.

- **What the app must do:** [`docs/requirements/`](docs/requirements/README.md): the frozen
  scope pack, `requirements.md`, and the decision records. Requirements win over everything
  here.
- **Exactly what to build:** approved specifications in
  [`docs/specifications/`](docs/specifications/README.md). No new behaviour without one.
- **How decisions get made:** [`GOVERNANCE.md`](GOVERNANCE.md). **How to make a change:**
  [`CONTRIBUTING.md`](CONTRIBUTING.md).
- **How it is built:** [`docs/engineering-decisions/`](docs/engineering-decisions/README.md).
- **The docs rulebook:** [`docs/README.md`](docs/README.md).

## Read this first

1. **There is no app code and no deployment of the app yet.** Most work right now is
   documentation: restating requirements, writing specifications, recording decisions. The
   clickable demo in [`prototype/`](prototype/README.md) is a throwaway for the product
   owners, not the app ([ENG-003](docs/engineering-decisions/eng-003-proposed-a-clickable-demo-on-github-pages.md)).
2. **Real personal data never enters this repository.** None is held yet. Once ordering opens, the app will hold camp contacts' details and, for some refunds, bank details. None of it is ever copied into this repository, and bank details never appear here in any form, masked or not. Fixtures, examples,
   screenshots and test data are always fictional (§Cast).
3. **The repository is public.** Anything committed is published, and stays in the history
   even after it is deleted.
4. **Branch, open a pull request, never commit to `main`.** Branch protection is off for now
   ([`GOVERNANCE.md`](GOVERNANCE.md) §Branch protection); the rule is not.
5. **You do not make product decisions, and the product owners don't work in the
   repository.** When a requirement is ambiguous, write your interpretation in the
   specification and raise a `needs-decision` issue; a maintainer takes it to the product
   owners and records their answer as a decision record. Don't build around a guess.

If you find a security or privacy problem, report it privately: [`SECURITY.md`](SECURITY.md).

## What this is

The AfrikaBurn Gas App, the app that runs central gas supply to AfrikaBurn camps: ordering and paying Gas24 before the event, tagging every cylinder, on-site delivery and collection with offline tools, and a final statement for every camp.

```
docs/requirements/scope/    the v1.0 scope pack: requirements, frozen, cited by file and section
docs/requirements/          requirements.md (PREFIX-NNN IDs), decision records, open questions
docs/specifications/        airtight specifications, one per piece of work
docs/engineering-decisions/ ENG-NNN: stack, hosting, subsystem design (ENG-001 = stack, not yet written)
scripts/                    check-commit-title.sh, check-docs.py, and their tests
prototype/                  the clickable demo for the product owners (ENG-003), not the app
```

## Requirements and specifications

- **Requirements** say what the app must do and why, at user-story level. They don't cover
  every edge case. They are the **frozen scope pack**, **`requirements.md`** and the
  **decision records**; where they disagree, the later word wins (decision record, then
  `requirements.md`, then the pack).
- **Specifications** are the engineers' airtight account of exactly what to build to
  satisfy the requirements: every state, transition, permission, validation, error and
  edge case. Template: [`docs/specifications/README.md`](docs/specifications/README.md).
- **Never edit `docs/requirements/scope/`.** Cite it: `docs/requirements/scope/02-data-model.md`
  §Pricing rules.
- **`requirements.md` grows milestone by milestone.** Before a milestone's specification is
  written, restate the pack sections it needs, faithfully and in the pack's own terms,
  keeping its **Proposed** markers and open questions. Proposed items go to the product
  owners for feedback.
- **An open question is answered by a recorded decision**, never by code.

## Commands

```bash
python3 scripts/check-docs.py                                           # links, IDs, index (CI runs it)
python3 scripts/check-docs.py --write-index                             # regenerate requirement-index.md
scripts/check-commit-title.sh "docs(specs): add the foundations spec"   # check a title (hook mode)
scripts/check-commit-title.sh --pr-title "<title>"                      # strict mode, as CI checks PR titles
scripts/check-commit-title.test.sh && scripts/check-docs.test.sh        # test the checkers
git config core.hooksPath .githooks                                     # check commits as you write them
```

The clickable demo ([`prototype/`](prototype/README.md)) has its own commands. CI runs
`pnpm check` on every pull request, and tests the feedback backend's rules and function
([`prototype/firebase/`](prototype/firebase/README.md)).

```bash
cd prototype && pnpm install --frozen-lockfile   # install the demo's pinned dependencies
pnpm dev                                         # run it at http://localhost:3100
pnpm check                                       # types, tests, static build (CI runs it)
```

The app itself has no build, test or lint gate yet. **When app code arrives, the pull
request that introduces it adds the gate command here and runs it in CI**, after `ENG-001`
(stack and hosting) is accepted.

## Hard rules

### For every change

1. **Every claim cites its source**: a requirement ID, a pack section, or a decision record.
   A rule without a source is an invention.
2. **Requirement IDs are append-only.** Never renumber or reuse; strike through and annotate
   ([`docs/README.md`](docs/README.md) §Requirement IDs).
3. **No secrets, no real personal data, no raw exports**, in any file, issue or pull request.
   `.gitignore` blocks spreadsheet files at the repository root and `.env*` files as a
   backstop, not as the control.
4. **No dependency without a reason written down.** The app installs nothing yet; its
   first dependency comes with the stack decision (`ENG-001`). The demo in `prototype/` has
   its own, with their reasons in [ENG-003](docs/engineering-decisions/eng-003-proposed-a-clickable-demo-on-github-pages.md)
   and, for the feedback backend,
   [ENG-004](docs/engineering-decisions/eng-004-proposed-product-owner-feedback-through-firebase.md).
   Each one is a deliberate choice: check the package, its publisher and its age. GitHub
   Actions are pinned to a commit, not a tag.

### From the requirements (once app code exists)

5. **Access is checked on the server, on every request**, and the access tests are written
   first, with negative cases (`requirements.md` §Access control). Hiding something in the
   UI is never the boundary.
6. **Money is whole cents, totalled on the server**, and prices are snapshotted when
   submitted; an amount sent from a browser is never trusted (§Money).
7. **Offline actions are applied once.** Each queued action has a unique ID and the device
   time; the server ignores a repeat; a queued action is never lost (§Offline).
8. **Nothing claims to be live when it isn't.** What depends on a sync shows when it was
   last updated (§Offline).
9. **Times are stored in UTC** and shown in South African time; offline events keep device
   and server time (§Time).
10. **Collect the minimum personal data**, and show it only to the roles the requirements
    name (§Personal data).

### Engineering practice (once app code exists)

Carried over from `ab-contributors-app`. These are engineering choices, not requirements;
`ENG-001` may revise them.

11. **Every bug fix comes with a regression test**, seen to fail without the fix.
12. **Prefer a well-maintained existing component** to hand-rolling a solved problem (phone
    input, date picker, signature capture, QR scanning).
13. **Schema changes are generated and append-only** once a database exists: never
    hand-write a migration, never edit one that has been merged.
14. **It boots without configuration**, to an honest "not configured" state, so anyone can
    run it on day one.

### Specific to this app

15. **The 100 kg rule is a storage rule on site, not an order limit** (BRIEF-002, CON-003). The app doesn't limit how much gas a camp orders or receives; Fuel Management's gas team keeps no more than 100 kg stored together ([decision 033](docs/requirements/decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)). Don't build the pack's 100 kg checks.
16. **The app never holds or moves money.** It records payments, statuses and references; Gas24 takes payments and makes refunds (BRIEF-001, MONEY-006).
17. **Bank details are encrypted at rest, visible to Gas24 finance only, and never logged**: the audit log records that they existed, never what they were (PRIV-002, ACCESS-007). Collecting them only at refund time is [decision 005](docs/requirements/decisions-record/decision-005-accepted-bank-details-only-at-refund-time.md); collecting them up front as well is not decided.
18. **Gas24 sees only its own business**: camps that ordered, and only the fields the requirements allow (CON-004, ACCESS-003). That is the Camp Gas Lead's name and number and the Camp Lead's name and email ([decision 020](docs/requirements/decisions-record/decision-020-accepted-gas24-also-sees-the-camp-lead-s-name-and-email.md)).
19. **Weights are nominal** (the cylinder's size, such as 19 kg; the range is open question G20), never measured (SAFETY-004).
20. **A statement does not change after sign-off** ([`10-developer-questions.md`](docs/requirements/scope/10-developer-questions.md) question 12).
21. **A phone cannot sign out with actions still queued** (OFFLINE-008).
22. **Paper must keep working**: printed release lists, and paper records entered later as overrides (OFFLINE-012).

## Verification (how to be right, not just confident)

These lessons were learned in
[`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app),
where this guide was seeded from. Nearly every expensive mistake there had the same shape:
a plausible belief, stated as fact, never measured.

- A migration verified against a live database (inserts, both uniqueness rules, the
  cascade) still broke every questionnaire write in the product, because the verification
  never ran the kind of query the app actually used. _Proving a constraint behaves is not
  proving the queries that depend on it still run._
- Documents described a file format as "encrypted", in three places, taken from a tool's
  own description. `file` said JSON. Nobody had run `file`.
- Three wrong diagnoses of the same CI failure, each argued well. The answer came from a
  **timestamp**: a real build takes minutes, and these were dying in one second.

And one learned here: this repository's commit-title checker passed all its tests on the
machine it was written on, and rejected almost every valid title on a Mac with an English
locale, because the test was only ever run in one locale. _A green run proves the
environment it ran in._

So, here:

- **Measure before you claim.** If you are about to write "this is because…", run the thing
  that would show it.
- **Attribute before you blame.** A failing check on your branch is not automatically yours,
  and not automatically flaky. Run it on `main`, and more than once.
- **A test that cannot fail proves nothing.** After writing one, break the thing on purpose
  and watch it go red.
- **A test that passes for the wrong reason is worse than none.** Assert something that is
  *present* before asserting an absence; build fixtures from the real vocabulary (the
  statuses, roles and products the requirements define), and check the fixture actually
  moves the number.
- **Restating is not deciding.** When you restate the pack, keep its words, its **Proposed**
  markers and its open questions. Softening, strengthening or "tidying" a requirement is
  making a product decision.
- **Report what happened.** If a step was skipped, say so. "Verified" is read literally.

## Process

- **Specification first.** No new behaviour without an approved specification.
- **Adversarial review.** A non-trivial piece of work ends with an independent review
  hunting for access holes, privacy leaks, contradictions and departures from the
  requirements. Findings are fixed before the pull request is merged.
- **Pull requests use a typed template.** `.github/pull_request_template.md` routes to
  `.github/PULL_REQUEST_TEMPLATE/<type>.md`; fill only that template. **Summary** is for a
  human; the agent fills the sections after it. **What Changed** is three sentences and 500
  characters at most.
- **A change of product intent cites the decision record** that records the product
  owners' decision.
- **Issues:** `needs-triage` means unreviewed; `needs-decision` means the product owners
  must decide first. Taxonomy: [`docs/triage.md`](docs/triage.md).
- **No new tooling layers without discussion.** Suggest, don't add.
  The one agreed skill is `review-pr`
  ([`.claude/skills/review-pr/`](.claude/skills/review-pr/SKILL.md)): when someone asks for
  a pull request review, follow it. Its `SKILL.md` is shared with `ab-contributors-app` and `ab-container-app`,
  so change it in all three. A review it posts never counts as a maintainer's.

## Git

```bash
git checkout main && git pull --ff-only
git checkout -b <type>-<short-description>      # e.g. docs-foundations-spec
# …work…
git push -u origin <branch>
gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<type>.md
```

- **Titles are Conventional Commits**, checked in CI: `docs(requirements): record the
  payment-mode decision`. Lowercase, imperative, no full stop, 72 characters at most.
  Scopes: `requirements` · `specs` · `eng` · `repo` (optional for repo-wide changes) ·
  `prototype` (the clickable demo). Full
  rules: [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Pull requests are squash-merged; the title becomes the commit on `main`.

## Cast, for examples

Fixtures, mockups, examples and tests only. **People are always fictional.** Camp and place
names are for colour: never write an example that suggests a feature exists for one real
camp ([`GOVERNANCE.md`](GOVERNANCE.md) §The neutrality rule).

- **Camps:** Camp 404, Karoo Kombuis, Dust Bunnies, The Long Drop Inn, Vuurvlieg Collective, Stofpad Saloon.
- **People:** Alice Hatter, Ren Notfound, Jabu, Kim van Zyl. Emails `@example.com`; phone numbers like `+27 00 000 0000` (no real number starts with 0 after +27).
- **Gas:** camp code `DHA`; tags such as "DHA 3/6" and spare "DHA 7"; cylinder IDs such as `AB27-DHA-003`; order reference `DHA-GAS-27`; products LPG 9 kg and 19 kg.
- **Edition:** AfrikaBurn 2027.

Gas24 is the real supplier and appears in ordinary examples; never name a real business in a negative example (a failed payment, a disputed count): use a fictional one such as LosKop Gas.
