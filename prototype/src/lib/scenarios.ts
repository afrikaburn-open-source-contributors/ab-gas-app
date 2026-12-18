/* Ready-made moments in the year. Each one is built by replaying the same actions people take
   from the seed, so every moment is a state the app can really reach. Dates follow decision 030
   (proposed): ordering 1 Mar to 13 Apr, first deliveries 23 Apr, final collection 3 May. */

import { atCompound, campOf, orderDue, orderFor, planRow } from "./model.ts";
import { reducer, type Action } from "./reducer.ts";
import { PEOPLE, seed } from "./seed.ts";
import type { Counts, OwnCylinder, PlanRow, ProductId, Seal, Slot, State } from "./types.ts";

export interface Scenario {
  id: string;
  label: string;
  when: string;
  blurb: string;
}

export const SCENARIOS: Scenario[] = [
  { id: "setup", label: "Setup", when: "Mon 15 Feb", blurb: "Gas24 confirms this year's prices and Fuel Management sets the dates and slots. Ordering isn't open yet." },
  { id: "ordering", label: "Ordering open", when: "Tue 9 Mar", blurb: "Three projects have ordered. Camp 404 hasn't yet: order its gas as Alice." },
  { id: "locked", label: "Ordering closed", when: "Wed 14 Apr", blurb: "Orders are in. AfrikaBurn approves the last one, Gas24 marks payments and prints tags. One order is unpaid." },
  { id: "load", label: "Gas24's load", when: "Thu 22 Apr, 14:00", blurb: "Gas24 has brought every tagged cylinder to the Fuel Management compound. Count it in." },
  { id: "event", label: "Event day", when: "Tue 27 Apr, 07:30", blurb: "Deliveries have run since Friday. Phones on site are offline until they reach the wifi box." },
  { id: "final", label: "Final collection", when: "Mon 3 May, 16:00", blurb: "The last empties are in, but two cylinders are still at The Long Drop Inn. Send the rest back to Gas24." },
  { id: "settle", label: "Settle up", when: "Mon 10 May", blurb: "Gas24 counts what came back, by product, and settles deposits and gas credit." },
];

const run = (s: State, ...actions: Action[]): State => actions.reduce(reducer, s);
const at = (day: string, h: number, m = 0): Action => ({ type: "SET_CLOCK", day, minutes: h * 60 + m });

const row = (day: string, slot: Slot, counts: Counts): PlanRow => ({ day, slot, counts });
const own = (label: string, kg: number, qty: number): OwnCylinder => ({ id: `own-${label}-${kg}`, label, kg, qty });

function order(s: State, campId: string, lines: Counts, plan: PlanRow[], owned: OwnCylinder[], gasLead?: { name: string; email: string; phone: string }): State {
  s = run(s, { type: "SET_ACTIVE_CAMP", campId }, { type: "DRAFT_DISCARD" }, { type: "DRAFT_START", campId });
  const patch = { lines, plan, own: owned, terms: true, ...(gasLead ? { gasLead: { ...gasLead, self: false } } : {}) };
  return run(s, { type: "DRAFT_UPDATE", patch }, { type: "PLACE_ORDER" }, { type: "SET_ACTIVE_CAMP", campId: "camp-404" });
}

function pay(s: State, campId: string, method: "Gateway" | "EFT", date: string): State {
  const o = orderFor(s, campId)!;
  return run(s, { type: "RECORD_PAYMENT", ref: o.ref, amount: orderDue(s, o), method, reference: method === "Gateway" ? `G24-${o.ref}` : o.ref, date });
}

const ref = (s: State, campId: string) => orderFor(s, campId)!.ref;

/** One visit by the crew: delivers what the day plan says, collects the listed tag numbers. */
function visit(s: State, campId: string, day: string, slot: Slot, collect: [number, Seal][] = []): State {
  const o = orderFor(s, campId)!;
  const r = planRow(o, day, slot);
  const delivered: string[] = [];
  for (const [id, n] of Object.entries(r?.counts ?? {})) delivered.push(...atCompound(s, campId, id as ProductId).slice(0, n ?? 0).map((c) => c.id));
  const code = campOf(s, campId).code;
  const collected = collect.map(([n, seal]) => ({ id: `AB27-${code}-${String(n).padStart(3, "0")}`, seal }));
  return run(s, at(day, slot === "am" ? 9 : 14, campId.length % 50),
    { type: "CREW_HANDOVER", record: { campId, day, slot, delivered, collected, signedBy: campId === "camp-404" ? PEOPLE.ren.name : `${campOf(s, campId).name} crew`, signedOn: "tablet" } });
}

const REN = { name: PEOPLE.ren.name, email: PEOPLE.ren.email, phone: PEOPLE.ren.phone };

function ordering(): State {
  let s = run(seed(), at("Fri 19 Feb", 11), { type: "CONFIRM_PRICES" }, at("Mon 1 Mar", 8), { type: "OPEN_ORDERING" });
  s = run(s, at("Tue 2 Mar", 19, 12));
  s = order(s, "karoo-kombuis", { lpg19: 4 }, [row("Sat 24 Apr", "am", { lpg19: 2 }), row("Tue 27 Apr", "am", { lpg19: 2 })], [own("LPG", 9, 1)]);
  s = run(s, at("Wed 3 Mar", 10), { type: "APPROVE", ref: ref(s, "karoo-kombuis") });
  s = pay(run(s, at("Wed 3 Mar", 12)), "karoo-kombuis", "Gateway", "Wed 3 Mar");
  s = run(s, at("Fri 5 Mar", 8, 40));
  s = order(s, "long-drop-inn", { lpg9: 4, lpg19: 2 }, [row("Fri 23 Apr", "pm", { lpg9: 2, lpg19: 1 }), row("Mon 26 Apr", "pm", { lpg19: 1 }), row("Tue 27 Apr", "pm", { lpg9: 2 })], []);
  s = run(s, at("Sun 7 Mar", 16, 5));
  s = order(s, "vuurvlieg", { pro19: 5 }, [row("Fri 23 Apr", "am", { pro19: 2 }), row("Tue 27 Apr", "pm", { pro19: 3 })], []);
  s = run(s, at("Mon 8 Mar", 9), { type: "APPROVE", ref: ref(s, "vuurvlieg"), note: "Fire art: the fire safety plan is on file." });
  return run(s, at("Tue 9 Mar", 10));
}

function locked(): State {
  let s = ordering();
  s = run(s, at("Tue 9 Mar", 10, 30));
  s = order(s, "camp-404", { lpg9: 2, lpg19: 6 },
    [row("Fri 23 Apr", "am", { lpg9: 1, lpg19: 2 }), row("Sun 25 Apr", "am", { lpg19: 2 }), row("Tue 27 Apr", "am", { lpg9: 1, lpg19: 1 })],
    [own("LPG, our braai bottle", 9, 1)], REN);
  s = run(s, at("Wed 10 Mar", 9), { type: "APPROVE", ref: ref(s, "camp-404") }, { type: "APPROVE", ref: ref(s, "long-drop-inn") });
  s = pay(run(s, at("Thu 11 Mar", 18)), "camp-404", "Gateway", "Thu 11 Mar");
  s = pay(run(s, at("Mon 22 Mar", 9)), "long-drop-inn", "EFT", "Mon 22 Mar");
  s = run(s, at("Sat 3 Apr", 20));
  s = order(s, "dust-bunnies", { lpg19: 3 }, [row("Mon 26 Apr", "am", { lpg19: 1 }), row("Tue 27 Apr", "am", { lpg19: 2 })], []);
  s = run(s, at("Tue 13 Apr", 23, 59), { type: "CLOSE_ORDERING" }, at("Wed 14 Apr", 8));
  for (const c of ["karoo-kombuis", "camp-404"]) s = run(s, { type: "PRINT_TAGS", ref: ref(s, c) });
  return run(s, at("Wed 14 Apr", 9));
}

function load(): State {
  let s = locked();
  s = run(s, at("Wed 14 Apr", 11), { type: "APPROVE", ref: ref(s, "dust-bunnies") });
  s = pay(run(s, at("Thu 15 Apr", 9)), "dust-bunnies", "EFT", "Thu 15 Apr");
  s = run(s, at("Fri 16 Apr", 10), { type: "OVERRIDE", ref: ref(s, "vuurvlieg"), reason: "EFT made on 13 Apr, Gas24 waiting for it to clear." });
  for (const c of ["long-drop-inn", "dust-bunnies", "vuurvlieg"]) s = run(s, { type: "PRINT_TAGS", ref: ref(s, c) });
  s = pay(run(s, at("Mon 19 Apr", 9)), "vuurvlieg", "EFT", "Mon 19 Apr");
  return run(s, at("Thu 22 Apr", 13, 30), { type: "SEND_LOAD" }, at("Thu 22 Apr", 14));
}

function event(): State {
  let s = run(load(), at("Thu 22 Apr", 16), { type: "RECEIVE_LOAD" });
  // The crew syncs at the wifi box after each run, so the history below has reached everyone.
  s = run(s, { type: "DEVICE_ONLINE", device: "crew", online: true }, { type: "DEVICE_ONLINE", device: "gaslead", online: true });
  s = visit(s, "camp-404", "Fri 23 Apr", "am");
  s = visit(s, "vuurvlieg", "Fri 23 Apr", "am");
  s = visit(s, "long-drop-inn", "Fri 23 Apr", "pm");
  s = visit(s, "karoo-kombuis", "Sat 24 Apr", "am");
  s = visit(s, "camp-404", "Sun 25 Apr", "am", [[3, "empty"], [4, "part"]]);
  s = visit(s, "dust-bunnies", "Mon 26 Apr", "am");
  s = run(s, at("Mon 26 Apr", 14, 40), { type: "CREW_EXCEPTION", campId: "long-drop-inn", kind: "over_limit",
    note: "The camp has 4 of its own 19 kg cylinders it didn't declare, so it already holds 113 kg. The crew delivered nothing." });
  // Karoo Kombuis asks after the cut-off; Fuel Management decides.
  s = run(s, at("Mon 26 Apr", 19, 10), { type: "CHANGE_PLAN", ref: ref(s, "karoo-kombuis"), day: "Tue 27 Apr", slot: "am", counts: { lpg19: 1 }, who: "Karoo Kombuis lead" });
  // Overnight the phones are away from the wifi box.
  s = run(s, at("Tue 27 Apr", 6, 50), { type: "DEVICE_ONLINE", device: "crew", online: true }, { type: "DEVICE_ONLINE", device: "crew", online: false },
    { type: "DEVICE_ONLINE", device: "gaslead", online: false });
  // Ren adds Wednesday's last cylinder on their phone, with no signal: it waits in the phone.
  s = run(s, at("Tue 27 Apr", 7, 20), { type: "GASLEAD_CHANGE", ref: ref(s, "camp-404"), day: "Wed 28 Apr", slot: "am", counts: { lpg19: 1 } });
  return run(s, at("Tue 27 Apr", 7, 30));
}

function final(): State {
  let s = event();
  s = run(s, { type: "DEVICE_ONLINE", device: "crew", online: true }, { type: "DEVICE_ONLINE", device: "gaslead", online: true });
  const ok = s.orders.find((o) => o.campId === "karoo-kombuis")!.changes.find((c) => c.state === "asked")!;
  s = run(s, at("Tue 27 Apr", 7, 40), { type: "DECIDE_CHANGE", ref: ref(s, "karoo-kombuis"), changeId: ok.id, accept: true });
  s = run(s, { type: "RESOLVE_EXCEPTION", id: s.exceptions[0].id, note: "The camp took its own cylinders off site. The missed LPG 19 kg stays at the compound and goes back to Gas24 sealed." });
  s = visit(s, "camp-404", "Tue 27 Apr", "am", [[5, "empty"], [1, "empty"]]);
  s = visit(s, "karoo-kombuis", "Tue 27 Apr", "am", [[1, "empty"]]);
  s = visit(s, "dust-bunnies", "Tue 27 Apr", "am", [[1, "empty"]]);
  s = visit(s, "long-drop-inn", "Tue 27 Apr", "pm", [[1, "empty"], [2, "empty"], [5, "part"]]);
  s = visit(s, "vuurvlieg", "Tue 27 Apr", "pm", [[1, "empty"], [2, "empty"]]);
  s = visit(s, "camp-404", "Wed 28 Apr", "am", [[6, "part"]]);
  // Final collection: everything comes back except two cylinders at The Long Drop Inn.
  s = run(s, at("Mon 3 May", 9));
  const back: Record<string, [number, Seal][]> = {
    "camp-404": [[2, "part"], [7, "empty"], [8, "sealed"]],
    "karoo-kombuis": [[2, "empty"], [3, "sealed"]],
    "dust-bunnies": [[2, "empty"], [3, "part"]],
    vuurvlieg: [[3, "empty"], [4, "empty"], [5, "sealed"]],
  };
  for (const [campId, list] of Object.entries(back)) {
    const code = campOf(s, campId).code;
    const collected = list.map(([n, seal]) => ({ id: `AB27-${code}-${String(n).padStart(3, "0")}`, seal }));
    s = run(s, { type: "ADVANCE", minutes: 25 }, { type: "CREW_HANDOVER", record: { campId, day: "Mon 3 May", slot: "am", delivered: [], collected, signedBy: campId === "camp-404" ? PEOPLE.ren.name : `${campOf(s, campId).name} crew`, signedOn: "tablet" } });
  }
  return run(s, at("Mon 3 May", 16), { type: "END_DELIVERIES" });
}

function settle(): State {
  let s = run(final(), at("Tue 4 May", 10), { type: "RETURN_TO_GAS24" });
  return run(s, at("Mon 10 May", 9));
}

export function buildScenario(id: string): State {
  const make: Record<string, () => State> = { setup: seed, ordering, locked, load, event, final, settle };
  const s = (make[id] ?? seed)();
  return { ...s, scenario: id };
}
