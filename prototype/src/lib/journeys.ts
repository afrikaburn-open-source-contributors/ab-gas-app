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
  id: "lead" | "gaslead" | "crew" | "fm" | "gas24" | "ab";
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
      { id: "j-order", title: "Order gas", ref: "04 §4.3–4.5", scenario: "ordering", start: "/camp/sign-in", story: "Sign in, order Camp 404's cylinders, declare your own, plan what arrives each day, and stay under 100 kg." },
      { id: "j-pay", title: "Approval and payment", ref: "04 §4.6, 07 §7.4", scenario: "ordering", start: "/camp", story: "Follow the order through AfrikaBurn's approval, then pay Gas24. Tags are printed only once both are done." },
      { id: "j-plan", title: "Change your daily numbers", ref: "04 §4.8", scenario: "event", start: "/camp/plan", story: "Move cylinders between days before the cut-off. After it, your change goes to Fuel Management." },
      { id: "j-statement", title: "Statement after the event", ref: "07 §7.7", scenario: "settle", start: "/camp/statement", story: "See your deposits and gas credit for sealed cylinders, less the 15% handling fee." },
    ],
  },
  {
    id: "gaslead", label: "Camp Gas Lead", person: "Ren Notfound", device: "Phone, offline", home: "/onsite",
    journeys: [
      { id: "j-onsite", title: "On site with no signal", ref: "06 §6.2, 04 §4.8", scenario: "event", start: "/onsite", story: "See what your camp holds against 100 kg, as of your last sync, and change tomorrow's numbers. They send when you reach the wifi box." },
      { id: "j-sign", title: "Sign for a handover", ref: "06 §6.5", scenario: "event", start: "/onsite/handover", story: "Confirm what the crew delivered and collected. Whose device you sign on is still open: switch between a tablet and your phone." },
    ],
  },
  {
    id: "crew", label: "Fuel Management crew", person: "Jabu", device: "Phone, offline", home: "/crew",
    journeys: [
      { id: "j-run", title: "Run a delivery round", ref: "06 §6.3–6.6", scenario: "event", start: "/crew", story: "Load tagged cylinders at the compound, deliver and collect empties at each camp, and stop any handover that would take a camp over 100 kg." },
      { id: "j-final", title: "Final collection", ref: "05 §5.7", scenario: "final", start: "/crew", story: "Collect the last cylinders and record whether each is empty, part-used or still sealed." },
    ],
  },
  {
    id: "fm", label: "Fuel Management", person: "Kim van Zyl", device: "Desktop", home: "/fuel",
    journeys: [
      { id: "j-fm-setup", title: "Set up the year", ref: "05 §5.2", scenario: "setup", start: "/fuel/setup", story: "Check the dates, slots and cut-off, then open ordering once Gas24 has confirmed prices." },
      { id: "j-fm-orders", title: "Orders and the limit", ref: "05 §5.3", scenario: "locked", start: "/fuel/orders", story: "See every order, its approval and payment, and let an unpaid camp go ahead with a reason." },
      { id: "j-fm-load", title: "Count in Gas24's load", ref: "06 §6.3", scenario: "load", start: "/fuel/stock", story: "Check the load against what was ordered and take it into stock at the compound." },
      { id: "j-fm-runs", title: "Run plan and changes", ref: "05 §5.5", scenario: "event", start: "/fuel/runs", story: "Place each camp's visits on a run, decide changes asked after the cut-off, and handle problems from the crew." },
      { id: "j-fm-close", title: "Chase and send back", ref: "05 §5.7", scenario: "final", start: "/fuel/close", story: "See which cylinders are still out, then send everything collected back to Gas24." },
    ],
  },
  {
    id: "gas24", label: "Gas24", person: "Orders and finance", device: "Desktop", home: "/gas24",
    journeys: [
      { id: "j-g24-prices", title: "Confirm prices", ref: "07 §7.3", scenario: "setup", start: "/gas24/prices", story: "Set this year's gas prices and deposits, then confirm them so ordering can open." },
      { id: "j-g24-pay", title: "Orders and payments", ref: "07 §7.4", scenario: "locked", start: "/gas24", story: "Mark payments that came in by EFT and see which orders can't be tagged yet." },
      { id: "j-g24-tags", title: "Print tags and send the load", ref: "07 §7.2", scenario: "locked", start: "/gas24/tags", story: "Print each paid camp's tie-on tags and spares, then send the load to the compound." },
      { id: "j-g24-returns", title: "Count returns and settle", ref: "07 §7.6–7.7", scenario: "settle", start: "/gas24/returns", story: "Count what came back by product, note differences with photos, and settle each camp's statement." },
    ],
  },
  {
    id: "ab", label: "AfrikaBurn staff", person: "Approver", device: "Desktop", home: "/afrikaburn",
    journeys: [
      { id: "j-ab", title: "Approve gas purchases", ref: "Decision 025", scenario: "ordering", start: "/afrikaburn", story: "Approve or decline each camp's gas order before it can be paid and tagged." },
    ],
  },
];
