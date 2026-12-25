"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { ApprovalChip, PayChip, PlanTable } from "@/components/gas.tsx";
import { Banner, Btn, Card, Code, Field, Icon, Q, Signpost, TextLink, Timeline } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, cleared, countOf, countsText, heldKg, isPaid, kgOf, onSite as atCampNow, orderDue, orderFor, paid, placeText, planCounts, usesText } from "@/lib/model.ts";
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
          { state: "todo", title: "AfrikaBurn approves, you pay Gas24", small: `Kitchen gas is approved automatically. Pay by ${e.paymentDeadline}. Gas24 prints your tie-on tags once you've paid.` },
          { state: "todo", title: "Fuel Management holds it at the compound", small: "You choose how many cylinders arrive each day, morning or afternoon." },
          { state: "todo", title: "Swap empties for fulls at your camp", small: "You sign on the crew's phone or tablet." },
          { state: "todo", title: "Gas24 refunds you after the event", small: "Your deposits, and unused sealed gas less a handling fee." },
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
        <p className="gx-hint">For: {usesText(o.uses, o.useNote)}{o.safety ? ", with a gas safety plan" : ""}.</p>
        <div className="gx-spread"><span>Total</span><b>{rand(due)}</b></div>
        {isPaid(state, o) ? null : <Btn block disabled={o.approval !== "approved"} onClick={() => {
          dispatch({ type: "RECORD_PAYMENT", ref: o.ref, amount: owing, method: "Gateway", reference: `G24-${o.ref}`, date: state.clock.day });
          toast(`Paid Gas24 ${rand(owing)} by card. In this demo no money moves.`);
        }}>Pay Gas24 {rand(owing)}</Btn>}
        {isPaid(state, o) ? null : <p className="gx-hint">Payment goes to Gas24, not AfrikaBurn. Until Gas24&apos;s gateway is ready, Gas24 marks EFT payments by hand. Use {o.ref} as your reference. <Q code="G1" /></p>}
        <Signpost id="order-reference" at="parent" />
        <Signpost id="order-changes" at="parent" />
      </Card>

      <PlacementCard key={camp.id} />

      <Card className="gx-stack">
        <div className="gx-spread"><h3>What arrives each day</h3><TextLink href="/camp/plan">Change</TextLink></div>
        <PlanTable edition={e} plan={o.plan} />
        <p className="gx-hint">{placed} of {ordered} cylinders are on a day. {ordered > placed ? `${ordered - placed} wait at the compound until you place them.` : ""}</p>
      </Card>

      {onSite ? (
        <Card className="gx-stack">
          <h3>At your camp now</h3>
          <p><b>{atCampNow(state, camp.id).length} Gas24 cylinders, {heldKg(state, camp.id)} kg</b></p>
          <p className="gx-hint">{asOf ? `As of ${asOf}. ` : ""}Only as fresh as the last sync at the wifi box. The crew&apos;s count at your camp is what counts.</p>
        </Card>
      ) : null}

      {state.phase === "settling" || state.phase === "closed" ? <Btn block variant="secondary" href="/camp/statement">See your statement</Btn> : null}
    </PhoneApp>
  );
}

/** The ERF, camp code and address from placement. The Camp Lead can enter them when they haven't
 *  arrived by themselves (decision 040). */
function PlacementCard() {
  const { state, dispatch, toast } = useStore();
  const camp = campOf(state, state.activeCampId);
  const p = camp.placement;
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ erf: "", code: "", address: "" });
  const taken = state.camps.some((c) => c.id !== camp.id && c.placement?.code === f.code);
  const bad = f.code !== "" && !/^[A-Z]{2,5}$/.test(f.code);
  const ok = f.erf.trim() !== "" && f.address.trim() !== "" && f.code !== "" && !bad && !taken;
  return (
    <Card className="gx-stack">
      <div className="gx-spread"><h3>Where you are</h3><Q code="G19" /></div>
      {p ? (
        <>
          <p><b>{placeText(camp)}</b><br />Camp code {p.code}</p>
          <p className="gx-hint">{p.from === "contributors" ? "From the Contributors App." : p.from === "wrangler" ? "Entered by the theme camp wranglers." : p.checked ? "Entered by you, checked by the wranglers." : "Entered by you. The wranglers check it."} It goes on every cylinder tag.</p>
        </>
      ) : (
        <>
          <p>You aren&apos;t placed yet. Your ERF, camp code and address arrive here once placement is done.</p>
          {open ? (
            <>
              <Field label="ERF number" value={f.erf} upper onChange={(v) => setF({ ...f, erf: v })} placeholder="DHA005" />
              <Field label="Camp code" value={f.code} upper onChange={(v) => setF({ ...f, code: v })} placeholder="DHA" error={bad ? "2 to 5 letters." : taken ? "Another project has this code." : undefined} />
              <Field label="Address" value={f.address} onChange={(v) => setF({ ...f, address: v })} placeholder="8ish & F" />
              <Btn block disabled={!ok} onClick={() => {
                dispatch({ type: "PLACE", campId: camp.id, erf: f.erf.trim(), code: f.code, address: f.address.trim(), from: "lead" });
                toast("Saved. The theme camp wranglers check it.");
              }}>Save</Btn>
            </>
          ) : <TextLink onClick={() => setOpen(true)}>Placement already gave me these</TextLink>}
        </>
      )}
    </Card>
  );
}
