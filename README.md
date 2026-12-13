# AfrikaBurn Gas App

An app to run central gas supply to AfrikaBurn camps: camps order and pay Gas24 before the event, Gas24 tags
every cylinder, AfrikaBurn's Fuel Management team delivers, swaps and collects cylinders on site (offline), and
every camp gets a final statement covering deposits, credits and refunds. No camp may hold more than 100 kg of
gas at any time.

**Status: scoping.** There is no code here yet. This repository holds the build scope.

## Start here

- [`scope/README.md`](scope/README.md): the build scope, how to read it, and the suggested build order.
- [`scope/DECISIONS.md`](scope/DECISIONS.md): requirements from the brief, working answers and open questions.
  It overrides the rest of the scope.
- [`scope/10-developer-questions.md`](scope/10-developer-questions.md): questions for whoever builds it.
- [`scope/reference/gas-project-app-brief-nov-2026.md`](scope/reference/gas-project-app-brief-nov-2026.md): the
  original brief.

## Related

- [ab-container-app](https://github.com/afrikaburn-open-source-contributors/ab-container-app): the Container App
  scope. Both apps need the same offline field tooling (`DECISIONS.md` S1).
- [ab-contributors-app](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app): the
  AfrikaBurn Contributors App (Quagga Portal), whose login, camps, roles and supplier accounts this app may
  share (`DECISIONS.md` S2, S4).
