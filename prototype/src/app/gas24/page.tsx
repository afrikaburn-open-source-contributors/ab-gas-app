"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { ApprovalChip, PayChip } from "@/components/gas.tsx";
import { Gas24Note, leadOf, owing, randInput, toCents } from "@/components/supplier.tsx";
import { Btn, Card, Chip, Code, Dialog, Empty, Field, Q, QBox, Stat, Table, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, cleared, countsText, orderDue, paid } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Order } from "@/lib/types.ts";

function RecordPayment({ o, onClose }: { o: Order; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const camp = campOf(state, o.campId);
  const left = owing(state, o);
  const [amount, setAmount] = useState(randInput(left));
  const [reference, setReference] = useState(o.ref);
  const [date, setDate] = useState(state.clock.day);
  const cents = toCents(amount);
  const amountError = cents === null ? "Type an amount in rand, like 2760 or 2760.50." : cents === 0 ? "The amount can't be nothing." : null;
  const ok = cents !== null && cents > 0 && reference.trim() !== "" && date.trim() !== "";

  const record = () => {
    if (cents === null || !ok) return;
    dispatch({ type: "RECORD_PAYMENT", ref: o.ref, amount: cents, method: "EFT", reference: reference.trim(), date: date.trim() });
    toast(`Recorded ${rand(cents)} for ${o.ref}.${cents >= left ? " The Camp Lead gets an email that it's paid." : ""}`);
    onClose();
  };

  return (
    <Dialog title={`Record a payment from ${camp.name}`} onClose={onClose} actions={<>
      <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      <Btn disabled={!ok} onClick={record}>Record {cents ? rand(cents) : "payment"}</Btn>
    </>}>
      <p><Code code={o.ref} /> {rand(left)} still owing of {rand(orderDue(state, o))}.</p>
      <Field label="Amount received, in rand" value={amount} onChange={setAmount} inputMode="decimal" error={amountError}
        hint={cents !== null && cents > left ? `That's ${rand(cents - left)} more than what's owing. Check the bank statement before you record it.` : "Filled in with what's still owing."} />
      <Field label="Paid by" value="EFT" readOnly hint={<>Card payments record themselves once Gas24&apos;s gateway is connected. <Q code="G1" /></>} />
      <Field label="Bank reference" value={reference} onChange={setReference} hint="As it shows on your bank statement. Camps are asked to use their order reference." />
      <Field label="Date received" value={date} onChange={setDate} />
    </Dialog>
  );
}

export default function Gas24Orders() {
  const { state, toast } = useStore();
  const [paying, setPaying] = useState<string | null>(null);
  const e = state.edition;

  const live = state.orders.filter((o) => o.approval !== "declined");
  const due = live.reduce((a, o) => a + orderDue(state, o), 0);
  const received = state.orders.reduce((a, o) => a + paid(o), 0);
  const outstanding = live.reduce((a, o) => a + owing(state, o), 0);
  const ready = state.orders.filter((o) => cleared(state, o) && !o.tagsPrinted).length;
  const blocked = live.filter((o) => !cleared(state, o)).length;

  const payingOrder = paying ? state.orders.find((o) => o.ref === paying) : undefined;
  const dialog = payingOrder ? <RecordPayment o={payingOrder} onClose={() => setPaying(null)} /> : null;

  const rows = state.orders.map((o) => {
    const camp = campOf(state, o.campId);
    const lead = leadOf(state, o);
    const left = owing(state, o);
    const last = o.payments[o.payments.length - 1];
    return {
      key: o.ref,
      cells: [
        <span key="c"><b>{camp.name}</b><br /><Code code={o.ref} /></span>,
        <span key="l">{lead.name}<br /><span className="gx-hint">{lead.email}</span></span>,
        countsText(e, o.lines),
        <span key="d" className="gx-num">{rand(orderDue(state, o))}</span>,
        <span key="p" className="gx-num">{rand(paid(o))}{last ? <><br /><span className="gx-hint">{last.method}, {last.date}</span></> : null}</span>,
        <ApprovalChip key="a" o={o} />,
        <span key="pay"><PayChip s={state} o={o} />{o.override && left > 0 ? <><br /><span className="gx-hint">Fuel Management: {o.override}</span></> : null}</span>,
        o.tagsPrinted ? <Chip key="t" tone="success">Printed</Chip> : cleared(state, o) ? <Chip key="t" tone="info">Ready to print</Chip> : <span key="t" className="muted">Not yet</span>,
        <span key="x" className="gx-stack" style={{ gap: 4, whiteSpace: "nowrap" }}>
          {o.approval === "approved" && left > 0 ? <TextLink onClick={() => setPaying(o.ref)}>Record a payment</TextLink> : null}
          {o.approval === "pending" ? <span className="gx-hint">Pay after approval</span> : null}
          {o.approval !== "declined" ? <TextLink onClick={() => toast(`Gas24 uploads its own invoice for ${o.ref}, with VAT. In this demo nothing uploads.`)}>Upload invoice</TextLink> : null}
        </span>,
      ],
    };
  });

  return (
    <Console kind="gas24" tab="Orders and payments" dialog={dialog}>
      <Gas24Note />
      {state.orders.length ? (
        <>
          <div className="gx-tally">
            <Stat v={rand(due)} k="due on orders" />
            <Stat v={rand(received)} k="received" />
            <Stat v={rand(outstanding)} k="still owing" tone={outstanding > 0 ? "warn" : ""} />
            <Stat v={ready} k={ready === 1 ? "order ready for tags" : "orders ready for tags"} />
          </div>
          <Card className="gx-stack">
            <div className="gx-spread">
              <h3>Every order</h3>
              <span className="gx-hint">{blocked ? `${blocked} can't be tagged yet.` : "Every order can be tagged."} <Q code="G13" /></span>
            </div>
            <Table head={["Camp", "Camp Lead", "Order", "Total due", "Paid", "Approval", "Payment", "Tags", ""]} rows={rows} />
          </Card>
        </>
      ) : (
        <Card>
          <Empty>
            No orders yet. {state.phase === "setup"
              ? <>Ordering opens on {e.orderingOpens}, once you&apos;ve confirmed this year&apos;s prices. <TextLink href="/gas24/prices">Go to prices</TextLink></>
              : `Orders arrive here as camps place them, until ${e.orderingCloses}.`}
          </Empty>
        </Card>
      )}

      <div className="grid3">
        <QBox code="G1">
          <b>Tracked payments for now.</b> Until Gas24&apos;s gateway API is confirmed, camps pay Gas24 by EFT with their order reference, and you record each payment here. The Camp Lead gets an email once an order is paid in full.
        </QBox>
        <QBox code="G13">
          <b>No tags until approved and paid.</b> AfrikaBurn approves each order first, then the camp pays by {e.paymentDeadline}. Unpaid orders get no tags and no deliveries (decision 011). Fuel Management can let a named camp go ahead, with a reason.
        </QBox>
        <QBox code="G2">
          <b>Your own invoices.</b> You upload your own invoice for each order, with VAT (decision 018). The app doesn&apos;t make one.
        </QBox>
      </div>
    </Console>
  );
}
