"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { ApprovalChip, PayChip } from "@/components/gas.tsx";
import { Banner, Btn, Card, Chip, Code, Dialog, Field, Q, Table, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, countOf, countsText, isPaid, kgOf, orderDue, orderFor, ownKg, paid, planPeakKg } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

type Open = { kind: "close" } | { kind: "override"; ref: string } | null;

export default function FuelOrders() {
  const { state } = useStore();
  const e = state.edition;
  const [open, setOpen] = useState<Open>(null);

  const rows = state.camps.map((camp) => {
    const o = orderFor(state, camp.id);
    if (!o) {
      return { key: camp.id, cells: [<b key="n">{camp.name}</b>, camp.kind, <span key="r" className="muted">No order</span>, "", "", "", "", "", "", "", ""] };
    }
    const peak = planPeakKg(e, o.own, o.plan);
    const canLetThrough = o.approval === "approved" && !isPaid(state, o) && !o.override;
    return {
      key: camp.id,
      cells: [
        <b key="n">{camp.name}</b>,
        camp.kind,
        <Code key="r" code={o.ref} />,
        <span key="c">{countsText(e, o.lines)}<br /><span className="gx-hint">{countOf(o.lines)} cylinders</span></span>,
        <span key="k" className="gx-num">{kgOf(e, o.lines)} kg</span>,
        <span key="o" className="gx-num">{o.own.length ? `${ownKg(o.own)} kg` : "None"}</span>,
        <span key="p" className="gx-num">{peak} of {e.limitKg} kg</span>,
        <ApprovalChip key="a" o={o} />,
        <span key="pay" className="gx-stack" style={{ gap: 2 }}>
          <PayChip s={state} o={o} />
          {o.override && !isPaid(state, o) ? <span className="gx-hint">{o.override}</span> : null}
        </span>,
        o.tagsPrinted ? <Chip key="t" tone="success">Printed</Chip> : <Chip key="t">Not yet</Chip>,
        canLetThrough ? <TextLink key="x" onClick={() => setOpen({ kind: "override", ref: o.ref })}>Let through unpaid</TextLink> : "",
      ],
    };
  });

  const ordered = state.orders.length;
  let dialog = null;
  if (open?.kind === "close" && state.phase === "ordering") dialog = <CloseDialog onClose={() => setOpen(null)} />;
  if (open?.kind === "override") dialog = <OverrideDialog refId={open.ref} onClose={() => setOpen(null)} />;

  return (
    <Console kind="fuel" tab="Orders" dialog={dialog}
      action={state.phase === "ordering" ? <Btn onClick={() => setOpen({ kind: "close" })}>Close ordering</Btn> : null}>
      {state.phase === "setup" ? <Banner title={`Ordering opens ${e.orderingOpens}.`}>No camp can order before then.</Banner> : null}
      {state.phase === "ordering" ? <Banner title={`Ordering is open until ${e.orderingCloses}.`}>{ordered} of {state.camps.length} projects have ordered so far.</Banner> : null}

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Every project</h3><span className="gx-row"><Q code="AB" /><Q code="G13" /></span></div>
        <Table head={["Project", "Kind", "Order", "Cylinders", "Ordered", "Own", "Most at once", "Approval", "Payment", "Tags", ""]} rows={rows} />
        <p className="gx-hint">
          Most at once is the planned peak at the camp, its own cylinders included, if the camp hands back each visit&apos;s cylinders on the next. It can&apos;t go over {e.limitKg} kg. <Q code="G6" />
        </p>
        <p className="gx-hint">Gas24 prints tags, and the crew delivers, only once AfrikaBurn has approved and the camp has paid, or Fuel Management has let it through.</p>
      </Card>
    </Console>
  );
}

function CloseDialog({ onClose }: { onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const none = state.camps.filter((c) => !orderFor(state, c.id)).length;
  const waiting = state.orders.filter((o) => o.approval === "pending").length;
  const unpaid = state.orders.filter((o) => o.approval === "approved" && !isPaid(state, o) && !o.override).length;
  return (
    <Dialog title="Close gas ordering?" onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn onClick={() => { dispatch({ type: "CLOSE_ORDERING" }); onClose(); toast("Ordering is closed. No new orders now."); }}>Close ordering</Btn>
    </>}>
      <p>No project can place a new order after this. There are no top-ups on site. <Q code="G8" /></p>
      <ul className="checklist">
        <li>{none ? `${none} ${none === 1 ? "project hasn't" : "projects haven't"} ordered` : "Every project has ordered"}</li>
        <li>{waiting ? `${waiting} ${waiting === 1 ? "order waits" : "orders wait"} for AfrikaBurn's approval` : "Every order has AfrikaBurn's answer"}</li>
        <li>{unpaid ? `${unpaid} approved ${unpaid === 1 ? "order isn't" : "orders aren't"} paid yet` : "Every approved order is paid"}</li>
      </ul>
      <p className="gx-hint">Approval and payment carry on after ordering closes. Payment is due by {state.edition.paymentDeadline}.</p>
    </Dialog>
  );
}

function OverrideDialog({ refId, onClose }: { refId: string; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const [reason, setReason] = useState("");
  const o = state.orders.find((x) => x.ref === refId);
  if (!o) return null;
  const camp = campOf(state, o.campId);
  const owing = Math.max(0, orderDue(state, o) - paid(o));
  return (
    <Dialog title={`Let ${camp.name} go ahead unpaid?`} onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn disabled={!reason.trim()} onClick={() => {
        dispatch({ type: "OVERRIDE", ref: o.ref, reason: reason.trim() });
        onClose();
        toast(`${camp.name} can go ahead. Gas24 can print its tags.`);
      }}>Let it through</Btn>
    </>}>
      <p><Code code={o.ref} /> is approved but {rand(owing)} isn&apos;t paid. Gas24 prints its tags and the crew delivers anyway. The camp still owes Gas24. <Q code="G13" /></p>
      <Field label="Why?" multiline value={reason} onChange={setReason} placeholder="For example: EFT made, Gas24 waiting for it to clear."
        hint="Goes in the activity log with your name (decision 011)." />
    </Dialog>
  );
}
