"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { Stepper } from "@/components/gas.tsx";
import { GASLEAD_CAMP, HandoverCard, QueueList, TagList } from "@/components/onsite.tsx";
import { Banner, Btn, Card, Chip, Empty, Q, Select, Signpost } from "@/components/ui.tsx";
import { shortStamp, toMinutes } from "@/lib/format.ts";
import { addCounts, campOf, changeOpen, countOf, countsText, handoverFor, heldKg, kgOf, onSite, orderFor, planCounts, planRow, SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import { withinOrder, withQueue } from "@/lib/reducer.ts";
import { useStore } from "@/lib/store.tsx";
import type { Counts, PlanRow, ProductId, Slot } from "@/lib/types.ts";

const SLOTS: Slot[] = ["am", "pm"];

function sameCounts(a: Counts, b: Counts): boolean {
  return (Object.keys({ ...a, ...b }) as ProductId[]).every((id) => (a[id] ?? 0) === (b[id] ?? 0));
}

function withRow(plan: PlanRow[], day: string, slot: Slot, counts: Counts): PlanRow[] {
  const rest = plan.filter((r) => !(r.day === day && r.slot === slot));
  return countOf(counts) > 0 ? [...rest, { day, slot, counts }] : rest;
}

export default function GasLeadHome() {
  const { state, dispatch, toast } = useStore();
  const s = withQueue(state, "gaslead");
  const e = s.edition;
  const camp = campOf(s, GASLEAD_CAMP);
  const o = orderFor(s, camp.id);
  const dev = state.devices.gaslead;
  const today = s.clock.day;
  const todayIdx = e.days.indexOf(today);
  const tomorrow = todayIdx >= 0 ? e.days[todayIdx + 1] : undefined;

  const later = s.phase === "operations" || s.phase === "locked" ? (todayIdx >= 0 ? e.days.slice(todayIdx + 1) : e.days) : [];
  const firstDay = later[0] ?? "";
  const defaultKey = o && firstDay ? `${firstDay}|${o.plan.some((r) => r.day === firstDay && r.slot === "am") || !o.plan.some((r) => r.day === firstDay) ? "am" : "pm"}` : "";
  const [picked, setPicked] = useState("");
  const [draft, setDraft] = useState<Counts | null>(null);

  if (!o) {
    return (
      <SiteApp device="gaslead" title="Camp 404 gas">
        <Empty>Camp 404 hasn&apos;t ordered gas yet. Alice orders it in the app before the event.</Empty>
      </SiteApp>
    );
  }

  const asOf = dev.lastSync ? `As of ${shortStamp(dev.lastSync, today)}` : "Not synced yet";
  const key = later.length && picked && later.includes(picked.split("|")[0]) ? picked : defaultKey;
  const [day, slotRaw] = key.split("|");
  const slot: Slot = slotRaw === "pm" ? "pm" : "am";
  const current = day ? planRow(o, day, slot)?.counts ?? {} : {};
  const counts = draft ?? current;
  const rest = o.plan.filter((r) => !(r.day === day && r.slot === slot));
  const left = addCounts(o.lines, planCounts(rest), -1);
  const next = withRow(o.plan, day, slot, counts);
  const within = withinOrder(o.lines, next);
  const changed = !!day && !sameCounts(counts, current);
  const open = !!day && changeOpen(s, day);
  const shown = e.products.filter((p) => (o.lines[p.id] ?? 0) > 0);
  const pastCutoff = s.clock.minutes >= toMinutes(e.cutoff);
  const asked = o.changes.filter((c) => c.state === "asked");

  const reason = !changed ? "Change a number to save." : !within ? "That's more than is left of your order. There are no top-ups on site." : "";

  const save = () => {
    dispatch({ type: "GASLEAD_CHANGE", ref: o.ref, day, slot, counts });
    setDraft(null);
    toast(dev.online
      ? open ? "Sent. Fuel Management has your new numbers." : "Sent. Fuel Management decides, as it's past the cut-off."
      : "Saved on this phone. It sends when you reach the wifi box.");
  };

  const here = onSite(s, camp.id);
  const past = s.handovers.filter((h) => h.campId === camp.id).slice().reverse();

  const visitDays = [today, tomorrow].filter((d): d is string => !!d && e.days.includes(d));

  return (
    <SiteApp device="gaslead" title="Camp 404 gas">
      <div className="gx-spread"><h1>{camp.name}</h1><span className="gx-hint">Ren Notfound, Camp Gas Lead</span></div>

      <Card className="gx-stack">
        <h3>At your camp now</h3>
        <p><b>{here.length} Gas24 {here.length === 1 ? "cylinder" : "cylinders"}, {heldKg(s, camp.id)} kg</b></p>
        <TagList s={s} ids={here.map((c) => c.id)} none="None" />
        <p className="gx-asof">{asOf}. This phone only knows what it last synced at the wifi box.</p>
        <p className="gx-hint">Keep no more than 100 kg together. Fuel Management&apos;s gas team shows you where to put the rest. <Q code="G6" /></p>
      </Card>

      {visitDays.length ? visitDays.map((d) => (
        <Card key={d} className="gx-stack">
          <h3>{d === today ? "Today" : "Tomorrow"}, {d}</h3>
          {SLOTS.filter((sl) => planRow(o, d, sl) || handoverFor(s, camp.id, d, sl)).length === 0 ? <p className="muted">No visit planned.</p> : null}
          {SLOTS.map((sl) => {
            const r = planRow(o, d, sl);
            const h = handoverFor(s, camp.id, d, sl);
            if (!r && !h) return null;
            return (
              <div key={sl} className="gx-stack" style={{ gap: 4 }}>
                <div className="gx-spread"><b>{SLOT_LABEL[sl]}, {SLOT_TIME[sl]}</b>{h ? <Chip tone="success">Handed over</Chip> : <Chip tone="outline">To come</Chip>}</div>
                <span>{r ? `${countsText(e, r.counts)}, ${kgOf(e, r.counts)} kg` : "Collection only"}</span>
                {h ? <span className="gx-row" style={{ gap: 6 }}><span className="gx-hint">Delivered</span><TagList s={s} ids={h.delivered} none="Nothing" /></span> : null}
                {h ? <span className="gx-row" style={{ gap: 6 }}><span className="gx-hint">Collected</span><TagList s={s} ids={h.collected.map((x) => x.id)} none="Nothing" /></span> : null}
              </div>
            );
          })}
        </Card>
      )) : (
        <Banner title={s.phase === "settling" || s.phase === "closed" ? "Deliveries are over." : `Deliveries start ${e.firstDelivery}.`}>
          {s.phase === "settling" ? "Hand any cylinders still at your camp to the crew, or return them to Gas24 for the deposit." : null}
        </Banner>
      )}

      {later.length ? (
        <Card className="gx-stack">
          <h3>Change a day&apos;s numbers</h3>
          <Select label="Visit" value={key}
            options={later.flatMap((d) => SLOTS.map((sl) => {
              const r = planRow(o, d, sl);
              return { value: `${d}|${sl}`, label: `${d}, ${SLOT_LABEL[sl].toLowerCase()}${r ? `: ${countsText(e, r.counts)}` : ""}` };
            }))}
            onChange={(v) => { setPicked(v); setDraft(null); }} />
          {shown.map((p) => {
            const max = Math.max(0, left[p.id] ?? 0);
            return (
              <div key={p.id} className="gx-spread">
                <span><b>{p.label}</b><br /><span className="gx-hint">{max - (counts[p.id] ?? 0)} of your order not on any day yet</span></span>
                <Stepper label={p.label} value={counts[p.id] ?? 0} max={max} onChange={(n) => setDraft({ ...counts, [p.id]: n })} />
              </div>
            );
          })}
          {changed && !open ? (
            <Banner tone="warning" title={`It's past the ${e.cutoff} cut-off for ${day}.`}>Fuel Management decides this change once it reaches them. <Q code="G7" /></Banner>
          ) : null}
          <div>
            <Btn block big disabled={!!reason} onClick={save}>{dev.online ? "Send change" : "Save change on this phone"}</Btn>
            {reason ? <span className="gx-btn-reason">{reason}</span> : null}
          </div>
          <p className="gx-hint">
            Changes wait on this phone until you reach the wifi box. Each day&apos;s numbers close at {e.cutoff} the day before
            {tomorrow && pastCutoff ? `, so ${tomorrow} has closed` : ""}: after that, Fuel Management decides. There are no top-ups, so you can only move what you ordered between days. <Q code="G8" /> <Q code="G7" />
          </p>
          <Signpost id="camp-numbers" at="parent" />
        </Card>
      ) : null}

      {asked.length ? (
        <Card className="gx-stack">
          <h3>Waiting for Fuel Management</h3>
          {asked.map((c) => <div key={c.id}><b>{c.what}</b><br /><span className="gx-hint">Asked by {c.who}, {shortStamp(c.at, today)}</span></div>)}
        </Card>
      ) : null}

      <section className="gx-stack" aria-labelledby="queued">
        <h3 id="queued">Waiting on this phone</h3>
        <QueueList state={state} device="gaslead" />
      </section>

      <section className="gx-stack" aria-labelledby="past">
        <h3 id="past">What was signed for</h3>
        <p className="gx-hint">You sign on the crew&apos;s phone or tablet when they reach your camp, never on this phone. A handover shows here once the crew&apos;s phone has synced. <Q code="RQ3" /></p>
        {past.length ? past.map((h) => <HandoverCard key={h.id} s={s} h={h} />) : <Empty>No handovers yet.</Empty>}
      </section>
      <Signpost id="camp-missed" />

      <Banner tone="danger" icon="alert" title="Gas leak?">Turn off the valve, move people away, and go to the emergency point or Rangers. <Q code="P" /></Banner>
      <Signpost id="camp-leak" />
    </SiteApp>
  );
}
