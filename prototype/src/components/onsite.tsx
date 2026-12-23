"use client";

/* Helpers the two offline phones share: the Camp Gas Lead's phone (/onsite) and the Fuel
   Management crew's phone (/crew). Both read `withQueue(state, device)`, so these take the
   state they are given and never the live one. */

import { shortStamp } from "@/lib/format.ts";
import { campOf, countsText, SEAL_LABEL, SLOT_LABEL, tagText } from "@/lib/model.ts";
import type { Cylinder, DeviceId, HandoverRecord, Slot, State } from "@/lib/types.ts";
import { Card, Chip, Code, Empty } from "./ui.tsx";

/** Ren Notfound is Camp 404's Camp Gas Lead; the gaslead phone is theirs. */
export const GASLEAD_CAMP = "camp-404";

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
        {waiting ? <Chip tone="warning">Waiting to send</Chip> : <Chip tone="success">{h.proof === "photo" ? "Photo taken" : "Signed"}</Chip>}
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
      <span className="gx-hint">{h.proof === "photo" ? "Not signed: the crew took a photo" : `Signed by ${h.signedBy} on the crew's device`}, {shortStamp(h.at, s.clock.day)}</span>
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
