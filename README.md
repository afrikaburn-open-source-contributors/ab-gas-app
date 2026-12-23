# AfrikaBurn Gas App

An app to run central gas supply to AfrikaBurn camps. Camps order and pay Gas24
before the event, and Gas24 tags every cylinder. AfrikaBurn's Fuel Management team
delivers and collects cylinders on site with offline tools (there is no
signal), and every camp gets a final statement covering deposits, credits and
refunds. No more than 100 kg of gas is stored together on site, which Fuel Management
arranges.

**Status: requirements and decisions.** There is no app code yet. A throwaway clickable
demo for product owners lives in [`prototype/`](prototype/README.md) and is published on
GitHub Pages ([ENG-003](docs/engineering-decisions/eng-003-proposed-a-clickable-demo-on-github-pages.md)).

## Start here

| If you want to… | Read |
| --- | --- |
| Understand what the app must do | [`docs/requirements/requirements.md`](docs/requirements/requirements.md) |
| See what's decided, proposed and still open | [`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md) |
| Read the original brief | [`docs/requirements/scope/reference/gas-project-app-brief-nov-2026.md`](docs/requirements/scope/reference/gas-project-app-brief-nov-2026.md) |
| Read the scope, flows and wireframes | [`docs/requirements/scope/`](docs/requirements/scope/README.md) (frozen) |
| Click through a demo of the app, with sample data | [`prototype/`](prototype/README.md) |
| Write or review a specification | [`docs/specifications/`](docs/specifications/README.md) |
| Answer the developer questions (stack, hosting, offline) | [`docs/engineering-decisions/`](docs/engineering-decisions/README.md) |
| Contribute | [`CONTRIBUTING.md`](CONTRIBUTING.md), then [`docs/README.md`](docs/README.md) |
| Work on it as an AI agent | [`AGENTS.md`](AGENTS.md) |

The wireframes are HTML files in `docs/requirements/scope/`. Download one and open it in a
browser.

## How it is run

Self-governing ([`GOVERNANCE.md`](GOVERNANCE.md)): the product owners decide what the
app does, a maintainer interprets that into specifications and builds it. People:
[`MAINTAINERS.md`](MAINTAINERS.md).

**Never put real personal data in this repository**, and bank details never in any
form. Security and privacy problems are reported privately: [`SECURITY.md`](SECURITY.md).

## Related

- [`ab-container-app`](https://github.com/afrikaburn-open-source-contributors/ab-container-app):
  the Container App, whose offline patterns this app reuses (open question S1).
- [`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app):
  the AfrikaBurn Contributors App, the source of sign-in and camp data
  ([ENG-002](docs/engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)), and possibly of supplier accounts (S4).

## Licence

None chosen yet (open question L1). The repository is public but not yet licensed
for reuse.
