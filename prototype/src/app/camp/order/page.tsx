"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { CountsEditor, KgMeter, OrderSummary, PlanTable, Stepper } from "@/components/gas.tsx";
import { Alt, Banner, Btn, Card, Choice, Code, Empty, Field, Icon, KV, Q, QBox, Radio, RadioGroup, Select, Stat, Steps, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, countOf, countsText, kgOf, orderFor, orderTotals, ownKg, planCounts, planPeakKg, SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import { withinOrder } from "@/lib/reducer.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Counts, Draft, DraftStep, Edition, OwnCylinder, PlanRow, ProductId, Slot } from "@/lib/types.ts";

const STEPS: [DraftStep, string][] = [
  ["products", "What you need"],
  ["own", "Your own cylinders"],
  ["plan", "What arrives each day"],
  ["contact", "Camp Gas Lead"],
  ["review", "Check and place"],
];

const OWN_SIZES = [3, 5, 7, 9, 14, 19, 48];

/** Drops products with no cylinders, so sums and tables stay tidy. */
function clean(c: Counts): Counts {
  const out: Counts = {};
  for (const [id, n] of Object.entries(c)) if ((n ?? 0) > 0) out[id as ProductId] = n;
  return out;
}

function upsert(plan: PlanRow[], day: string, slot: Slot, counts: Counts): PlanRow[] {
  const rest = plan.filter((r) => !(r.day === day && r.slot === slot));
  const c = clean(counts);
  return countOf(c) > 0 ? [...rest, { day, slot, counts: c }] : rest;
}

/** After the order shrinks, keeps the earliest visits and trims later ones so the plan never places more than ordered. */
function fitPlan(e: Edition, lines: Counts, plan: PlanRow[]): PlanRow[] {
  const sorted = [...plan].sort((a, b) => e.days.indexOf(a.day) - e.days.indexOf(b.day) || (a.slot === "am" ? -1 : 1));
  const left: Counts = { ...lines };
  const out: PlanRow[] = [];
  for (const r of sorted) {
    const counts: Counts = {};
    for (const p of e.products) {
      const take = Math.min(r.counts[p.id] ?? 0, left[p.id] ?? 0);
      if (take > 0) { counts[p.id] = take; left[p.id] = (left[p.id] ?? 0) - take; }
    }
    if (countOf(counts) > 0) out.push({ ...r, counts });
  }
  return out;
}

/** How far each stepper of one visit can go: no more than is left of the order, and never
 *  so much that the visit and the camp's own cylinders pass the limit (decisions 015, 019). */
function visitMax(e: Edition, lines: Counts, others: Counts, current: Counts, own: number): { max: Counts; capped: boolean } {
  const room = Math.max(0, e.limitKg - own - kgOf(e, current));
  const max: Counts = {};
  let capped = false;
  for (const p of e.products) {
    const cur = current[p.id] ?? 0;
    const left = Math.max(0, (lines[p.id] ?? 0) - (others[p.id] ?? 0) - cur);
    const byLimit = Math.floor(room / p.kg);
    if (left > byLimit) capped = true;
    max[p.id] = cur + Math.min(left, byLimit);
  }
  return { max, capped };
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function OrderGas() {
  const { state, dispatch, toast, hydrated } = useStore();
  const go = useGo();
  const leaving = useRef(false);
  const camp = campOf(state, state.activeCampId);
  const e = state.edition;
  const order = orderFor(state, camp.id);
  const open = state.phase === "ordering";
  const d = state.draft && state.draft.campId === camp.id ? state.draft : null;
  const [pick, setPick] = useState<{ day: string; slot: Slot }>({ day: e.days[0], slot: "am" });

  useEffect(() => {
    if (hydrated && open && !order && !d && !leaving.current) dispatch({ type: "DRAFT_START", campId: camp.id });
  }, [hydrated, open, order, d, camp.id, dispatch]);

  if (order) {
    return (
      <PhoneApp title="Order gas" back="/camp">
        <div className="gx-spread"><h1>You&apos;ve ordered</h1><Code code={order.ref} /></div>
        <Card className="gx-stack">
          <p>{countsText(e, order.lines)}: {kgOf(e, order.lines)} kg, placed {order.placedAt}.</p>
          <p className="gx-hint">How many cylinders you ordered can&apos;t be changed here. Ask Fuel Management if it must change. <Q code="RQ4" /></p>
        </Card>
        <p>You can still change how many arrive each day.</p>
        <Btn block href="/camp/plan">Change your daily numbers</Btn>
        <TextLink href="/camp">Back to your order</TextLink>
      </PhoneApp>
    );
  }

  if (!open) {
    return (
      <PhoneApp title="Order gas" back="/camp">
        <Empty>
          {state.phase === "setup" ? `Ordering opens ${e.orderingOpens}.` : `Ordering closed ${e.orderingCloses}. Ask Fuel Management if you still need gas.`}{" "}
          Pick the &quot;Ordering open&quot; moment in the demo bar to try this.
        </Empty>
      </PhoneApp>
    );
  }

  if (!d) return <PhoneApp title="Order gas" back="/camp"><Empty>Starting your order…</Empty></PhoneApp>;

  const set = (patch: Partial<Draft>) => dispatch({ type: "DRAFT_UPDATE", patch });
  const idx = STEPS.findIndex(([k]) => k === d.step);
  const step = (k: DraftStep) => { set({ step: k }); window.scrollTo(0, 0); };
  const lead = state.people[camp.leadId];
  const own = ownKg(d.own);
  const ordered = countOf(d.lines);
  const placed = countOf(planCounts(d.plan));
  const peak = planPeakKg(e, d.own, d.plan);
  const overPeak = peak > e.limitKg;
  const fits = withinOrder(d.lines, d.plan);
  const t = orderTotals(e, d.lines, camp.credit);
  const shown = e.products.filter((p) => (d.lines[p.id] ?? 0) > 0).map((p) => p.id);

  const frame = (body: ReactNode) => (
    <PhoneApp title="Order gas" back={idx === 0 ? "/camp" : undefined}>
      {idx > 0 ? <button type="button" className="gx-link link-btn" style={{ alignSelf: "flex-start" }} onClick={() => step(STEPS[idx - 1][0])}>‹ Back</button> : null}
      <Steps n={idx + 1} of={STEPS.length} label={STEPS[idx][1]} />
      {body}
    </PhoneApp>
  );

  const reason = (text: string | false) => (text ? <span className="gx-btn-reason">{text}</span> : null);

  /* ----- 1: products ----- */
  if (d.step === "products") {
    return frame(<>
      <h2>What does {camp.name} need?</h2>
      <Banner title="Order everything up front." icon="info">There are no top-ups on site. Fuel Management holds your cylinders at the compound and brings them a few at a time. <Q code="G8" /></Banner>
      <Card>
        <CountsEditor edition={e} counts={d.lines} onChange={(c) => { const lines = clean(c); set({ lines, plan: fitPlan(e, lines, d.plan) }); }} />
        <p className="gx-hint" style={{ marginTop: 8 }}>Sizes and gases for {e.year}. <Q code="G20" /></p>
      </Card>
      <div className="grid2">
        <Stat v={<span className="gx-num">{kgOf(e, d.lines)} kg</span>} k={`${ordered} ${ordered === 1 ? "cylinder" : "cylinders"}`} />
        <Stat v={<span className="gx-num">{rand(t.total)}</span>} k="Gas, deposits and delivery" />
      </div>
      <p className="gx-hint">Your order can come to more than 100 kg: it waits at the compound, and your camp never holds more than 100 kg at once. You choose what arrives each day in step 3.</p>
      <div>
        <Btn block disabled={ordered === 0} onClick={() => step("own")}>Next</Btn>
        {reason(ordered === 0 && "Add at least one cylinder.")}
      </div>
      <p className="gx-hint">Your draft is saved after every step, so you can leave and come back.</p>
    </>);
  }

  /* ----- 2: the camp's own cylinders ----- */
  if (d.step === "own") {
    const upd = (id: string, patch: Partial<OwnCylinder>) => set({ own: d.own.map((o) => (o.id === id ? { ...o, ...patch } : o)) });
    const add = () => set({ own: [...d.own, { id: `own-${Date.now()}`, label: "", kg: 9, qty: 1 }] });
    const unnamed = d.own.some((o) => !o.label.trim());
    const ownOver = own > e.limitKg;
    return frame(<>
      <h2>Bringing your own gas?</h2>
      <QBox code="G6">
        <p>Cylinders you bring yourself count toward your camp&apos;s 100 kg, at full size, whether full, part used or empty. Declare them so the crew can see them.</p>
      </QBox>
      {d.own.map((o, i) => (
        <Card key={o.id} className="gx-stack">
          <div className="gx-spread">
            <b>Cylinder {i + 1}</b>
            <button type="button" className="gx-link link-btn" onClick={() => set({ own: d.own.filter((x) => x.id !== o.id) })} aria-label={`Remove cylinder ${i + 1}${o.label ? `, ${o.label}` : ""}`}>Remove</button>
          </div>
          <Field label="What is it?" value={o.label} onChange={(v) => upd(o.id, { label: v })} placeholder="For example, LPG for the braai" hint="A name the crew will recognise." />
          <Select label="Size" value={String(o.kg)} onChange={(v) => upd(o.id, { kg: Number(v) })} options={OWN_SIZES.map((k) => ({ value: String(k), label: `${k} kg` }))} />
          <div className="gx-spread">
            <span className="gx-label">How many</span>
            <Stepper label={`cylinder ${i + 1}`} value={o.qty} min={1} max={20} onChange={(n) => upd(o.id, { qty: n })} />
          </div>
        </Card>
      ))}
      <Btn variant="secondary" block onClick={add}><Icon name="plus" size={18} />Add a cylinder</Btn>
      <KgMeter label="Your own cylinders" own={own} limit={e.limitKg} />
      <div>
        <Btn block disabled={unnamed || ownOver} onClick={() => step("plan")}>{d.own.length ? "Next" : "We bring none, next"}</Btn>
        {reason(ownOver ? "Your own cylinders alone are over 100 kg. Bring fewer." : unnamed && "Name each cylinder first.")}
      </div>
    </>);
  }

  /* ----- 3: the day plan ----- */
  if (d.step === "plan") {
    const row = d.plan.find((r) => r.day === pick.day && r.slot === pick.slot)?.counts ?? {};
    const others = planCounts(d.plan.filter((r) => !(r.day === pick.day && r.slot === pick.slot)));
    const { max, capped } = visitMax(e, d.lines, others, row, own);
    const left = Math.max(0, ordered - placed);
    return frame(<>
      <h2>What arrives each day?</h2>
      <p>Pick a day and a time, then choose how many full cylinders the crew brings. They take back the empties from the visit before.</p>
      <Card className="gx-stack">
        <Select label={<>Day <Q code="G14" /></>} value={pick.day} onChange={(v) => setPick({ ...pick, day: v })}
          options={e.days.map((day) => ({ value: day, label: day }))} />
        <span className="gx-label">Time <Q code="G7" /></span>
        <Alt value={pick.slot} onChange={(slot) => setPick({ ...pick, slot })} options={[["am", "Morning"], ["pm", "Afternoon"]]} />
        <p className="gx-hint">{SLOT_LABEL[pick.slot]}, {SLOT_TIME[pick.slot]}.</p>
        <CountsEditor edition={e} show={shown} counts={row} max={max} onChange={(c) => set({ plan: upsert(d.plan, pick.day, pick.slot, c) })} />
        {capped ? <p className="gx-hint">Some + buttons are off: more on this visit would take your camp over {e.limitKg} kg, with your own cylinders.</p> : null}
      </Card>
      <Card className="gx-stack">
        <h3>Your days</h3>
        <PlanTable edition={e} plan={d.plan} picked={`${pick.day}|${pick.slot}`} over={e.limitKg - own} onPick={(day, slot) => setPick({ day, slot })} />
        <p className="gx-hint">
          {placed} of {ordered} cylinders are on a day.{" "}
          {left > 0 ? `${left} not on a day yet. That's fine: they wait at the compound until you place them.` : null}
        </p>
        <KgMeter label="Most at your camp at once" own={own} held={peak - own} limit={e.limitKg}>
          <span className="gx-hint">If you hand back each visit&apos;s cylinders on the next visit. <Q code="P" /></span>
        </KgMeter>
      </Card>
      <p className="gx-hint">You can change these numbers later, until {e.cutoff} the day before. After that, Fuel Management decides. <Q code="G7" /></p>
      <div>
        <Btn block disabled={overPeak || !fits} onClick={() => step("contact")}>Next</Btn>
        {reason(overPeak ? `One visit takes your camp to ${peak} kg. Bring fewer on that day.` : !fits && "Your days place more cylinders than you ordered.")}
      </div>
    </>);
  }

  /* ----- 4: Camp Gas Lead and refund ----- */
  if (d.step === "contact") {
    const g = d.gasLead;
    const setG = (patch: Partial<Draft["gasLead"]>) => set({ gasLead: { ...g, ...patch } });
    const valid = g.self || (!!g.name.trim() && EMAIL.test(g.email) && !!g.phone.trim());
    return frame(<>
      <h2>Who looks after the gas on site?</h2>
      <p className="muted">The Camp Gas Lead meets the crew at each visit, signs for what changes hands and can change tomorrow&apos;s numbers from the wifi box.</p>
      <RadioGroup label="Camp Gas Lead">
        <Radio label="I'll be the Camp Gas Lead" sub={lead.name} selected={g.self} onToggle={() => setG({ self: true, name: lead.name, email: lead.email, phone: lead.phone })} />
        <Radio label="Someone else" selected={!g.self} onToggle={() => { if (g.self) setG({ self: false, name: "", email: "", phone: "" }); }} />
      </RadioGroup>
      {!g.self ? <>
        <Field label="Name" value={g.name} onChange={(v) => setG({ name: v })} placeholder={PEOPLE.ren.name} />
        <Field label="Email" type="email" inputMode="email" value={g.email} onChange={(v) => setG({ email: v })} placeholder={PEOPLE.ren.email}
          error={g.email && !EMAIL.test(g.email) ? "Check the email address." : undefined} />
        <Field label="Mobile" type="tel" inputMode="tel" value={g.phone} onChange={(v) => setG({ phone: v })} placeholder={PEOPLE.ren.phone} hint="Any country, with the country code" />
        {!g.email ? <TextLink onClick={() => setG({ name: PEOPLE.ren.name, email: PEOPLE.ren.email, phone: PEOPLE.ren.phone })}>Demo: fill in Ren Notfound</TextLink> : null}
      </> : null}
      <h3>What comes back</h3>
      <p className="gx-hint">Deposits come back for every cylinder returned, and gas for sealed-full ones, less a {e.creditFeePct}% fee.</p>
      <RadioGroup label="What comes back">
        <Radio label="Refund it" sub="Gas24 pays it back after the event" selected={d.refundPref === "refund"} onToggle={() => set({ refundPref: "refund" })} />
        <Radio label="Keep it as credit" sub={`Credit at Gas24 for ${e.year + 1}`} selected={d.refundPref === "credit"} onToggle={() => set({ refundPref: "credit" })} tag={<Q code="G12" />} />
      </RadioGroup>
      <div>
        <Btn block disabled={!valid} onClick={() => step("review")}>Next</Btn>
        {reason(!valid && "Add their name, email and mobile.")}
      </div>
    </>);
  }

  /* ----- 5: review and place ----- */
  const unplaced = Math.max(0, ordered - placed);
  const blocked = !d.terms ? "Accept the gas terms first." : ordered === 0 ? "Add at least one cylinder." : overPeak ? `One visit takes your camp to ${peak} kg, over ${e.limitKg} kg.` : !fits ? "Your days place more than you ordered." : "";
  const place = () => {
    leaving.current = true;
    dispatch({ type: "PLACE_ORDER" });
    toast("Order placed. AfrikaBurn approves it next.");
    go("/camp");
  };
  const discard = () => {
    leaving.current = true;
    dispatch({ type: "DRAFT_DISCARD" });
    toast("Draft discarded.");
    go("/camp");
  };
  const edit = (k: DraftStep) => <TextLink onClick={() => step(k)}>Edit</TextLink>;
  return frame(<>
    <h2>Check your order</h2>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>Gas24 order</h3>{edit("products")}</div>
      <OrderSummary edition={e} lines={d.lines} own={d.own} credit={camp.credit} />
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>What arrives each day</h3>{edit("plan")}</div>
      <PlanTable edition={e} plan={d.plan} />
      {unplaced ? <p className="gx-hint">{unplaced} not on a day yet. They wait at the compound until you place them.</p> : null}
      <KgMeter label="Most at your camp at once" own={own} held={peak - own} limit={e.limitKg} />
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>Your own cylinders</h3>{edit("own")}</div>
      <p>{d.own.length ? d.own.map((o) => `${o.qty} × ${o.kg} kg ${o.label}`).join(", ") : "None"}</p>
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>Camp Gas Lead</h3>{edit("contact")}</div>
      <KV rows={[
        ["Name", d.gasLead.self ? `${d.gasLead.name} (you)` : d.gasLead.name],
        ["Email", d.gasLead.email],
        ["Mobile", d.gasLead.phone],
        ["What comes back", d.refundPref === "refund" ? "Refund it" : "Keep it as credit"],
      ]} />
    </Card>
    <QBox code="G21">
      <Choice label="I accept the gas terms" sub="Placeholder: the wording for the gas terms isn't written yet." selected={d.terms} onToggle={() => set({ terms: !d.terms })} />
    </QBox>
    <p>AfrikaBurn approves your order next. Then you pay Gas24 {rand(t.total)} by {e.paymentDeadline}. <Q code="AB" /></p>
    <div>
      <Btn block big disabled={!!blocked} onClick={place}>Place order</Btn>
      {reason(blocked)}
    </div>
    <Btn variant="ghost" block onClick={discard}>Discard this draft</Btn>
  </>);
}
