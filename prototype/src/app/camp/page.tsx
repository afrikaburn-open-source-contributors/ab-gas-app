"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { ApprovalChip, KgMeter, PayChip, PlanTable } from "@/components/gas.tsx";
import { Banner, Btn, Card, Code, Icon, Q, TextLink, Timeline } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, cleared, countOf, countsText, heldKg, isPaid, kgOf, orderDue, orderFor, ownKg, paid, planCounts, planPeakKg } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function CampHome() {
  const { state, dispatch, toast } = useStore();
  const camp = campOf(state, state.activeCampId);
  const o = orderFor(state, camp.id);
  const e = state.edition;

  if (!o) {
    const open = state.phase === "ordering";
    return (
      <PhoneApp title="Gas" tab="order">
        <div style={{ textAlign: "center", padding: "16px 8px 0" }}>
          <Icon name="box" size={56} style={{ color: "var(--primary)" }} />
          <h1 style={{ marginTop: 12 }}>No gas ordered yet</h1>
          <p className="muted" style={{ marginTop: 8 }}>Here&apos;s how it works this year.</p>
        </div>
        <Timeline items={[
          { state: "now", title: "Order everything up front", small: `Ordering ${open ? "is open until" : "opens"} ${open ? e.orderingCloses : e.orderingOpens}. There are no top-ups on site.` },
          { state: "todo", title: "AfrikaBurn approves, you pay Gas24", small: `Pay by ${e.paymentDeadline}. Gas24 prints your tie-on tags once you've paid.` },
          { state: "todo", title: "Fuel Management holds it at the compound", small: "You choose how many cylinders arrive each day, morning or afternoon." },
          { state: "todo", title: "Swap empties for fulls at your camp", small: "Your camp never holds more than 100 kg, your own cylinders included." },
        ]} />
        {open ? <Btn block href="/camp/order">Order gas</Btn> : <Banner title={state.phase === "setup" ? `Ordering opens ${e.orderingOpens}.` : `Ordering closed ${e.orderingCloses}.`}>Ask Fuel Management if you still need gas.</Banner>}
        <p className="gx-hint">Artworks and mutant vehicles can order too. <Q code="G3" /></p>
      </PhoneApp>
    );
  }

  const ordered = countOf(o.lines);
  const placed = countOf(planCounts(o.plan));
  const due = orderDue(state, o);
  const owing = Math.max(0, due - paid(o));
  const onSite = state.phase === "operations" || state.phase === "settling";
  const asOf = state.devices.gaslead.lastSync;

  return (
    <PhoneApp title="Gas" tab="order">
      <div className="gx-spread"><h1>{camp.name}</h1><Code code={o.ref} /></div>

      {o.approval === "pending" ? <Banner title="Waiting for AfrikaBurn to approve your order.">You can pay Gas24 once it&apos;s approved. <Q code="AB" /></Banner> : null}
      {o.approval === "declined" ? <Banner tone="danger" title="AfrikaBurn didn't approve this order.">{o.approvalNote}</Banner> : null}
      {o.approval === "approved" && owing > 0 && !o.override ? (
        <Banner tone="warning" title={`Pay Gas24 ${rand(owing)} by ${e.paymentDeadline}.`}>No tags and no deliveries until it&apos;s paid. <Q code="G13" /></Banner>
      ) : null}
      {cleared(state, o) && !o.tagsPrinted ? <Banner tone="success" title="Paid and approved.">Gas24 prints your tags next.</Banner> : null}

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Your order</h3><span className="gx-row"><ApprovalChip o={o} /><PayChip s={state} o={o} /></span></div>
        <p>{countsText(e, o.lines)}: {kgOf(e, o.lines)} kg, held for you at the Fuel Management compound.</p>
        {o.own.length ? <p className="gx-hint">Your own cylinders: {o.own.map((x) => `${x.qty} × ${x.kg} kg ${x.label}`).join(", ")}. They count toward 100 kg. <Q code="G6" /></p> : null}
        <div className="gx-spread"><span>Total</span><b>{rand(due)}</b></div>
        {isPaid(state, o) ? null : <Btn block disabled={o.approval !== "approved"} onClick={() => {
          dispatch({ type: "RECORD_PAYMENT", ref: o.ref, amount: owing, method: "Gateway", reference: `G24-${o.ref}`, date: state.clock.day });
          toast(`Paid Gas24 ${rand(owing)} by card. In this demo no money moves.`);
        }}>Pay Gas24 {rand(owing)}</Btn>}
        {isPaid(state, o) ? null : <p className="gx-hint">Payment goes to Gas24, not AfrikaBurn. Until Gas24&apos;s gateway is ready, Gas24 marks EFT payments by hand. <Q code="G1" /></p>}
      </Card>

      <Card className="gx-stack">
        <div className="gx-spread"><h3>What arrives each day</h3><TextLink href="/camp/plan">Change</TextLink></div>
        <PlanTable edition={e} plan={o.plan} />
        <p className="gx-hint">{placed} of {ordered} cylinders are on a day. {ordered > placed ? `${ordered - placed} wait at the compound until you place them.` : ""}</p>
        <KgMeter label="Most at your camp at once" own={ownKg(o.own)} held={planPeakKg(e, o.own, o.plan) - ownKg(o.own)} limit={e.limitKg}>
          <span className="gx-hint">If you hand back each visit&apos;s cylinders on the next visit. <Q code="P" /></span>
        </KgMeter>
      </Card>

      {onSite ? (
        <Card className="gx-stack">
          <h3>At your camp now</h3>
          <KgMeter own={ownKg(o.own)} held={heldKg(state, camp.id) - ownKg(o.own)} limit={e.limitKg} asOf={asOf ? `As of ${asOf}` : undefined} />
          <p className="gx-hint">Only as fresh as the last sync at the wifi box. The crew&apos;s count at your camp is what counts.</p>
        </Card>
      ) : null}

      {state.phase === "settling" || state.phase === "closed" ? <Btn block variant="secondary" href="/camp/statement">See your statement</Btn> : null}
    </PhoneApp>
  );
}
