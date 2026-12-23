/* Everything a person can do in the demo, as actions on one state. Screens dispatch these; the
   moments of the year (scenarios.ts) replay them, so every moment is a state the app can reach.

   Offline phones: the crew's phone and the Camp Gas Lead's phone keep what they record in a
   queue (`devices[id].queue`). It reaches everyone else only when that phone syncs at the wifi
   box (decision 023). `withQueue` shows a phone its own unsent work. */

import { stamp } from "./format.ts";
import { addCounts, autoApproved, campOf, changeOpen, cleared, countOf, countsText, isPaid, orderTotals, planCounts, refundsOpen, safetyGaps, SEAL_LABEL, statement, usesText } from "./model.ts";
import type { Counts, Cylinder, DeviceId, Draft, Edition, Exception, HandoverRecord, Order, Placement, PlanRow, ProductId, QueuedApply, ReturnCount, Slot, State } from "./types.ts";

export type Action =
  | { type: "REPLACE"; state: State }
  | { type: "SET_CLOCK"; day: string; minutes: number }
  | { type: "ADVANCE"; minutes: number }
  | { type: "SET_THEME"; theme: State["demo"]["theme"] }
  | { type: "SET_AUTH"; auth: boolean }
  | { type: "SET_SIGNPOSTS"; show: boolean }
  | { type: "SET_FEE"; pct: State["demo"]["feePct"] }
  | { type: "SET_ACTIVE_CAMP"; campId: string }
  | { type: "DEVICE_ONLINE"; device: DeviceId; online: boolean }
  // Setup
  | { type: "SET_PRICE"; id: ProductId; gas: number }
  | { type: "SEND_PRICES" }
  | { type: "REJECT_PRICES"; note: string }
  | { type: "LOCK_PRICES" }
  | { type: "SET_DEPOSITS"; deposits: Partial<Record<ProductId, number>> }
  | { type: "SET_EDITION"; patch: Partial<Pick<Edition, "deliveryCharge" | "cutoff" | "sparesPerCamp" | "sparePool" | "orderingOpens" | "orderingCloses" | "paymentDeadline" | "firstDelivery" | "finalCollection">> }
  | { type: "OPEN_ORDERING" }
  // Camp Lead
  | { type: "DRAFT_START"; campId: string }
  | { type: "DRAFT_UPDATE"; patch: Partial<Draft> }
  | { type: "DRAFT_DISCARD" }
  | { type: "PLACE_ORDER" }
  | { type: "CHANGE_PLAN"; ref: string; day: string; slot: Slot; counts: Counts; who: string }
  // Placement
  | { type: "PLACE"; campId: string; erf: string; code: string; address: string; from: Placement["from"] }
  | { type: "CHECK_PLACEMENT"; campId: string }
  // AfrikaBurn
  | { type: "APPROVE"; ref: string; note?: string }
  | { type: "DECLINE"; ref: string; note: string }
  // Gas24 and Fuel Management
  | { type: "RECORD_PAYMENT"; ref: string; amount: number; method: "Gateway" | "EFT"; reference: string; date: string }
  | { type: "OVERRIDE"; ref: string; reason: string }
  | { type: "CLOSE_ORDERING" }
  | { type: "PRINT_TAGS"; ref: string }
  | { type: "SEND_LOAD" }
  | { type: "RECEIVE_LOAD" }
  | { type: "SET_RUN"; day: string; slot: Slot; campId: string; run: string }
  | { type: "DECIDE_CHANGE"; ref: string; changeId: string; accept: boolean }
  | { type: "RESOLVE_EXCEPTION"; id: string; note: string }
  // On site (offline phones)
  | { type: "CREW_HANDOVER"; record: Omit<HandoverRecord, "id" | "at" | "synced"> }
  | { type: "CREW_EXCEPTION"; campId: string; kind: Exception["kind"]; note: string }
  | { type: "GASLEAD_CHANGE"; ref: string; day: string; slot: Slot; counts: Counts }
  // After the event
  | { type: "END_DELIVERIES" }
  | { type: "RETURN_TO_GAS24" }
  | { type: "COUNT_RETURNS"; counts: ReturnCount[] }
  | { type: "UPLOAD_INVOICE"; ref: string }
  | { type: "SIGN_OFF"; ref: string }
  | { type: "REFUNDED"; ref: string; reference: string }
  | { type: "CLOSE_YEAR" };

const AB_GAS = "gas@afrikaburn.example";
const GAS24_ORDERS = "orders@gas24.example";
const PLACEMENT = "placement@afrikaburn.example";
const FUEL = "fuel@afrikaburn.example";

function nextId(s: State, prefix: string): string {
  s.seq += 1;
  return `${prefix}-${s.seq}`;
}

function log(s: State, who: string, what: string) {
  s.log.unshift({ at: stamp(s.clock), who, what });
}

function email(s: State, to: string, subject: string, body: string) {
  s.emails.unshift({ id: nextId(s, "mail"), at: stamp(s.clock), to, subject, body });
}

function find(s: State, ref: string): Order {
  const o = s.orders.find((x) => x.ref === ref);
  if (!o) throw new Error(`No order ${ref}`);
  return o;
}

function leadEmail(s: State, o: Order): string {
  return s.people[campOf(s, o.campId).leadId].email;
}

function upsertRow(plan: PlanRow[], day: string, slot: Slot, counts: Counts): PlanRow[] {
  const rest = plan.filter((r) => !(r.day === day && r.slot === slot));
  const next = countOf(counts) > 0 ? [...rest, { day, slot, counts }] : rest;
  return next;
}

/** Changes one visit of an order's day plan, as the rules allow: before the cut-off the camp
 *  changes it; after the cut-off the change is a request that Fuel Management decides (015). */
function changePlan(s: State, ref: string, day: string, slot: Slot, counts: Counts, who: string) {
  const o = find(s, ref);
  const next = upsertRow(o.plan, day, slot, counts);
  if (!withinOrder(o.lines, next)) return; // no top-ups: the plan can't place more than was ordered (015)
  const what = `${day}, ${slot === "am" ? "morning" : "afternoon"}: ${countsText(s.edition, counts)}`;
  if (s.phase === "operations" && !changeOpen(s, day)) {
    o.changes.unshift({ id: nextId(s, "chg"), at: stamp(s.clock), who, what, state: "asked", day, slot, counts });
    log(s, who, `Asked Fuel Management to change ${o.ref}: ${what}`);
    return;
  }
  o.plan = next;
  o.changes.unshift({ id: nextId(s, "chg"), at: stamp(s.clock), who, what, state: "made" });
  log(s, who, `Changed ${o.ref}: ${what}`);
}

/** Every planned visit together places no more of a product than the order holds. */
export function withinOrder(lines: Counts, plan: PlanRow[]): boolean {
  const left = addCounts(lines, planCounts(plan), -1);
  return Object.values(left).every((n) => (n ?? 0) >= 0);
}

function applyHandover(s: State, r: HandoverRecord, synced: boolean) {
  for (const id of r.delivered) {
    const c = s.cylinders.find((x) => x.id === id);
    if (c) { c.state = "camp"; c.moves.push({ at: r.at, what: `Delivered to ${campOf(s, r.campId).name}` }); }
  }
  for (const { id, seal } of r.collected) {
    const c = s.cylinders.find((x) => x.id === id);
    if (c) { c.state = "collected"; c.seal = seal; c.moves.push({ at: r.at, what: `Collected from ${campOf(s, r.campId).name}, ${SEAL_LABEL[seal].toLowerCase()}` }); }
  }
  s.handovers.push({ ...r, synced });
}

function apply(s: State, a: QueuedApply, synced = true) {
  if (a.kind === "handover") applyHandover(s, a.record, synced);
  else if (a.kind === "change") changePlan(s, a.ref, a.day, a.slot, a.counts, a.who);
  else s.exceptions.unshift(a.exception);
}

function sync(s: State, device: DeviceId) {
  const d = s.devices[device];
  for (const q of d.queue) apply(s, q.apply);
  if (d.queue.length) log(s, device === "crew" ? "Jabu (crew phone)" : "Ren (phone)", `Synced ${d.queue.length} saved ${d.queue.length === 1 ? "change" : "changes"} at the wifi box`);
  d.queue = [];
  d.lastSync = stamp(s.clock);
}

/** The state as an offline phone sees it: everything it last synced, plus its own unsent work. */
export function withQueue(s: State, device: DeviceId): State {
  const d = s.devices[device];
  if (!d.queue.length) return s;
  const copy = structuredClone(s);
  for (const q of copy.devices[device].queue) apply(copy, q.apply, false);
  return copy;
}

function queueOrApply(s: State, device: DeviceId, what: string, a: QueuedApply) {
  if (s.devices[device].online) {
    apply(s, a);
    s.devices[device].lastSync = stamp(s.clock);
  } else {
    s.devices[device].queue.push({ id: nextId(s, "q"), at: stamp(s.clock), what, apply: a });
  }
}

export const NO_SAFETY: Draft["safety"] = { system: "", protection: "", equipment: "", photos: 0, drawings: 0, schematic: false };

function emptyDraft(s: State, campId: string): Draft {
  const lead = s.people[campOf(s, campId).leadId];
  return {
    campId, step: "products", lines: {}, uses: [], useNote: "", safety: { ...NO_SAFETY }, plan: [],
    gasLead: { name: lead.name, email: lead.email, phone: lead.phone, self: true },
    terms: false,
  };
}

function makeCylinders(s: State, o: Order): Cylinder[] {
  const code = campOf(s, o.campId).placement!.code;
  const total = countOf(o.lines);
  const out: Cylinder[] = [];
  let n = 0;
  for (const p of s.edition.products) {
    for (let i = 0; i < (o.lines[p.id] ?? 0); i++) {
      n += 1;
      out.push({ id: `AB27-${code}-${String(n).padStart(3, "0")}`, campId: o.campId, product: p.id, n, of: total, spare: false, state: "tagged", moves: [{ at: stamp(s.clock), what: "Tagged at Gas24" }] });
    }
  }
  return out;
}

export function reducer(prev: State, a: Action): State {
  if (a.type === "REPLACE") return a.state;
  const s = structuredClone(prev);
  switch (a.type) {
    case "SET_CLOCK": s.clock = { day: a.day, minutes: a.minutes }; break;
    case "ADVANCE": {
      s.clock.minutes += a.minutes;
      if (s.clock.minutes >= 24 * 60) s.clock.minutes = 24 * 60 - 1;
      break;
    }
    case "SET_THEME": s.demo.theme = a.theme; break;
    case "SET_AUTH": s.demo.auth = a.auth; break;
    case "SET_SIGNPOSTS": s.demo.signposts = a.show; break;
    case "SET_FEE": s.demo.feePct = a.pct; break;
    case "SET_ACTIVE_CAMP": s.activeCampId = a.campId; break;
    case "DEVICE_ONLINE": {
      s.devices[a.device].online = a.online;
      if (a.online) sync(s, a.device);
      break;
    }

    case "SET_PRICE": {
      if (s.edition.prices === "locked") break; // no changes while ordering is open (036)
      const p = s.edition.products.find((x) => x.id === a.id)!;
      p.gas = a.gas;
      if (s.edition.prices === "sent") s.edition.prices = "draft"; // changed after sending: send again
      log(s, "Gas24", `Set ${p.label} gas to ${a.gas / 100} rand`);
      break;
    }
    case "SEND_PRICES": {
      if (s.edition.prices === "locked") break;
      s.edition.prices = "sent";
      delete s.edition.priceNote;
      log(s, "Gas24", `Sent its ${s.edition.year} prices to Fuel Management`);
      email(s, FUEL, `Gas24's ${s.edition.year} prices`, "Gas24 has sent its prices. You can reject them before Gas24 locks them.");
      break;
    }
    case "REJECT_PRICES": {
      if (s.edition.prices !== "sent") break;
      s.edition.prices = "rejected";
      s.edition.priceNote = a.note;
      log(s, "Kim van Zyl", `Rejected Gas24's prices: ${a.note}`);
      email(s, GAS24_ORDERS, `Your ${s.edition.year} prices were rejected`, a.note);
      break;
    }
    case "LOCK_PRICES": {
      if (s.edition.prices !== "sent") break;
      s.edition.prices = "locked";
      log(s, "Gas24", `Locked its ${s.edition.year} prices`);
      break;
    }
    case "SET_DEPOSITS": {
      if (s.phase !== "setup") break;
      for (const p of s.edition.products) p.deposit = a.deposits[p.id] ?? p.deposit;
      log(s, "Kim van Zyl", "Set the cylinder deposits");
      break;
    }
    case "SET_EDITION": Object.assign(s.edition, a.patch); log(s, "Kim van Zyl", "Changed the edition settings"); break;
    case "OPEN_ORDERING": {
      if (s.edition.prices !== "locked") break;
      s.phase = "ordering";
      log(s, "Kim van Zyl", "Opened gas ordering for 2027");
      for (const c of s.camps) email(s, s.people[c.leadId].email, "Gas ordering for AfrikaBurn 2027 is open",
        `Order your camp's gas from Gas24 by ${s.edition.orderingCloses}. Everything is ordered up front: there are no top-ups on site.`);
      break;
    }

    case "PLACE": {
      const camp = campOf(s, a.campId);
      const who = a.from === "contributors" ? "Contributors App" : a.from === "wrangler" ? "Theme camp wrangler" : s.people[camp.leadId].name;
      if (s.camps.some((c) => c.id !== camp.id && c.placement?.code === a.code)) break; // one code, one project
      if (camp.placement && s.orders.find((o) => o.campId === camp.id)?.tagsPrinted) break; // the tags already carry it
      camp.placement = { erf: a.erf, code: a.code, address: a.address, from: a.from, at: stamp(s.clock), checked: a.from !== "lead" };
      log(s, who, `Placed ${camp.name}: ${a.erf}, ${a.code}, ${a.address}`);
      email(s, s.people[camp.leadId].email, `${camp.name} is placed`, `Your ERF is ${a.erf}, your camp code is ${a.code} and your address is ${a.address}. They go on your cylinder tags.`);
      break;
    }
    case "CHECK_PLACEMENT": {
      const camp = campOf(s, a.campId);
      if (camp.placement) camp.placement.checked = true;
      log(s, "Theme camp wrangler", `Checked ${camp.name}'s placement`);
      break;
    }

    case "DRAFT_START": s.draft = prev.draft?.campId === a.campId ? s.draft : emptyDraft(s, a.campId); break;
    case "DRAFT_UPDATE": if (s.draft) Object.assign(s.draft, a.patch); break;
    case "DRAFT_DISCARD": delete s.draft; break;
    case "PLACE_ORDER": {
      const d = s.draft;
      if (!d || !d.terms || countOf(d.lines) === 0) break;
      const flame = d.uses.includes("flame");
      if (!d.uses.length || !withinOrder(d.lines, d.plan) || (flame && safetyGaps(d.safety).length)) break;
      const camp = campOf(s, d.campId);
      // A plain number: the camp code may not exist yet when a camp orders (040). Proposed.
      const ref = s.orders.find((o) => o.campId === d.campId)?.ref ?? `GAS-27-${String(s.orders.length + 1).padStart(3, "0")}`;
      const auto = autoApproved(d.uses);
      s.orders = s.orders.filter((o) => o.ref !== ref);
      s.orders.push({
        ref, campId: d.campId, placedAt: stamp(s.clock), lines: d.lines, uses: d.uses, useNote: d.useNote, ...(flame ? { safety: d.safety } : {}),
        plan: d.plan, gasLead: d.gasLead, approval: auto ? "approved" : "pending", ...(auto ? { approvedBy: "automatic" } : {}),
        payments: [], tagsPrinted: false, changes: [],
      });
      delete s.draft;
      const t = orderTotals(s.edition, d.lines);
      log(s, s.people[camp.leadId].name, `Placed ${ref}: ${countsText(s.edition, d.lines)}, for ${usesText(d.uses, d.useNote).toLowerCase()}`);
      email(s, s.people[camp.leadId].email, `Your gas order ${ref}`,
        `Gas24 has your order for ${countsText(s.edition, d.lines)}, ${t.total / 100} rand in all. ${auto ? "Kitchen gas is approved automatically, so you can pay now." : "AfrikaBurn approves it first, then you can pay."} Pay Gas24 by ${s.edition.paymentDeadline}, with ${ref} as your reference.`);
      if (auto) {
        log(s, "The app", `Approved ${ref} automatically: kitchen gas`);
        email(s, GAS24_ORDERS, `Approved: ${ref}`, "Kitchen gas, approved automatically.");
      }
      else email(s, AB_GAS, `Gas order to approve: ${camp.name}`, `${ref} is for ${usesText(d.uses, d.useNote).toLowerCase()}. It waits for AfrikaBurn's approval.`);
      break;
    }
    case "CHANGE_PLAN": changePlan(s, a.ref, a.day, a.slot, a.counts, a.who); break;

    case "APPROVE": {
      const o = find(s, a.ref);
      o.approval = "approved";
      o.approvedBy = "AfrikaBurn";
      o.approvalNote = a.note;
      log(s, "AfrikaBurn", `Approved ${o.ref}`);
      email(s, leadEmail(s, o), `AfrikaBurn approved ${o.ref}`, `You can pay Gas24 now. Pay by ${s.edition.paymentDeadline}: Gas24 prints your tags once you have paid.`);
      email(s, GAS24_ORDERS, `Approved: ${o.ref}`, "AfrikaBurn approved this order.");
      break;
    }
    case "DECLINE": {
      const o = find(s, a.ref);
      o.approval = "declined";
      o.approvalNote = a.note;
      log(s, "AfrikaBurn", `Declined ${o.ref}: ${a.note}`);
      email(s, leadEmail(s, o), `AfrikaBurn didn't approve ${o.ref}`, a.note);
      break;
    }

    case "RECORD_PAYMENT": {
      const o = find(s, a.ref);
      o.payments.push({ amount: a.amount, method: a.method, reference: a.reference, date: a.date });
      log(s, "Gas24", `Recorded ${a.amount / 100} rand for ${o.ref}`);
      if (isPaid(s, o)) email(s, leadEmail(s, o), `Gas24 has your payment for ${o.ref}`, "Your order is paid. Gas24 prints your tags next.");
      break;
    }
    case "OVERRIDE": {
      const o = find(s, a.ref);
      o.override = a.reason;
      log(s, "Kim van Zyl", `Let ${o.ref} go ahead unpaid: ${a.reason}`);
      break;
    }
    case "CLOSE_ORDERING": {
      s.phase = "locked";
      log(s, "Kim van Zyl", "Closed gas ordering");
      const unplaced = s.camps.filter((c) => !c.placement && s.orders.some((o) => o.campId === c.id)).map((c) => c.name);
      if (unplaced.length) email(s, PLACEMENT, "Gas orders still waiting for placement",
        `Gas24 can't print tags without an ERF, camp code and address. Please log in and add them for ${unplaced.join(", ")}.`);
      break;
    }
    case "PRINT_TAGS": {
      const o = find(s, a.ref);
      if (o.tagsPrinted || !cleared(s, o) || !campOf(s, o.campId).placement) break;
      o.tagsPrinted = true;
      s.cylinders.push(...makeCylinders(s, o));
      log(s, "Gas24", `Printed ${countOf(o.lines)} tags and ${s.edition.sparesPerCamp} spares for ${o.ref}`);
      break;
    }
    case "SEND_LOAD": {
      if (s.load) break;
      const counts: Counts = {};
      for (const c of s.cylinders.filter((x) => x.state === "tagged")) counts[c.product] = (counts[c.product] ?? 0) + 1;
      s.load = { at: stamp(s.clock), counts };
      log(s, "Gas24", `Sent the load to the compound: ${countsText(s.edition, counts)}`);
      break;
    }
    case "RECEIVE_LOAD": {
      if (!s.load) break;
      s.load.received = stamp(s.clock);
      for (const c of s.cylinders.filter((x) => x.state === "tagged")) {
        c.state = "compound";
        c.moves.push({ at: stamp(s.clock), what: "Counted into the storage yard" });
      }
      s.phase = "operations";
      log(s, "Kim van Zyl", "Received Gas24's load at the compound");
      break;
    }
    case "SET_RUN": {
      s.runs[`${a.day}|${a.slot}|${a.campId}`] = a.run;
      log(s, "Kim van Zyl", `Moved ${campOf(s, a.campId).name}'s ${a.day} ${a.slot === "am" ? "morning" : "afternoon"} visit to ${a.run}`);
      break;
    }
    case "DECIDE_CHANGE": {
      const o = find(s, a.ref);
      const c = o.changes.find((x) => x.id === a.changeId);
      if (!c || c.state !== "asked") break;
      if (a.accept && c.day && c.slot && c.counts) {
        const next = upsertRow(o.plan, c.day, c.slot, c.counts);
        if (!withinOrder(o.lines, next)) break;
        o.plan = next;
      }
      c.state = a.accept ? "accepted" : "declined";
      log(s, "Kim van Zyl", `${a.accept ? "Accepted" : "Declined"} ${o.ref}'s change: ${c.what}`);
      break;
    }
    case "RESOLVE_EXCEPTION": {
      const e = s.exceptions.find((x) => x.id === a.id);
      if (e) {
        e.resolved = a.note;
        log(s, "Kim van Zyl", `Resolved a problem at ${campOf(s, e.campId).name}: ${a.note}`);
      }
      break;
    }

    case "CREW_HANDOVER": {
      const record: HandoverRecord = { ...a.record, id: nextId(s, "ho"), at: stamp(s.clock), synced: false };
      const camp = campOf(s, a.record.campId);
      queueOrApply(s, "crew", `Handover at ${camp.name}`, { kind: "handover", record });
      break;
    }
    case "CREW_EXCEPTION": {
      const exception: Exception = { id: nextId(s, "ex"), campId: a.campId, at: stamp(s.clock), kind: a.kind, note: a.note };
      queueOrApply(s, "crew", `Problem at ${campOf(s, a.campId).name}`, { kind: "exception", exception });
      break;
    }
    case "GASLEAD_CHANGE": {
      queueOrApply(s, "gaslead", `Change ${a.day}`, { kind: "change", ref: a.ref, day: a.day, slot: a.slot, counts: a.counts, who: "Ren Notfound" });
      break;
    }

    case "END_DELIVERIES": {
      s.phase = "settling";
      log(s, "Kim van Zyl", "Ended deliveries; chasing cylinders still at camps");
      for (const o of s.orders) {
        const out = s.cylinders.filter((c) => c.campId === o.campId && c.state === "camp").length;
        if (out) email(s, leadEmail(s, o), `${out} gas cylinders still at your camp`, `Fuel Management is collecting them. You can also return a cylinder to Gas24 yourself, for its deposit (decision 016).`);
      }
      break;
    }
    case "RETURN_TO_GAS24": {
      const counts: ReturnCount[] = [];
      for (const p of s.edition.products) {
        // Cylinders never delivered go back too, still sealed.
        for (const c of s.cylinders.filter((x) => x.product === p.id && x.state === "compound")) { c.state = "collected"; c.seal = "sealed"; c.moves.push({ at: stamp(s.clock), what: "Never delivered, sent back sealed" }); }
        const back = s.cylinders.filter((c) => c.product === p.id && c.state === "collected");
        if (!back.length) continue;
        counts.push({ product: p.id, expected: back.length, counted: back.length, photos: 0, note: "" });
      }
      s.returns = { at: stamp(s.clock), counts };
      log(s, "Kim van Zyl", "Sent collected cylinders back to Gas24");
      break;
    }
    case "COUNT_RETURNS": {
      if (!s.returns) break;
      s.returns.counts = a.counts;
      s.returns.confirmed = stamp(s.clock);
      for (const c of s.cylinders.filter((x) => x.state === "collected")) {
        c.state = "gas24";
        c.moves.push({ at: stamp(s.clock), what: "Counted back in by Gas24" });
      }
      log(s, "Gas24", "Counted the returned cylinders");
      break;
    }
    case "UPLOAD_INVOICE": {
      const o = find(s, a.ref);
      if (s.phase !== "settling") break;
      o.invoice = { at: stamp(s.clock) };
      log(s, "Gas24", `Uploaded its full invoice for ${o.ref}`);
      email(s, leadEmail(s, o), `Gas24's invoice for ${o.ref}`, "Gas24's full invoice, with VAT, is next to your statement in the app.");
      break;
    }
    case "SIGN_OFF": {
      const o = find(s, a.ref);
      if (!s.returns?.confirmed || o.signedOff) break;
      const st = statement(s, o);
      o.signedOff = { at: stamp(s.clock), amount: st.back, lines: st.lines };
      log(s, "Gas24", `Signed off the statement for ${o.ref}`);
      email(s, leadEmail(s, o), `Your gas statement for ${o.ref}`, `Gas24 has signed off your statement. It refunds you ${o.signedOff.amount / 100} rand, the way you paid.`);
      break;
    }
    case "REFUNDED": {
      const o = find(s, a.ref);
      if (!o.signedOff || o.refund) break;
      o.refund = { at: stamp(s.clock), reference: a.reference };
      log(s, "Gas24", `Refunded ${o.ref}, reference ${a.reference}`);
      email(s, leadEmail(s, o), `Gas24 has refunded ${o.ref}`, `${o.signedOff.amount / 100} rand, reference ${a.reference}.`);
      break;
    }
    case "CLOSE_YEAR": {
      if (refundsOpen(s).length) break; // every refund is closed out within the year (035)
      s.phase = "closed";
      log(s, "Kim van Zyl", "Closed the 2027 gas year");
      break;
    }
  }
  return s;
}

