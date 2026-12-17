"use client";

/* Helpers the two offline phones share: the Camp Gas Lead's phone (/onsite) and the Fuel
   Management crew's phone (/crew). Both read `withQueue(state, device)`, so these take the
   state they are given and never the live one. */

import { shortStamp } from "@/lib/format.ts";
import { campOf, countsText, SEAL_LABEL, SLOT_LABEL, tagText } from "@/lib/model.ts";
import type { Cylinder, DeviceId, HandoverRecord, Order, PlanRow, Slot, State } from "@/lib/types.ts";
import { Card, Chip, Code, Empty } from "./ui.tsx";

/** Ren Notfound is Camp 404's Camp Gas Lead; the gaslead phone is theirs. */
export const GASLEAD_CAMP = "camp-404";

/** A stable 4-digit handover code for one visit, so the same visit always shows the same code (proposed). */
export function handoverCode(day: string, slot: Slot, campId: string): string {
  let h = 7;
  for (const ch of `${day}|${slot}|${campId}`) h = (h * 31 + ch.charCodeAt(0)) % 9000;
  return String(1000 + h);
}

/** Morning until 12:30, afternoon after. */
export function slotAt(minutes: number): Slot {
  return minutes < 12 * 60 + 30 ? "am" : "pm";
}

/** The camp's visit today that is on now or next: the only one, or the one in the current slot. */
export function currentVisit(o: Order, day: string, minutes: number): PlanRow | undefined {
  const rows = o.plan.filter((r) => r.day === day).sort((a, b) => (a.slot === b.slot ? 0 : a.slot === "am" ? -1 : 1));
  if (rows.length <= 1) return rows[0];
  return rows.find((r) => r.slot === slotAt(minutes)) ?? rows[0];
}

/** Whether a handover recorded on the crew phone still waits there to send. */
export function handoverWaiting(state: State, campId: string, day: string, slot: Slot): boolean {
  return state.devices.crew.queue.some((q) => q.apply.kind === "handover" && q.apply.record.campId === campId && q.apply.record.day === day && q.apply.record.slot === slot);
}

function cylinder(s: State, id: string): Cylinder | undefined {
  return s.cylinders.find((c) => c.id === id);
}

/** A row of tie-on tags for cylinder ids. */
export function TagList({ s, ids, none = "None" }: { s: State; ids: string[]; none?: string }) {
  const cyls = ids.map((id) => cylinder(s, id)).filter((c): c is Cylinder => !!c);
  if (!cyls.length) return <span className="gx-hint">{none}</span>;
  return <span className="gx-row" style={{ gap: 6 }}>{cyls.map((c) => <Code key={c.id} code={tagText(campOf(s, c.campId), c)} />)}</span>;
}

/** One handover as both phones show it: what went in, what came out and in what state, who signed. */
export function HandoverCard({ s, h, waiting }: { s: State; h: HandoverRecord; waiting?: boolean }) {
  return (
    <Card className="gx-stack" style={{ gap: 8 }}>
      <div className="gx-spread">
        <b>{h.day}, {SLOT_LABEL[h.slot].toLowerCase()}</b>
        {waiting ? <Chip tone="warning">Waiting to send</Chip> : <Chip tone="success">Signed</Chip>}
      </div>
      <div><span className="gx-label">Delivered</span><div style={{ marginTop: 4 }}><TagList s={s} ids={h.delivered} none="Nothing delivered" /></div></div>
      <div>
        <span className="gx-label">Collected</span>
        {h.collected.length ? (
          <ul className="gx-stack" style={{ gap: 4, margin: "4px 0 0", padding: 0, listStyle: "none" }}>
            {h.collected.map((x) => {
              const c = cylinder(s, x.id);
              return <li key={x.id} className="gx-row" style={{ gap: 8 }}>{c ? <Code code={tagText(campOf(s, c.campId), c)} /> : x.id}<span>{SEAL_LABEL[x.seal]}</span></li>;
            })}
          </ul>
        ) : <div className="gx-hint" style={{ marginTop: 4 }}>Nothing collected</div>}
      </div>
      <span className="gx-hint">Signed by {h.signedBy} on {h.signedOn === "tablet" ? "the Fuel Management tablet" : "the camp's phone"}, {shortStamp(h.at, s.clock.day)}</span>
    </Card>
  );
}

/** What a phone holds that hasn't reached the wifi box yet. Pass the live state: the queue is the phone's own. */
export function QueueList({ state, device }: { state: State; device: DeviceId }) {
  const q = state.devices[device].queue;
  if (!q.length) return <Empty>Nothing waiting to send.</Empty>;
  return (
    <ul className="gx-stack" style={{ gap: 8, margin: 0, padding: 0, listStyle: "none" }}>
      {q.map((x) => {
        const a = x.apply;
        const detail = a.kind === "change"
          ? `${a.day}, ${SLOT_LABEL[a.slot].toLowerCase()}: ${countsText(state.edition, a.counts)}`
          : a.kind === "handover"
            ? `${a.record.delivered.length} delivered, ${a.record.collected.length} collected`
            : a.exception.note;
        return (
          <li key={x.id} className="gx-card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="gx-spread"><b>{x.what}</b><span className="gx-hint">{shortStamp(x.at, state.clock.day)}</span></div>
            <span className="gx-hint">{detail}</span>
          </li>
        );
      })}
    </ul>
  );
}
