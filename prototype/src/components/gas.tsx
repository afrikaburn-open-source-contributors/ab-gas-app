"use client";

/* Pieces only the Gas App has: the kg meter, the stepper, the day plan, the order summary and
   the statement. The design system's previews show each one (docs/design/README.md). */

import type { ReactNode } from "react";
import { rand } from "@/lib/format.ts";
import { countOf, kgOf, orderTotals, ownKg, SLOT_LABEL, statement } from "@/lib/model.ts";
import type { Counts, Edition, Order, OwnCylinder, PlanRow, ProductId, Slot, State } from "@/lib/types.ts";
import { Chip, Q } from "./ui.tsx";

/** How close a camp is to 100 kg. `own` is hatched, `held` solid and `add` (what's about to arrive) tinted.
 *  The thick line at the right end is the limit. Over the limit the screen must block, never only warn (019). */
export function KgMeter({ own = 0, held = 0, add = 0, limit = 100, label = "At your camp", asOf, children }: {
  own?: number; held?: number; add?: number; limit?: number; label?: ReactNode; asOf?: ReactNode; children?: ReactNode;
}) {
  const total = own + held + add;
  const pct = (n: number) => `${Math.min(100, (n / limit) * 100)}%`;
  const tone = total > limit ? " gx-kg--over" : total >= limit * 0.85 ? " gx-kg--near" : "";
  return (
    <div className={`gx-kg${tone}`} role="group" aria-label={`${total} of ${limit} kilograms`}>
      <div className="gx-kg-top"><span>{label}</span><span><b>{total} kg</b> of {limit}</span></div>
      <div className="gx-kg-bar" aria-hidden="true">
        {add ? <span className="add" style={{ width: pct(own + held + add) }} /> : null}
        {held ? <span style={{ width: pct(own + held) }} /> : null}
        {own ? <span className="own" style={{ width: pct(own) }} /> : null}
      </div>
      <div className="gx-kg-legend">
        {own ? <span><i className="own" />Your own {own} kg</span> : null}
        {held ? <span><i />Gas24 cylinders {held} kg</span> : null}
        {add ? <span><i className="add" />Arriving {add} kg</span> : null}
        {asOf ? <span>{asOf}</span> : null}
      </div>
      {total > limit ? <span className="gx-error" role="alert">That's {total - limit} kg over the limit. It can't go ahead.</span> : null}
      {children}
    </div>
  );
}

export function Stepper({ value, onChange, min = 0, max = 99, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <span className="gx-step" role="group" aria-label={label}>
      <button type="button" aria-label={`One less ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`One more ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

/** One row per product with a stepper; `max` limits each product (for example, to what's left of the order). */
export function CountsEditor({ edition, counts, onChange, max, show }: {
  edition: Edition; counts: Counts; onChange: (c: Counts) => void; max?: Counts; show?: ProductId[];
}) {
  const products = edition.products.filter((p) => !show || show.includes(p.id));
  return (
    <div className="gx-stack" style={{ gap: 8 }}>
      {products.map((p) => (
        <div key={p.id} className="gx-spread">
          <span><b>{p.label}</b><br /><span className="gx-hint">{rand(p.gas)} gas · {rand(p.deposit)} deposit</span></span>
          <Stepper label={p.label} value={counts[p.id] ?? 0} max={max ? (max[p.id] ?? 0) : 99}
            onChange={(n) => onChange({ ...counts, [p.id]: n })} />
        </div>
      ))}
    </div>
  );
}

/** The camp's day plan: a row per visit, a column per product, and the kg of each visit. */
export function PlanTable({ edition, plan, locked, onPick, picked, over }: {
  edition: Edition; plan: PlanRow[]; locked?: (r: PlanRow) => boolean; onPick?: (day: string, slot: Slot) => void; picked?: string; over?: number;
}) {
  const products = edition.products.filter((p) => plan.some((r) => (r.counts[p.id] ?? 0) > 0));
  const rows = [...plan].sort((a, b) => edition.days.indexOf(a.day) - edition.days.indexOf(b.day) || (a.slot === "am" ? -1 : 1));
  return (
    <table className="gx-plan">
      <thead><tr><th>Day</th>{products.map((p) => <th key={p.id}>{p.short}</th>)}<th>kg</th></tr></thead>
      <tbody>
        {rows.map((r) => {
          const key = `${r.day}|${r.slot}`;
          const kg = kgOf(edition, r.counts);
          const isLocked = locked?.(r);
          const cls = isLocked ? "locked" : over !== undefined && kg > over ? "over" : "";
          return (
            <tr key={key} className={cls} aria-current={picked === key || undefined}>
              <td>
                {onPick && !isLocked
                  ? <button type="button" className="gx-link link-btn" onClick={() => onPick(r.day, r.slot)}>{r.day}, {SLOT_LABEL[r.slot].toLowerCase()}</button>
                  : <>{r.day}, {SLOT_LABEL[r.slot].toLowerCase()}</>}
              </td>
              {products.map((p) => <td key={p.id}>{r.counts[p.id] || "·"}</td>)}
              <td>{kg}</td>
            </tr>
          );
        })}
        {rows.length === 0 ? <tr><td colSpan={products.length + 2}>No days planned yet.</td></tr> : null}
      </tbody>
    </table>
  );
}

/** Order lines with gas, deposits, delivery and total, as the camp sees them before paying. */
export function OrderSummary({ edition, lines, own, credit = 0 }: { edition: Edition; lines: Counts; own?: OwnCylinder[]; credit?: number }) {
  const t = orderTotals(edition, lines, credit);
  return (
    <table className="gx-stmt">
      <tbody>
        {edition.products.filter((p) => (lines[p.id] ?? 0) > 0).map((p) => (
          <tr key={p.id}><td>{lines[p.id]} × {p.label}<small>{rand(p.gas)} gas and {rand(p.deposit)} deposit each</small></td><td>{rand((lines[p.id] ?? 0) * (p.gas + p.deposit))}</td></tr>
        ))}
        <tr className="sub"><td>Gas</td><td>{rand(t.gas)}</td></tr>
        <tr className="sub"><td>Deposits, back when each cylinder goes back to Gas24</td><td>{rand(t.deposits)}</td></tr>
        <tr><td>Delivery, {countOf(lines)} × {rand(edition.deliveryCharge)}</td><td>{rand(t.delivery)}</td></tr>
        {t.credit ? <tr><td>Credit from 2026 at Gas24 <Q code="G12" /></td><td className="cr">−{rand(t.credit)}</td></tr> : null}
        <tr className="total"><td>To pay Gas24</td><td>{rand(t.total)}</td></tr>
        {own?.length ? <tr className="sub"><td colSpan={2}>Your own cylinders, {ownKg(own)} kg, count toward 100 kg but cost nothing here.</td></tr> : null}
      </tbody>
    </table>
  );
}

export function StatementTable({ s, o }: { s: State; o: Order }) {
  const st = statement(s, o);
  return (
    <table className="gx-stmt">
      <tbody>
        {st.lines.map((l, i) => <tr key={i} className={l.amount === 0 ? "sub" : undefined}><td>{l.label}</td><td className={l.amount > 0 ? "cr" : undefined}>{l.amount ? rand(l.amount) : "·"}</td></tr>)}
        <tr className="total"><td>Back to you</td><td className="cr">{rand(st.back)}</td></tr>
      </tbody>
    </table>
  );
}

export function ApprovalChip({ o }: { o: Order }) {
  if (o.approval === "approved") return <Chip tone="success">Approved</Chip>;
  if (o.approval === "declined") return <Chip tone="danger">Declined</Chip>;
  return <Chip tone="warning">Waiting for AfrikaBurn</Chip>;
}

export function PayChip({ s, o }: { s: State; o: Order }) {
  const t = orderTotals(s.edition, o.lines, s.camps.find((c) => c.id === o.campId)?.credit ?? 0).total;
  const p = o.payments.reduce((a, x) => a + x.amount, 0);
  if (p >= t) return <Chip tone="success">Paid</Chip>;
  if (o.override) return <Chip tone="info">Unpaid, let through</Chip>;
  if (p > 0) return <Chip tone="warning">Part paid</Chip>;
  return <Chip tone="warning">Unpaid</Chip>;
}

