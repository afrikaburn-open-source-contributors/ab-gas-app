# ENG-003: A clickable demo for the product owners, hosted on GitHub Pages
Date: 2026-12-17
Owner: Beyers (maintainer)
Status: proposed
Related: [ENG-002](eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md), [`ENG-001`](README.md#the-first-one) (reserved), the scope pack's [wireframes](../requirements/scope/README.md#wireframes), the [decisions record](../requirements/decisions-record.md), open question S1

## Context

The product owners have the scope pack and its wireframes: two canvases of screens for
camp ordering, the camp on site, the Fuel Management crew offline, the Fuel Management
desktop and Gas24 ([`../requirements/scope/README.md`](../requirements/scope/README.md)
§Wireframes). Since then their December answers have changed a good deal of what the
wireframes show: there are no top-ups
([decision 015](../requirements/decisions-record/decision-015-accepted-no-top-ups-the-order-is-held-at-the-compound-and-the-camp-sets-its-daily-numbers.md)),
no QR codes on tags
([decision 007](../requirements/decisions-record/decision-007-accepted-tie-on-tags-printed-by-gas24-with-spares-and-no-qr-code.md)),
and the 100 kg limit blocked at every point
([decision 019](../requirements/decisions-record/decision-019-superseded-the-100-kg-limit-blocks-at-every-point.md), since superseded by
[decision 033](../requirements/decisions-record/decision-033-accepted-the-100-kg-limit-is-a-storage-rule-not-an-order-limit.md)).
Static wireframes also don't show what it is like to move through a journey: place an
order, wait for AfrikaBurn's approval and payment before tags are printed, see a camp's
change reach Fuel Management only when the phone gets to the wifi box.

The maintainers want something the product owners can click through, more real than the
wireframes, before any of the app's real logic, security or backend exists. `ENG-001`, the
stack and hosting of the real app, isn't written yet. The Container App built the same
kind of demo for its product owners, and this one starts from it.

## Decision

- **A separate, throwaway demo in [`prototype/`](../../prototype/README.md).** It is not the
  app and none of it is meant to become the app. It has no sign-in, no server, no database
  and no real data: everything is sample data from the repository's fictional cast
  ([`AGENTS.md`](../../AGENTS.md) §Cast), kept in the browser (`localStorage`) and reset
  from the demo bar.
- **It follows the decisions record where the wireframes are older.** Where the demo has
  to fill a gap, the screen says it is proposed, and open questions carry a tag with their
  code.
- **The same frontend stack as the Contributors App and the Container App's demo**, for
  parity: Next.js, React, Tailwind CSS and TypeScript, at the versions pinned in
  `prototype/package.json` (Next.js 16.5, React 19.3, Tailwind 4.3.5, TypeScript 7.0). The
  demo is a static export (`output: "export"`), so it needs no server.
- **Hosted on GitHub Pages** from this repository, at
  <https://afrikaburn-open-source-contributors.github.io/ab-gas-app/> (base path
  `/ab-gas-app`), built and published by
  [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml) when `main` changes
  the demo. A maintainer turns Pages on once, with "GitHub Actions" as the source.
- **Pull requests check it** in [`checks.yml`](../../.github/workflows/checks.yml): types,
  the tests of the demo's rules, and the static build.
- **Its dependencies are the demo's own** (`prototype/package.json`), pinned to exact
  versions, installed with a two-day minimum release age, and watched by Dependabot. Each
  one is there for the stack above:

  | Package | Why |
  | --- | --- |
  | `next`, `react`, `react-dom` | The Contributors App's frontend framework, built as static files |
  | `tailwindcss`, `@tailwindcss/postcss`, `postcss` | The Contributors App's styling; the design tokens in [`../design/`](../design/README.md) are loaded as CSS |
  | `typescript`, `@types/*` | Type checking, as in the Contributors App |

  The tests use Node's built-in test runner, so there is no test framework.

- **No specification needed.** "No new behaviour without an approved specification"
  ([`AGENTS.md`](../../AGENTS.md), [`../specifications/`](../specifications/README.md)) is
  about the app. The demo ships no behaviour to anyone: it acts out the scope pack and the
  decisions record, so a change to it needs a pull request, not a specification.
- **Not decided here:** anything about the real app's stack, hosting, data or offline
  approach. That stays with `ENG-001`. Whether the crew's phone becomes a view in the
  Container App's driver app is open question S1; the demo's crew phone works the same
  way as the Container App demo's driver phone, and that answers nothing.

## Alternatives considered

- **Firebase Hosting now.** Rejected for the demo: it needs a Firebase project and
  credentials before there is anything to host, and the demo has no backend to put there.
- **The wireframes themselves.** They show fixed screens: nothing changes when you act,
  and they predate the product owners' December answers.
- **A design tool's prototype.** It can't show state moving between people, such as a
  Camp Gas Lead's offline change reaching Fuel Management at the wifi box.

## Consequences

- Positive:
  - The product owners can try every journey on any device, from a link, with no account.
  - Building the screens in the real frontend stack tests the requirements against it
    early.
- Negative:
  - The demo's screens encode the open questions as switches and notes. A switch is not an
    answer: open questions are still answered by decision records, never by the demo.
  - It is code that the app will not reuse, and it has to be kept from drifting into "the
    app" by accident.
- Risks:
  - **Mistaken for the app.** Every screen says it is a demo, and the intro page says what
    it leaves out. The hard rules in [`AGENTS.md`](../../AGENTS.md) that apply "once app code
    exists" (access on the server, money totalled on the server, offline actions applied
    once) are for the app, and the demo makes no claim to meet them.
  - **Real data.** The demo must only ever use the fictional cast. It is public.

## Follow-up

- A maintainer turns on GitHub Pages (Settings → Pages → Source: "GitHub Actions").
- Write `ENG-001` before the app's first code. It decides the real stack, and whether the
  demo is kept, frozen or removed once the app is usable.
