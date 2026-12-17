/* Rules and sums the screens share. Pure functions of the state, so the tests can check them. */

import type { Camp, Counts, Cylinder, Edition, HandoverRecord, Order, OwnCylinder, PlanRow, Product, ProductId, Slot, State } from "./types.ts";

export const SLOT_LABEL: Record<Slot, string> = { am: "Morning", pm: "Afternoon" };
export const SLOT_TIME: Record<Slot, string> = { am: "08:00 to 12:00", pm: "13:00 to 17:00" };

export function product(edition: Edition, id: ProductId): Product {
  return edition.products.find((p) => p.id === id)!;
}

export function countOf(c: Counts): number {
  return Object.values(c).reduce((a, n) => a + (n ?? 0), 0);
}

export function kgOf(edition: Edition, c: Counts): number {
  return Object.entries(c).reduce((a, [id, n]) => a + product(edition, id as ProductId).kg * (n ?? 0), 0);
}

export function ownKg(own: OwnCylinder[]): number {
  return own.reduce((a, o) => a + o.kg * o.qty, 0);
}

export function addCounts(a: Counts, b: Counts, sign = 1): Counts {
  const out: Counts = { ...a };
  for (const [id, n] of Object.entries(b)) out[id as ProductId] = (out[id as ProductId] ?? 0) + sign * (n ?? 0);
  return out;
}

/** "2 × LPG 19, 1 × Pro 9" */
export function countsText(edition: Edition, c: Counts): string {
  const parts = edition.products.filter((p) => (c[p.id] ?? 0) > 0).map((p) => `${c[p.id]} × ${p.short}`);
  return parts.length ? parts.join(", ") : "Nothing";
}

/* ---- Money ---- */

export interface Totals {
  gas: number;
  deposits: number;
  delivery: number;
  credit: number;
  total: number;
}

export function orderTotals(edition: Edition, lines: Counts, credit = 0): Totals {
  let gas = 0;
  let deposits = 0;
  for (const p of edition.products) {
    const n = lines[p.id] ?? 0;
    gas += n * p.gas;
    deposits += n * p.deposit;
  }
  const delivery = countOf(lines) * edition.deliveryCharge;
  const before = gas + deposits + delivery;
  const used = Math.min(credit, before);
  return { gas, deposits, delivery, credit: used, total: before - used };
}

export function paid(o: Order): number {
  return o.payments.reduce((a, p) => a + p.amount, 0);
}

export function orderDue(s: State, o: Order): number {
  return orderTotals(s.edition, o.lines, campOf(s, o.campId).credit).total;
}

export function isPaid(s: State, o: Order): boolean {
  return paid(o) >= orderDue(s, o);
}

/** Tags and deliveries wait for payment and AfrikaBurn's approval (decisions 011, 025). */
export function cleared(s: State, o: Order): boolean {
  return o.approval === "approved" && (isPaid(s, o) || !!o.override);
}

export interface StatementLine {
  label: string;
  amount: number;
}

/** After the event: deposits back for every cylinder returned, gas back for sealed-full ones,
 *  less the handling fee (decision 012). Gas24 settles it (decision 018). */
export function statement(s: State, o: Order): { lines: StatementLine[]; back: number } {
  const e = s.edition;
  const cyl = s.cylinders.filter((c) => c.campId === o.campId && !c.spare);
  const lines: StatementLine[] = [];
  let back = 0;
  for (const p of e.products) {
    const mine = cyl.filter((c) => c.product === p.id);
    const returned = mine.filter((c) => c.state === "gas24" || c.state === "collected");
    const sealed = returned.filter((c) => c.seal === "sealed");
    if (returned.length) {
      const dep = returned.length * p.deposit;
      lines.push({ label: `Deposits back: ${returned.length} × ${p.label}`, amount: dep });
      back += dep;
    }
    if (sealed.length) {
      const gas = sealed.length * p.gas;
      const fee = Math.round((gas * e.creditFeePct) / 100);
      lines.push({ label: `Sealed full, gas back: ${sealed.length} × ${p.label}`, amount: gas });
      lines.push({ label: `Handling fee, ${e.creditFeePct}%`, amount: -fee });
      back += gas - fee;
    }
    const missing = mine.length - returned.length;
    if (missing > 0 && s.phase !== "operations") lines.push({ label: `Not back yet: ${missing} × ${p.label}, deposit held`, amount: 0 });
  }
  return { lines, back };
}

/* ---- The 100 kg limit (decisions 003 and 019) ---- */

export function campOf(s: State, id: string): Camp {
  return s.camps.find((c) => c.id === id)!;
}

export function orderFor(s: State, campId: string): Order | undefined {
  return s.orders.find((o) => o.campId === campId);
}

export function onSite(s: State, campId: string): Cylinder[] {
  return s.cylinders.filter((c) => c.campId === campId && c.state === "camp");
}

/** What the camp holds now: its own cylinders plus every Gas24 cylinder at its camp, at nominal size. */
export function heldKg(s: State, campId: string): number {
  const o = orderFor(s, campId);
  return (o ? ownKg(o.own) : 0) + onSite(s, campId).reduce((a, c) => a + product(s.edition, c.product).kg, 0);
}

/** The most a day plan puts at the camp at once, assuming the camp hands back the previous
 *  visit's cylinders on each visit (a like-for-like swap). Proposed: the crew's count at the
 *  stop is what the limit is checked against. */
export function planPeakKg(edition: Edition, own: OwnCylinder[], plan: PlanRow[]): number {
  const visits = plan.map((r) => kgOf(edition, r.counts));
  return ownKg(own) + (visits.length ? Math.max(...visits) : 0);
}

export function planCounts(plan: PlanRow[]): Counts {
  return plan.reduce<Counts>((a, r) => addCounts(a, r.counts), {});
}

/** Is everything ordered placed on a day? */
export function planMatches(lines: Counts, plan: PlanRow[]): boolean {
  const placed = planCounts(plan);
  return (Object.keys({ ...lines, ...placed }) as ProductId[]).every((id) => (lines[id] ?? 0) === (placed[id] ?? 0));
}

export function planRow(o: Order, day: string, slot: Slot): PlanRow | undefined {
  return o.plan.find((r) => r.day === day && r.slot === slot);
}

/** Visits planned for a day and slot, across camps, cleared orders only. */
export function visits(s: State, day: string, slot: Slot): { order: Order; row: PlanRow }[] {
  return s.orders
    .filter((o) => cleared(s, o))
    .map((order) => ({ order, row: planRow(order, day, slot)! }))
    .filter((v) => v.row && countOf(v.row.counts) > 0);
}

/** Fuel Management's run for a visit; by default morning visits go on Run A and afternoon on Run B. */
export function runOf(s: State, day: string, slot: Slot, campId: string): string {
  return s.runs[`${day}|${slot}|${campId}`] ?? (slot === "am" ? "Run A" : "Run B");
}

export function handoverFor(s: State, campId: string, day: string, slot: Slot): HandoverRecord | undefined {
  return s.handovers.find((h) => h.campId === campId && h.day === day && h.slot === slot);
}

/** Cylinders at the compound that can go to this camp, by product. */
export function atCompound(s: State, campId: string, id: ProductId): Cylinder[] {
  return s.cylinders.filter((c) => c.campId === campId && c.product === id && c.state === "compound" && !c.spare).sort((a, b) => a.n - b.n);
}

/** Whether a stop may go ahead: what the camp holds after the crew collects, plus what it delivers. */
export function stopCheck(s: State, campId: string, collectIds: string[], deliverIds: string[]): { after: number; ok: boolean } {
  const kg = (ids: string[]) => ids.reduce((a, id) => a + product(s.edition, s.cylinders.find((c) => c.id === id)!.product).kg, 0);
  const after = heldKg(s, campId) - kg(collectIds) + kg(deliverIds);
  return { after, ok: after <= s.edition.limitKg };
}

/* ---- Days and cut-offs ---- */

export function nextDay(edition: Edition, day: string): string | undefined {
  const i = edition.days.indexOf(day);
  return i >= 0 ? edition.days[i + 1] : edition.days[0];
}

/** Changes to `day` close at the cut-off on the day before it. */
export function changeOpen(s: State, day: string): boolean {
  const i = s.edition.days.indexOf(day);
  const today = s.edition.days.indexOf(s.clock.day);
  if (i < 0) return false;
  // Before the first delivery day (or between phases) every delivery day is still open.
  if (today < 0) return s.phase === "ordering" || s.phase === "locked" || s.phase === "operations";
  if (i > today + 1) return true;
  if (i <= today) return false;
  const [h, m] = s.edition.cutoff.split(":").map(Number);
  return s.clock.minutes < h * 60 + m;
}

export function tagText(camp: Camp, c: Cylinder): string {
  return c.spare ? `${camp.code} ${c.n}` : `${camp.code} ${c.n}/${c.of}`;
}

export const SEAL_LABEL = { sealed: "Sealed full", part: "Part used", empty: "Empty" } as const;

export const STATE_LABEL: Record<Cylinder["state"], string> = {
  ordered: "Ordered",
  tagged: "Tagged at Gas24",
  compound: "At the compound",
  camp: "At the camp",
  collected: "Back at the compound",
  gas24: "Returned to Gas24",
};
