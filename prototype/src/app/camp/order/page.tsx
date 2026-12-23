"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { CountsEditor, OrderSummary, PlanTable, UseSummary } from "@/components/gas.tsx";
import { Alt, Banner, Btn, Card, Choice, Code, Empty, Field, KV, Photo, Q, QBox, Radio, RadioGroup, Select, Signpost, Stat, Steps, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, countOf, countsText, kgOf, orderFor, orderTotals, autoApproved, planCounts, safetyGaps, SLOT_LABEL, SLOT_TIME, USE_LABEL } from "@/lib/model.ts";
import { withinOrder } from "@/lib/reducer.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Counts, Draft, DraftStep, Edition, GasUse, PlanRow, ProductId, Slot } from "@/lib/types.ts";

const STEPS: [DraftStep, string][] = [
  ["products", "What you need"],
  ["use", "What it's for"],
  ["plan", "What arrives each day"],
  ["contact", "Camp Gas Lead"],
  ["review", "Check and place"],
];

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

/** How far each stepper of one visit can go: no more than is left of the order (decision 015). */
function visitMax(e: Edition, lines: Counts, others: Counts): Counts {
  return Object.fromEntries(e.products.map((p) => [p.id, Math.max(0, (lines[p.id] ?? 0) - (others[p.id] ?? 0))]));
}

const USES: [GasUse, string][] = [
  ["kitchen", "Approved automatically if it's all for a kitchen"],
  ["water", "Showers or washing up"],
  ["flame", "Needs a gas safety plan, and AfrikaBurn checks in with you"],
  ["other", "Tell us what"],
];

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
        <Signpost id="order-changes" />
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
  const ordered = countOf(d.lines);
  const placed = countOf(planCounts(d.plan));
  const flame = d.uses.includes("flame");
  const gaps = flame ? safetyGaps(d.safety) : [];
  const useBlocked = !d.uses.length ? "Pick at least one use." : d.uses.includes("other") && !d.useNote.trim() ? "Say what else it's for." : gaps.length ? `Finish the safety plan: ${gaps.join(", ")}.` : "";
  const auto = autoApproved(d.uses);
  const fits = withinOrder(d.lines, d.plan);
  const t = orderTotals(e, d.lines);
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
      <p className="gx-hint">Order as much as you need. It waits at the compound, and you choose what arrives each day in step 3. No more than 100 kg may be stored together at your camp: Fuel Management&apos;s gas team helps you space it out. <Q code="G6" /></p>
      <div>
        <Btn block disabled={ordered === 0} onClick={() => step("use")}>Next</Btn>
        {reason(ordered === 0 && "Add at least one cylinder.")}
      </div>
      <p className="gx-hint">Your draft is saved after every step, so you can leave and come back.</p>
    </>);
  }

  /* ----- 2: what the gas is for ----- */
  if (d.step === "use") {
    const toggle = (u: GasUse) => set({ uses: d.uses.includes(u) ? d.uses.filter((x) => x !== u) : [...USES.map(([x]) => x).filter((x) => x === u || d.uses.includes(x))] });
    const setP = (patch: Partial<Draft["safety"]>) => set({ safety: { ...d.safety, ...patch } });
    return frame(<>
      <h2>What is the gas for?</h2>
      <p>Pick everything that applies. AfrikaBurn uses it to approve your order. <Q code="AB" /></p>
      {USES.map(([u, sub]) => <Choice key={u} label={USE_LABEL[u]} sub={sub} selected={d.uses.includes(u)} onToggle={() => toggle(u)} />)}
      {d.uses.includes("other") ? <Field label="What else is it for?" value={d.useNote} onChange={(v) => set({ useNote: v })} placeholder="For example, heaters in the chill tent" /> : null}
      <Signpost id="order-uses" />
      {flame ? (
        <Card className="gx-stack">
          <h3>Your gas safety plan</h3>
          <p className="gx-hint">Only for flame effects. AfrikaBurn reads it with your order. A fire safety officer still signs off each effect at the event before you use it.</p>
          <Field label="Describe your gas system" multiline value={d.safety.system} onChange={(v) => setP({ system: v })} placeholder="What it feeds, and how the gas gets there" />
          <Field label="How are the cylinders protected and kept safe from tampering?" multiline value={d.safety.protection} onChange={(v) => setP({ protection: v })} placeholder="Cages, distance from people, who watches them" />
          <Field label="Gas-rated equipment you use" multiline value={d.safety.equipment} onChange={(v) => setP({ equipment: v })} placeholder="Regulators, hoses and valves" />
          <div className="gx-stack" style={{ gap: 8 }}>
            <span className="gx-label">Photos, drawings and layout</span>
            <div className="gx-photos">
              <Photo label={d.safety.photos ? `${d.safety.photos} ${d.safety.photos === 1 ? "photo" : "photos"}` : "Photos"} has={d.safety.photos > 0} req onToggle={() => setP({ photos: (d.safety.photos + 1) % 4 })} />
              <Photo label={d.safety.drawings ? `${d.safety.drawings} ${d.safety.drawings === 1 ? "drawing" : "drawings"}` : "Drawings"} has={d.safety.drawings > 0} req onToggle={() => setP({ drawings: (d.safety.drawings + 1) % 4 })} />
              <Photo label="Layout" has={d.safety.schematic} req onToggle={() => setP({ schematic: !d.safety.schematic })} />
            </div>
            <span className="gx-hint">Tap to add. In this demo nothing uploads.</span>
          </div>
          <TextLink onClick={() => setP({
            system: "Two flame poofers on the roof, each fed from a propane cylinder through a regulator and a solenoid valve.",
            protection: "Cylinders stand upright in a locked, ventilated cage. One crew member watches them whenever they are open.",
            equipment: "Regulators, hoses and solenoid valves rated for propane.", photos: 2, drawings: 1, schematic: true,
          })}>Demo: fill in a plan</TextLink>
          <Signpost id="plan-late" />
        </Card>
      ) : null}
      <Signpost id="order-flame" />
      <div>
        <Btn block disabled={!!useBlocked} onClick={() => step("plan")}>Next</Btn>
        {reason(useBlocked)}
      </div>
    </>);
  }

  /* ----- 3: the day plan ----- */
  if (d.step === "plan") {
    const row = d.plan.find((r) => r.day === pick.day && r.slot === pick.slot)?.counts ?? {};
    const others = planCounts(d.plan.filter((r) => !(r.day === pick.day && r.slot === pick.slot)));
    const max = visitMax(e, d.lines, others);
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
      </Card>
      <Card className="gx-stack">
        <h3>Your days</h3>
        <PlanTable edition={e} plan={d.plan} picked={`${pick.day}|${pick.slot}`} onPick={(day, slot) => setPick({ day, slot })} />
        <p className="gx-hint">
          {placed} of {ordered} cylinders are on a day.{" "}
          {left > 0 ? `${left} not on a day yet. That's fine: they wait at the compound until you place them.` : null}
        </p>
      </Card>
      <p className="gx-hint">You can change these numbers later, until {e.cutoff} the day before. After that, Fuel Management decides. <Q code="G7" /></p>
      <div>
        <Btn block disabled={!fits} onClick={() => step("contact")}>Next</Btn>
        {reason(!fits && "Your days place more cylinders than you ordered.")}
      </div>
    </>);
  }

  /* ----- 4: Camp Gas Lead ----- */
  if (d.step === "contact") {
    const g = d.gasLead;
    const setG = (patch: Partial<Draft["gasLead"]>) => set({ gasLead: { ...g, ...patch } });
    const valid = g.self || (!!g.name.trim() && EMAIL.test(g.email) && !!g.phone.trim());
    return frame(<>
      <h2>Who looks after the gas on site?</h2>
      <p className="muted">The Camp Gas Lead meets the crew at each visit, signs for what changes hands on the crew&apos;s phone or tablet, and can change tomorrow&apos;s numbers from the wifi box.</p>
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
      <Card className="gx-stack">
        <h3>What comes back</h3>
        <p className="gx-hint">After the event Gas24 refunds your deposit for every cylinder returned, and the gas in any unused, sealed one, less a handling fee and transport. It goes back the way you paid. Nothing carries over to next year. <Q code="G12" /> <Q code="G17" /></p>
      </Card>
      <div>
        <Btn block disabled={!valid} onClick={() => step("review")}>Next</Btn>
        {reason(!valid && "Add their name, email and mobile.")}
      </div>
    </>);
  }

  /* ----- 5: review and place ----- */
  const unplaced = Math.max(0, ordered - placed);
  const blocked = !d.terms ? "Accept the gas terms first." : ordered === 0 ? "Add at least one cylinder." : useBlocked ? useBlocked : !fits ? "Your days place more than you ordered." : "";
  const place = () => {
    leaving.current = true;
    dispatch({ type: "PLACE_ORDER" });
    toast(auto ? "Order placed and approved. You can pay Gas24 now." : "Order placed. AfrikaBurn approves it next.");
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
      <OrderSummary edition={e} lines={d.lines} />
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>What arrives each day</h3>{edit("plan")}</div>
      <PlanTable edition={e} plan={d.plan} />
      {unplaced ? <p className="gx-hint">{unplaced} not on a day yet. They wait at the compound until you place them.</p> : null}
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>What it&apos;s for</h3>{edit("use")}</div>
      <UseSummary o={{ uses: d.uses, useNote: d.useNote, safety: flame ? d.safety : undefined }} />
    </Card>
    <Card className="gx-stack">
      <div className="gx-spread"><h3>Camp Gas Lead</h3>{edit("contact")}</div>
      <KV rows={[
        ["Name", d.gasLead.self ? `${d.gasLead.name} (you)` : d.gasLead.name],
        ["Email", d.gasLead.email],
        ["Mobile", d.gasLead.phone],
      ]} />
    </Card>
    <QBox code="G21">
      <Choice label="I accept the gas terms" sub="Placeholder: the wording for the gas terms isn't written yet." selected={d.terms} onToggle={() => set({ terms: !d.terms })} />
    </QBox>
    <p>{auto ? "Kitchen gas is approved automatically, so you can pay straight away." : "AfrikaBurn approves your order next, then you can pay."} Pay Gas24 {rand(t.total)} by {e.paymentDeadline}. <Q code="AB" /></p>
    <div>
      <Btn block big disabled={!!blocked} onClick={place}>Place order</Btn>
      {reason(blocked)}
    </div>
    <Btn variant="ghost" block onClick={discard}>Discard this draft</Btn>
  </>);
}
