"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { CountsEditor, KgMeter, PlanTable } from "@/components/gas.tsx";
import { Alt, Banner, Btn, Card, Chip, Code, Empty, Q, Select, TextLink } from "@/components/ui.tsx";
import { hhmm } from "@/lib/format.ts";
import { campOf, changeOpen, countOf, countsText, kgOf, orderFor, ownKg, planCounts, planPeakKg, SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import { withinOrder } from "@/lib/reducer.ts";
import { useStore } from "@/lib/store.tsx";
import type { Counts, Edition, OrderChange, PlanRow, ProductId, Slot } from "@/lib/types.ts";

function clean(c: Counts): Counts {
  const out: Counts = {};
  for (const [id, n] of Object.entries(c)) if ((n ?? 0) > 0) out[id as ProductId] = n;
  return out;
}

function same(e: Edition, a: Counts, b: Counts): boolean {
  return e.products.every((p) => (a[p.id] ?? 0) === (b[p.id] ?? 0));
}

function upsert(plan: PlanRow[], day: string, slot: Slot, counts: Counts): PlanRow[] {
  const rest = plan.filter((r) => !(r.day === day && r.slot === slot));
  const c = clean(counts);
  return countOf(c) > 0 ? [...rest, { day, slot, counts: c }] : rest;
}

/** Each stepper stops at what's left of the order, and before the visit with the camp's own
 *  cylinders would pass the limit (decisions 015, 019). */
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

const CHANGE_CHIP: Record<OrderChange["state"], [string, string]> = {
  made: ["Made", "success"],
  asked: ["Waiting for Fuel Management", "warning"],
  accepted: ["Accepted", "success"],
  declined: ["Declined", "danger"],
};

export default function CampPlan() {
  const { state, dispatch, toast } = useStore();
  const camp = campOf(state, state.activeCampId);
  const e = state.edition;
  const o = orderFor(state, camp.id);
  const [pick, setPick] = useState<{ day: string; slot: Slot }>({ day: "", slot: "am" });
  const [edit, setEdit] = useState<Counts | null>(null);

  if (!o) {
    return (
      <PhoneApp title="Your days" tab="plan">
        <Empty>You haven&apos;t ordered gas yet, so there are no days to plan.</Empty>
        {state.phase === "ordering" ? <Btn block href="/camp/order">Order gas</Btn> : null}
      </PhoneApp>
    );
  }

  const ops = state.phase === "operations";
  const ended = state.phase === "settling" || state.phase === "closed";
  const today = e.days.indexOf(state.clock.day);
  const locked = (day: string) => ended || (ops && today >= 0 && e.days.indexOf(day) <= today);
  const openDays = e.days.filter((day) => !locked(day));
  const day = pick.day && !locked(pick.day) ? pick.day : openDays[0];
  const slot = pick.slot;
  const choose = (next: { day: string; slot: Slot }) => { setPick(next); setEdit(null); };

  const own = ownKg(o.own);
  const ordered = countOf(o.lines);
  const placed = countOf(planCounts(o.plan));
  const shown = e.products.filter((p) => (o.lines[p.id] ?? 0) > 0).map((p) => p.id);
  const lead = state.people[camp.leadId];
  const waiting = state.devices.gaslead.queue.filter((q) => q.apply.kind === "change" && q.apply.ref === o.ref).length;

  const editor = () => {
    if (!day) return null;
    const saved = o.plan.find((r) => r.day === day && r.slot === slot)?.counts ?? {};
    const counts = edit ?? saved;
    const others = planCounts(o.plan.filter((r) => !(r.day === day && r.slot === slot)));
    const { max, capped } = visitMax(e, o.lines, others, counts, own);
    const next = upsert(o.plan, day, slot, counts);
    const peak = planPeakKg(e, o.own, next);
    const over = peak > e.limitKg;
    const fits = withinOrder(o.lines, next);
    const dirty = !same(e, counts, saved);
    const request = ops && !changeOpen(state, day);
    const asked = o.changes.filter((c) => c.state === "asked" && c.day === day && c.slot === slot);
    const blocked = !dirty ? "" : over ? `This takes your camp to ${peak} kg at once, over ${e.limitKg} kg.` : !fits ? "That's more than you ordered. There are no top-ups." : "";
    const save = () => {
      dispatch({ type: "CHANGE_PLAN", ref: o.ref, day, slot, counts: clean(counts), who: lead.name });
      setEdit(null);
      toast(request ? "Sent to Fuel Management. They accept or decline it." : `Saved. ${day}, ${SLOT_LABEL[slot].toLowerCase()}: ${countsText(e, clean(counts))}.`);
    };
    return (
      <Card className="gx-stack">
        <h3>Change a visit</h3>
        <Select label="Day" value={day} onChange={(v) => choose({ day: v, slot })}
          options={openDays.map((x) => ({ value: x, label: ops && !changeOpen(state, x) ? `${x}, after the cut-off` : x }))} />
        <span className="gx-label">Time <Q code="G7" /></span>
        <Alt value={slot} onChange={(s) => choose({ day, slot: s })} options={[["am", "Morning"], ["pm", "Afternoon"]]} />
        <p className="gx-hint">{SLOT_LABEL[slot]}, {SLOT_TIME[slot]}.</p>
        {request ? (
          <Banner tone="warning" title="This goes to Fuel Management." icon="clock">
            It&apos;s past {e.cutoff} the day before, so your change is a request. Fuel Management accepts or declines it. <Q code="G7" />
          </Banner>
        ) : null}
        {asked.length ? <p className="gx-hint">You already asked for this visit: {asked.map((c) => c.what).join("; ")}. Fuel Management hasn&apos;t decided yet.</p> : null}
        <CountsEditor edition={e} show={shown} counts={counts} max={max} onChange={(c) => setEdit(c)} />
        {capped ? <p className="gx-hint">Some + buttons are off: more on this visit would take your camp over {e.limitKg} kg, or past what you ordered.</p> : null}
        <KgMeter label="Most at your camp at once" own={own} held={peak - own} limit={e.limitKg}>
          <span className="gx-hint">If you hand back each visit&apos;s cylinders on the next visit. <Q code="P" /></span>
        </KgMeter>
        <div>
          <Btn block disabled={!dirty || !!blocked} onClick={save}>{request ? "Ask Fuel Management" : "Save change"}</Btn>
          {blocked ? <span className="gx-btn-reason">{blocked}</span> : !dirty ? <span className="gx-btn-reason">Change a number to save.</span> : null}
        </div>
        {dirty ? <TextLink onClick={() => setEdit(null)}>Undo</TextLink> : null}
      </Card>
    );
  };

  return (
    <PhoneApp title="Your days" tab="plan">
      <div className="gx-spread"><h1>What arrives each day</h1><Code code={o.ref} /></div>

      {ended ? <Banner title="Deliveries have ended.">Your days can&apos;t change now.</Banner> : null}
      {ops ? (
        <p>
          It&apos;s {state.clock.day}, {hhmm(state.clock.minutes)}. Days up to today are locked. Changes to tomorrow close at {e.cutoff} today; after that, Fuel Management decides. <Q code="G7" />
        </p>
      ) : null}
      {!ops && !ended ? <p>Before the event, changes apply at once. You can move cylinders between days, but not order more. <Q code="RQ4" /></p> : null}
      {waiting ? (
        <Banner title={`${o.gasLead.name}'s phone has ${waiting} ${waiting === 1 ? "change" : "changes"} waiting to send.`} icon="wifioff">
          You&apos;ll see {waiting === 1 ? "it" : "them"} here once that phone reaches the wifi box.
        </Banner>
      ) : null}

      <Card className="gx-stack">
        <PlanTable edition={e} plan={o.plan} locked={(r) => locked(r.day)} picked={day ? `${day}|${slot}` : undefined}
          over={e.limitKg - own} onPick={ended ? undefined : (d, s) => choose({ day: d, slot: s })} />
        <p className="gx-hint">
          {placed} of {ordered} cylinders are on a day.{" "}
          {ordered > placed ? `${ordered - placed} wait at the compound until you place them.` : null}
          {ops ? " Locked days have no link." : null}
        </p>
      </Card>

      {!ended && day ? editor() : null}
      {!ended && !day ? <Banner title="No days left to change." /> : null}

      <Card className="gx-stack">
        <h3>Changes</h3>
        {o.changes.length ? (
          <ul className="gx-stack" style={{ listStyle: "none", margin: 0, padding: 0, gap: 8 }}>
            {o.changes.map((c) => (
              <li key={c.id} className="gx-spread" style={{ alignItems: "flex-start", gap: 8 }}>
                <span>{c.what}<br /><span className="gx-hint">{c.who}, {c.at}</span></span>
                <Chip tone={CHANGE_CHIP[c.state][1]}>{CHANGE_CHIP[c.state][0]}</Chip>
              </li>
            ))}
          </ul>
        ) : <p className="gx-hint">No changes yet.</p>}
      </Card>
    </PhoneApp>
  );
}
