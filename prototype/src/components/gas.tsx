"use client";

/* Pieces only the Gas App has: the stepper, the day plan, the order summary and
   the statement. The design system's previews show each one (docs/design/README.md). */

import type { ReactNode } from "react";
import { rand } from "@/lib/format.ts";
import { countOf, isPaid, kgOf, orderTotals, paid, SLOT_LABEL, statement, usesText } from "@/lib/model.ts";
import type { Counts, Edition, Order, PlanRow, ProductId, Slot, State } from "@/lib/types.ts";
import { useStore } from "@/lib/store.tsx";
import { Alt, Chip, KV, Photo, QBox } from "./ui.tsx";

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
export function PlanTable({ edition, plan, locked, onPick, picked }: {
  edition: Edition; plan: PlanRow[]; locked?: (r: PlanRow) => boolean; onPick?: (day: string, slot: Slot) => void; picked?: string;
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
          const cls = isLocked ? "locked" : "";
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
export function OrderSummary({ edition, lines }: { edition: Edition; lines: Counts }) {
  const t = orderTotals(edition, lines);
  return (
    <table className="gx-stmt">
      <tbody>
        {edition.products.filter((p) => (lines[p.id] ?? 0) > 0).map((p) => (
          <tr key={p.id}><td>{lines[p.id]} × {p.label}<small>{rand(p.gas)} gas and {rand(p.deposit)} deposit each</small></td><td>{rand((lines[p.id] ?? 0) * (p.gas + p.deposit))}</td></tr>
        ))}
        <tr className="sub"><td>Gas</td><td>{rand(t.gas)}</td></tr>
        <tr className="sub"><td>Deposits, back when each cylinder goes back to Gas24</td><td>{rand(t.deposits)}</td></tr>
        <tr><td>Delivery, {countOf(lines)} × {rand(edition.deliveryCharge)}</td><td>{rand(t.delivery)}</td></tr>
        <tr className="total"><td>To pay Gas24</td><td>{rand(t.total)}</td></tr>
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
  if (o.approval === "approved") return <Chip tone="success">{o.approvedBy === "automatic" ? "Approved automatically" : "Approved"}</Chip>;
  if (o.approval === "declined") return <Chip tone="danger">Declined</Chip>;
  return <Chip tone="warning">Waiting for AfrikaBurn</Chip>;
}

export function PayChip({ s, o }: { s: State; o: Order }) {
  if (isPaid(s, o)) return <Chip tone="success">Paid</Chip>;
  if (o.override) return <Chip tone="info">Unpaid, let through</Chip>;
  return <Chip tone="warning">{paid(o) > 0 ? "Part paid" : "Unpaid"}</Chip>;
}

/** Try the handling fee both ways (G17). A signed-off statement keeps the fee it was signed with. */
export function FeeSwitch() {
  const { state, dispatch } = useStore();
  return (
    <QBox code="G17">
      <p>Is the handling fee on unused sealed gas 10% or 15%? Switch to compare. What the transport charge covers is open too, so it has no amount.</p>
      <Alt value={String(state.demo.feePct) as "10" | "15"} options={[["15", "15%"], ["10", "10%"]]} onChange={(v) => dispatch({ type: "SET_FEE", pct: v === "10" ? 10 : 15 })} />
    </QBox>
  );
}

/** What an order's gas is for, with its safety plan when it has flame effects (decisions 034, 037). */
export function UseSummary({ o }: { o: Pick<Order, "uses" | "useNote" | "safety"> }) {
  const p = o.safety;
  return (
    <div className="gx-stack">
      <p><span className="gx-label">What it&apos;s for</span><br />{usesText(o.uses, o.useNote)}</p>
      {p ? (
        <div className="gx-stack" style={{ gap: 8 }}>
          <span className="gx-label">Gas safety plan</span>
          <KV rows={[["Gas system", p.system], ["Kept safe", p.protection], ["Gas-rated equipment", p.equipment]]} />
          <div className="gx-row" style={{ gap: 8 }}>
            {Array.from({ length: p.photos }, (_, i) => <div key={`p${i}`} style={{ width: 84 }}><Photo label={`Photo ${i + 1}`} has /></div>)}
            {Array.from({ length: p.drawings }, (_, i) => <div key={`d${i}`} style={{ width: 84 }}><Photo label={`Drawing ${i + 1}`} has /></div>)}
            {p.schematic ? <div style={{ width: 84 }}><Photo label="Layout" has /></div> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
