# Clickable demo

A clickable demo of the AfrikaBurn Gas App, for the product owners to try before the app
exists. It follows the frozen [scope pack](../docs/requirements/scope/README.md) and the
[decision records](../docs/requirements/decisions-record.md). Where the scope pack's
wireframes are older than a decision (no top-ups, no QR codes on tags, no 100 kg limit on
orders, refunds instead of credit), the demo follows the decision.

**This is not the app.** It has no sign-in, no server, no database and no real data. It is
a throwaway, and none of its code is meant to become the app
([ENG-003](../docs/engineering-decisions/eng-003-proposed-a-clickable-demo-on-github-pages.md)).
The one exception is the **Feedback** button: what a product owner sends from it goes to a
Firebase project of its own and becomes a GitHub issue
([ENG-004](../docs/engineering-decisions/eng-004-proposed-product-owner-feedback-through-firebase.md)).
Specifications, not this demo, say what the app does.

Once a maintainer turns GitHub Pages on, `main` publishes it at
<https://afrikaburn-open-source-contributors.github.io/ab-gas-app/>.

## What you can do in it

The start page lists 20 journeys for seven roles, all from the repository's fictional cast
([`AGENTS.md`](../AGENTS.md) §Cast). Each journey says which moment of the year it starts
from and loads it for you.

| Role | Who you are | Where | Journeys |
| --- | --- | --- | --- |
| Camp Lead | Alice Hatter, Camp 404 (code `DHA`), phone first | `/camp`: order, plan, statement, sign-in | Order gas and say what it's for, follow approval and payment, change your daily numbers, the statement after the event |
| Camp Gas Lead | Ren Notfound, on a phone, offline | `/onsite`, and the crew's `/crew/stop` to sign | On site with no signal, sign on the crew's device |
| Fuel Management crew | Jabu, on a phone, offline | `/crew`, `/crew/stop` | Run a delivery round, final collection |
| Fuel Management | Kim van Zyl, on a desktop | `/fuel`: setup, orders, stock, cylinders, runs, close | Set up the year, follow the orders, count in Gas24's load, the run plan and changes, find a cylinder by its tag, chase and send back |
| Gas24 | Orders and finance, on a desktop | `/gas24`: prices, tags, returns | Enter and lock prices, orders and payments, print tags and send the load, count returns and refund |
| AfrikaBurn | Staff who approve, on a desktop | `/afrikaburn` | Approve orders |
| Theme camp wrangler | AfrikaBurn placement, on a desktop | `/placement` | Add an ERF, code and address |

The other camps (Karoo Kombuis, Dust Bunnies, The Long Drop Inn, Vuurvlieg Collective and
Stofpad Saloon) order alongside Camp 404 in the sample year.

The bar at the top of every screen lets you:

- **switch role**, to see the same moment from someone else's side;
- **jump to a moment of the year**. There are seven: setup, ordering open, ordering
  closed, Gas24's load, event day, final collection and settle up. Each loads sample
  data for that moment, built by replaying the same actions people take, so every moment
  is one the app could really reach;
- **move the clock on** 15 minutes at a time;
- **read the emails** the app would send, which never leave the browser;
- **read the guide** of journeys to try;
- **read the open questions**. Screens that depend on one carry a tag with its code
  (`G7`, `RQ3`), and where the demo fills a gap itself the tag says **Proposed**. The handling
  fee has a switch to try 10% and 15%. A switch is not an answer;
- **follow the signposts**. Where the requirements don't say what should happen, a
  purple **? Question** pin sits on the corner of the part of the screen it asks about. It
  is a demo note, drawn over the app in a colour the app never uses, so nobody takes it for
  a feature. Open it to see the question and what the demo does for now, with the part it is
  about outlined, then **Answer this** to answer through the Feedback panel. A question about
  a whole screen shows as a pin of its own. The open questions panel lists them all, and
  **Hide signposts** in the bar clears them from the screens. They live in
  [`src/lib/signposts.ts`](src/lib/signposts.ts): remove one when a decision record
  answers it.

The Camp Gas Lead's and the crew's phones are offline first. Each has its own switch
("Walk to the wifi box", "Drive to the wifi box"): taps wait on the phone and reach
everyone else only when the phone is back in range, and the phone says when it was last
updated. Both phones use the on-site theme, high contrast for sunlight.

Everything you do in the journeys is kept in this browser only (`localStorage`, under the
key `ab-gas-demo-v2`). Open a second tab to play two people at once: the tabs share the
same data. **Reset** in the bar starts the moment over, and **Night** switches the Camp
Lead's phone and the desktop consoles to the dark theme.

On a phone, the bar's controls fold away behind a **Demo controls** button, which shows who
you are and the moment, so the screen under them has room. They fold again when you pick a
role, a journey or a signpost, and stay open or folded when you reload (`localStorage`, key
`ab-gas-demo-controls`). On wider screens the bar shows everything, as before.

## Giving feedback

**Feedback** in the bar lets a product owner point at anything on a screen and say what is
wrong or missing. Hover outlines what you would pick and a click picks it (with a keyboard:
Tab to it and press Enter; Esc cancels), or choose **The whole page**. Each **Proposed**
tag also has **Decide on this proposal**, to say whether the app should do it.

What you send becomes a **public** GitHub issue on this repository, labelled for triage
(`needs-decision` for proposals). The page, the role you are playing, the moment of the
year, the demo clock, the theme (light, dark or on site) and the picked element are added
for you, and so are your browser and window size ("Chrome 131 on macOS", "1280×800"); an
input's contents never are. A screenshot is optional: capture this tab, or attach a
picture. Either is redrawn before it is sent, so a photo's location data stays on your
device. The name you give is shown on the issue as not verified.

Without the `NEXT_PUBLIC_FIREBASE_*` settings (a local copy, a fork) the panel says feedback
isn't switched on and sends nothing. Don't point a local copy at the real project to try
it: every message would file a real, public issue and use up one of the day's 30, and once
App Check is enforced the project refuses writes from anywhere but the published demo
anyway. Test the rules with the emulators instead. The Firebase rules, their tests and the
functions that file the issues are in [`firebase/`](firebase/README.md).

## What it leaves out

- Sign-in. The sign-in screen is there, but it just lets you in as Alice Hatter.
- Payments. Gas24's gateway and recorded EFT payments change the sample data and nothing
  else. No money moves, and the app won't move money either
  ([`AGENTS.md`](../AGENTS.md) rule 16).
- Access rules, money totals and offline sync done properly. The app does these on the
  server ([`AGENTS.md`](../AGENTS.md) §Hard rules); the demo fakes them in the browser.
- Bank details. The demo never asks for them.
- Anything the scope pack and the decision records don't say. Where the demo has to fill
  a gap, the screen says it is proposed.

## Run it

You need Node 22.6 or later and pnpm 10.

```bash
cd prototype
pnpm install --frozen-lockfile
pnpm dev      # http://localhost:3100
pnpm check    # types, tests and the static build, as CI runs them
```

The tests in [`test/`](test/) cover the rules the journeys rely on, such as the order
total, automatic approval for kitchens, the gas safety plan for flame effects, prices that
lock, no tags before approval, payment and placement, changes after the cut-off, the
offline queue, the statement and the refunds that must be paid before the year closes. They
also check that every signpost is on its screen, and the feedback record's shape.

## Stack

The same frontend stack as the Contributors App, for parity: Next.js 16 as a static export,
React 19, Tailwind CSS 4 and TypeScript 7. The reasons for each dependency are in
[ENG-003](../docs/engineering-decisions/eng-003-proposed-a-clickable-demo-on-github-pages.md),
and for the Firebase SDK in
[ENG-004](../docs/engineering-decisions/eng-004-proposed-product-owner-feedback-through-firebase.md).
The fonts are Barlow Semi Condensed, under the [SIL Open Font License](src/app/fonts/OFL.txt).

| Where | What |
| --- | --- |
| [`src/app/`](src/app/) | One folder per role: `camp/`, `onsite/`, `crew/`, `fuel/`, `gas24/`, `afrikaburn/`, `placement/` |
| [`src/lib/`](src/lib/) | The sample data, the moments of the year, the journeys, the open questions, the signposts and the rules that change state |
| [`src/components/`](src/components/) | The demo bar, the phone and desktop frames, the Feedback panel and shared pieces |

## Publishing

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds the demo and
publishes it to GitHub Pages, under `/ab-gas-app`, whenever `main` changes it. To turn it
on once, a maintainer sets **Settings → Pages → Source** to **GitHub Actions**.
