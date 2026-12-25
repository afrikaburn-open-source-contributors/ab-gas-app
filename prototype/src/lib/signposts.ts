/* Signposts: places in the demo where the requirements don't say what should happen. Each one
   asks the product owners a question on the screen it is about. "Answer this" opens the
   feedback panel, and the answer becomes a GitHub issue for a maintainer to confirm.

   A signpost is a question, never a decision. `now` says what the demo does meanwhile. `code`
   points to the open question in the decisions record, when there is one; the rest were found
   while building the demo. Remove a signpost when a decision record answers it.

   On a screen, put `<Signpost id="…" />` straight after what it asks about: it pins itself to
   that element's corner as a demo note (components/ui.tsx). `at="parent"` pins it to the element
   it sits in instead, and `at="none"` shows it on its own, for a question about the whole screen. */

export interface Signpost {
  /** The screen it's on, and the moment to see it from. */
  where: string;
  href: string;
  scenario: string;
  /** Short, for the issue title. */
  title: string;
  question: string;
  now?: string;
  code?: string;
}

const make = <K extends string>(x: Record<K, Signpost>) => x;

export const SIGNPOSTS = make({
  /* Camp Lead */
  "order-uses": { where: "Order gas, step 2", href: "/camp/order", scenario: "ordering", code: "RQ8", title: "Which uses are approved automatically?",
    question: "Besides a kitchen, which uses should be approved without anyone looking? What about an order for a kitchen and something else?", now: "Only an order that is all for a kitchen is approved automatically." },
  "order-flame": { where: "Order gas, step 2", href: "/camp/order", scenario: "ordering", code: "RQ10", title: "What counts as a flame effect?",
    question: "What needs a gas safety plan besides flame effects? Fire pits, forges, large heaters?", now: "Only flame effects ask for a plan." },
  "plan-late": { where: "Order gas, step 2", href: "/camp/order", scenario: "ordering", title: "Can a camp send its safety plan later?",
    question: "Can a camp order now and finish its gas safety plan later, or change the plan after sending it?", now: "The whole plan is needed before the order can be placed, and it can't change afterwards." },
  "order-changes": { where: "Your order", href: "/camp", scenario: "locked", code: "RQ4", title: "Can an order change after it is placed?",
    question: "Can a camp add or remove cylinders after ordering? Until when, and does AfrikaBurn approve again?", now: "Only the daily numbers can change." },
  "order-reference": { where: "Your order", href: "/camp", scenario: "locked", title: "What does a camp use as its payment reference?",
    question: "The planned reference uses the camp code, but a camp may order and pay before placement gives it one. What should the reference be?", now: "A plain order number, such as GAS-27-001." },
  "order-declined": { where: "AfrikaBurn's approvals", href: "/afrikaburn", scenario: "ordering", code: "RQ8", title: "What can a camp do after its order is declined?",
    question: "Can AfrikaBurn ask for a smaller order or a better plan instead of declining? Can the camp fix it and send it again?", now: "An order is approved or declined, and a declined one ends there." },
  "camp-numbers": { where: "Camp Gas Lead's phone", href: "/onsite", scenario: "event", title: "Can the Camp Gas Lead change the daily numbers?",
    question: "Graeme named the Camp Lead for this. Should the Camp Gas Lead, who is on site, be able to do it too?", now: "Both can." },
  "camp-missed": { where: "Camp Gas Lead's phone", href: "/onsite", scenario: "event", title: "How does a camp hear about a missed delivery?",
    question: "There is no signal at the camp. If the crew misses a stop or moves it, how does the camp find out?", now: "The camp sees it only after its phone next reaches the wifi box." },
  "camp-leak": { where: "Camp Gas Lead's phone", href: "/onsite", scenario: "event", title: "What should a camp do about a gas leak?",
    question: "What exactly should the screen tell people to do, and who do they go to?", now: "The scope pack's proposed wording, naming both places it suggests." },
  /* Crew */
  "stop-tags": { where: "The crew's stop", href: "/crew/stop?camp=camp-404&slot=am", scenario: "event", code: "RQ5", title: "How does the crew record a tag?",
    question: "Without a QR code, should the crew tick tags from a list, type them, or photograph them? What if a tag is lost or unreadable?", now: "They tick tags from a list." },
  "stop-signer": { where: "The crew's stop", href: "/crew/stop?camp=camp-404&slot=am", scenario: "event", title: "Who may sign if the Camp Gas Lead isn't there?",
    question: "Can anyone at the camp sign, or only named people? If nobody is there, does the crew leave the gas or take it back?", now: "The crew can type any name, or report that nobody was there and take the gas back." },
  "stop-photo": { where: "The crew's stop", href: "/crew/stop?camp=camp-404&slot=am", scenario: "event", title: "What must the photo show when nobody signs?",
    question: "When a photo replaces a signature, what must be in it, and does anyone follow up with the camp?", now: "One photo is enough, and nobody is told." },
  "stop-flame": { where: "The crew's stop", href: "/crew/stop?camp=vuurvlieg&slot=pm", scenario: "event", code: "RQ10", title: "Does the crew wait for the fire safety officer?",
    question: "A fire safety officer signs off each flame effect before it's used. Does the app record that, and may the crew deliver the gas before it?", now: "The crew delivers, and the sign-off isn't recorded." },
  /* Fuel Management */
  "storage-kg": { where: "Stock", href: "/fuel/stock", scenario: "event", title: "Should the app help the gas team plan safe storage?",
    question: "Should the app flag camps with more than 100 kg on site, so the gas team can check that it's stored apart? Should it record that check?", now: "It shows the kg at each camp and nothing more." },
  "stock-extra": { where: "Stock", href: "/fuel/stock", scenario: "event", code: "RQ6", title: "Can a camp get extra Gas24 stock on site?",
    question: "If Gas24 has spare cylinders and a camp needs one, what happens: who agrees, who signs, how is it tagged and paid?", now: "It can't be done in the demo." },
  "cylinder-lost": { where: "Cylinders", href: "/fuel/cylinders", scenario: "final", title: "What happens to a lost or damaged cylinder?",
    question: "If a cylinder is lost, stolen or comes back damaged, who decides, and does the camp still get its deposit?", now: "A lost one stays listed at the camp, and a damaged one earns its deposit back." },
  "deposits-who": { where: "Setup", href: "/fuel/setup", scenario: "setup", code: "RQ9", title: "Who sets the deposits?",
    question: "Does Fuel Management set the deposit on each cylinder, or does Gas24, since it holds the money?", now: "Fuel Management sets them." },
  /* Gas24 */
  "prices-accept": { where: "Gas24's prices", href: "/gas24/prices", scenario: "setup", code: "RQ9", title: "Must someone accept Gas24's prices?",
    question: "Must someone say yes before Gas24 locks its prices, or is it enough that nobody rejected them? Who is it, and how long do they have?", now: "Gas24 can lock its prices as soon as it has sent them, unless Fuel Management rejects them." },
  "prices-wrong": { where: "Gas24's prices", href: "/gas24/prices", scenario: "ordering", title: "What if a locked price is wrong?",
    question: "If Gas24 finds a mistake after ordering opens, can it be fixed, and what happens to orders already placed?", now: "A locked price can't change." },
  "tags-alternative": { where: "Tags and load", href: "/gas24/tags", scenario: "locked", title: "What does \"Gas alternative\" mean on the label?",
    question: "Graeme's note says \"Gas alternative is not listed on the label\". What should be listed, or left off?", now: "The tag shows the seven agreed fields." },
  "tags-lead": { where: "Tags and load", href: "/gas24/tags", scenario: "locked", title: "What if the Gas Lead changes after the tags are printed?",
    question: "The Gas Lead's name is on every tag. Should a tag hold one name or two, and is it reprinted if the person changes?", now: "One name, and no reprint." },
  "tags-spares": { where: "Tags and load", href: "/gas24/tags", scenario: "locked", title: "What are the spare tags for?",
    question: "There are no top-ups any more. Do the 4 spares per camp replace lost tags, or something else?", now: "They replace lost or torn tags." },
  "invoice-differs": { where: "Gas24's returns", href: "/gas24/returns", scenario: "settle", title: "What if Gas24's invoice and the statement disagree?",
    question: "Gas24 writes the invoice and the app works out the statement. Which one counts if they differ? Does Gas24 also invoice when the camp orders?", now: "Both are shown side by side, and Gas24 uploads only the full invoice after the event." },
  "refund-late": { where: "Your statement", href: "/camp/statement", scenario: "settle", title: "How is a deposit paid back after the statement?",
    question: "A camp can return a cylinder at any time, but a signed-off statement doesn't change and refunds close within the year. How does a late one get its deposit?", now: "The deposit stays with Gas24 and nothing in the app pays it back." },
  "refund-deadline": { where: "Close", href: "/fuel/close", scenario: "settle", title: "When must every refund be closed out?",
    question: "Does \"within the year\" mean by 31 December, or before the next year's ordering opens? Who chases Gas24 if one is late?", now: "The gas year can't be closed until every refund is recorded." },
  /* AfrikaBurn and placement */
  "approval-who": { where: "AfrikaBurn's approvals", href: "/afrikaburn", scenario: "ordering", code: "RQ8", title: "Who approves orders, and by when?",
    question: "Which people at AfrikaBurn approve orders? What happens to one nobody has looked at by the payment deadline?", now: "Any AfrikaBurn staff member can approve, and the order simply waits." },
  "placement-late": { where: "Placement", href: "/placement", scenario: "locked", code: "RQ11", title: "What if placement isn't done when tags are printed?",
    question: "When is placement finished each year? If a camp isn't placed in time, should Gas24 wait, or print tags without the ERF and address?", now: "That camp's tags wait." },
  "placement-check": { where: "Placement", href: "/placement", scenario: "locked", title: "Who checks what a Camp Lead enters?",
    question: "A Camp Lead may type in their own ERF, code and address. Must a wrangler check them before the tags are printed?", now: "It's marked for checking, but the tags can be printed." },
  "placement-moved": { where: "Placement", href: "/placement", scenario: "locked", title: "What if a camp moves after its tags are printed?",
    question: "If a camp's address changes once its tags are printed, does Gas24 reprint them, or does the crew work from the app?", now: "The placement can't change once the tags are printed." },
  "placement-art": { where: "Placement", href: "/placement", scenario: "locked", title: "Who places artworks and mutant vehicles?",
    question: "Do art wranglers enter these for artworks? A mutant vehicle moves around: where does its gas go?", now: "Theme camp wranglers place every project, and every project has an address." },
});

export type SignpostId = keyof typeof SIGNPOSTS;
