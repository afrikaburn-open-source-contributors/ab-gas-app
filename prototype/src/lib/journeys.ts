/* The guide: who uses the Gas App, and the journeys to try, each with the moment to start from
   and where it begins. Scope references point into docs/requirements/scope/. */

export interface Journey {
  id: string;
  title: string;
  ref: string;
  story: string;
  scenario: string;
  start: string;
}

export interface Role {
  id: "lead" | "gaslead" | "crew" | "fm" | "gas24" | "ab" | "wrangler";
  label: string;
  person: string;
  device: string;
  home: string;
  journeys: Journey[];
}

export const ROLES: Role[] = [
  {
    id: "lead", label: "Camp Lead", person: "Alice Hatter", device: "Phone first", home: "/camp",
    journeys: [
      { id: "j-order", title: "Order gas", ref: "04 §4.3–4.5", scenario: "ordering", start: "/camp/sign-in", story: "Sign in, order as much as Camp 404 needs, say what the gas is for and plan what arrives each day. Pick flame effects to see the gas safety plan." },
      { id: "j-pay", title: "Approval and payment", ref: "04 §4.6, 07 §7.4", scenario: "ordering", start: "/camp", story: "Kitchen gas is approved automatically; anything else waits for AfrikaBurn. Then pay Gas24." },
      { id: "j-plan", title: "Change your daily numbers", ref: "04 §4.8", scenario: "event", start: "/camp/plan", story: "Move cylinders between days before the cut-off. After it, your change goes to Fuel Management." },
      { id: "j-statement", title: "Statement after the event", ref: "07 §7.7", scenario: "settle", start: "/camp/statement", story: "See what Gas24 refunds: your deposits, and unused sealed gas less a handling fee. Gas24's full invoice sits beside it." },
    ],
  },
  {
    id: "gaslead", label: "Camp Gas Lead", person: "Ren Notfound", device: "Phone, offline", home: "/onsite",
    journeys: [
      { id: "j-onsite", title: "On site with no signal", ref: "06 §6.2, 04 §4.8", scenario: "event", start: "/onsite", story: "See what's at your camp as of your last sync, what was signed for, and change tomorrow's numbers. They send when you reach the wifi box." },
      { id: "j-sign", title: "Sign on the crew's device", ref: "Decision 032", scenario: "event", start: "/crew/stop?camp=camp-404&slot=am", story: "You never sign on your own phone. The crew hands you theirs at your camp: check the tags and sign." },
    ],
  },
  {
    id: "crew", label: "Fuel Management crew", person: "Jabu", device: "Phone, offline", home: "/crew",
    journeys: [
      { id: "j-run", title: "Run a delivery round", ref: "06 §6.3–6.6", scenario: "event", start: "/crew", story: "Load tagged cylinders at the compound, deliver and collect empties at each camp, and get the Camp Gas Lead's signature on your phone, or a photo if they won't sign." },
      { id: "j-final", title: "Final collection", ref: "05 §5.7", scenario: "final", start: "/crew", story: "Collect the last cylinders and record whether each is empty, part-used or still sealed." },
    ],
  },
  {
    id: "fm", label: "Fuel Management", person: "Kim van Zyl", device: "Desktop", home: "/fuel",
    journeys: [
      { id: "j-fm-setup", title: "Set up the year", ref: "05 §5.2", scenario: "setup", start: "/fuel/setup", story: "Set the dates, slots and deposits. Reject Gas24's prices if they're too expensive, and open ordering once they're locked." },
      { id: "j-fm-orders", title: "Follow the orders", ref: "05 §5.3", scenario: "locked", start: "/fuel/orders", story: "See every order, what it's for, its approval and payment, and let an unpaid camp go ahead with a reason." },
      { id: "j-fm-load", title: "Count in Gas24's load", ref: "06 §6.3", scenario: "load", start: "/fuel/stock", story: "Check the load against what was ordered and take it into stock at the compound." },
      { id: "j-fm-runs", title: "Run plan and changes", ref: "05 §5.5", scenario: "event", start: "/fuel/runs", story: "Place each camp's visits on a run, decide changes asked after the cut-off, and handle problems from the crew." },
      { id: "j-fm-find", title: "Find a cylinder by its tag", ref: "Decision 039", scenario: "event", start: "/fuel/cylinders", story: "Type a tag such as DHA 3 to see where the cylinder is, who has it and every move it made." },
      { id: "j-fm-close", title: "Chase and send back", ref: "05 §5.7", scenario: "final", start: "/fuel/close", story: "See which cylinders are still out, then send everything collected back to Gas24." },
    ],
  },
  {
    id: "gas24", label: "Gas24", person: "Orders and finance", device: "Desktop", home: "/gas24",
    journeys: [
      { id: "j-g24-prices", title: "Enter and lock prices", ref: "07 §7.3", scenario: "setup", start: "/gas24/prices", story: "Enter this year's gas prices, send them to Fuel Management, then lock them so ordering can open." },
      { id: "j-g24-pay", title: "Orders and payments", ref: "07 §7.4", scenario: "locked", start: "/gas24", story: "Mark payments that came in by EFT and see which orders can't be tagged yet." },
      { id: "j-g24-tags", title: "Print tags and send the load", ref: "07 §7.2", scenario: "locked", start: "/gas24/tags", story: "Print each paid and placed camp's tags, with all seven fields, then send the load to the compound." },
      { id: "j-g24-returns", title: "Count returns and refund", ref: "07 §7.6–7.7", scenario: "settle", start: "/gas24/returns", story: "Count what came back by product, note differences with photos, sign off each statement, add your invoice and record the refund." },
    ],
  },
  {
    id: "ab", label: "AfrikaBurn staff", person: "Approver", device: "Desktop", home: "/afrikaburn",
    journeys: [
      { id: "j-ab", title: "Approve orders", ref: "Decisions 034, 037", scenario: "ordering", start: "/afrikaburn", story: "See what each order's gas is for and read the gas safety plan for flame effects, then approve or decline it." },
    ],
  },
  {
    id: "wrangler", label: "Theme camp wrangler", person: "AfrikaBurn placement", device: "Desktop", home: "/placement",
    journeys: [
      { id: "j-place", title: "Add an ERF, code and address", ref: "Decision 040", scenario: "locked", start: "/placement", story: "Most projects arrive from the Contributors App. Enter the one that didn't, so Gas24 can print its tags." },
    ],
  },
];
