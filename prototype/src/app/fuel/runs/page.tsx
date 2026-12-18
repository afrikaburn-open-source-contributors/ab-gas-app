"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { EXCEPTION_LABEL, RUNS, slotOf } from "@/components/fuel.tsx";
import { Banner, Btn, Card, Chip, Dialog, Empty, Field, Q, Select, Table } from "@/components/ui.tsx";
import { shortStamp } from "@/lib/format.ts";
import { campOf, countOf, countsText, handoverFor, kgOf, planPeakKg, runOf, SLOT_LABEL, SLOT_TIME, visits } from "@/lib/model.ts";
import { withinOrder } from "@/lib/reducer.ts";
import { useParam, useStore } from "@/lib/store.tsx";
import type { Order, OrderChange, PlanRow, Slot } from "@/lib/types.ts";

const SLOTS: Slot[] = ["am", "pm"];

/** The order's plan with one visit replaced, as accepting the change would leave it. */
function withChange(o: Order, c: OrderChange): PlanRow[] {
  if (!c.day || !c.slot || !c.counts) return o.plan;
  const rest = o.plan.filter((r) => !(r.day === c.day && r.slot === c.slot));
  return countOf(c.counts) > 0 ? [...rest, { day: c.day, slot: c.slot, counts: c.counts }] : rest;
}

export default function FuelRuns() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const param = useParam("day");
  const [day, setDay] = useState(() => (e.days.includes(param) ? param : e.days.includes(state.clock.day) ? state.clock.day : e.days[0]));
  const [resolving, setResolving] = useState<string | null>(null);
  const crew = state.devices.crew.lastSync;

  const asked = state.orders.flatMap((o) => o.changes.filter((c) => c.state === "asked").map((c) => ({ o, c })));
  const ex = resolving ? state.exceptions.find((x) => x.id === resolving) : undefined;

  const problemAt = (campId: string, slot: Slot) =>
    state.exceptions.find((x) => x.campId === campId && x.at.startsWith(`${day}, `) && slotOf(x.at) === slot);

  const dayVisits = SLOTS.flatMap((slot) => visits(state, day, slot).map((v) => ({ ...v, slot })));
  const runTotals = RUNS.map((run) => {
    const on = dayVisits.filter((v) => runOf(state, day, v.slot, v.order.campId) === run);
    return { run, stops: on.length, kg: on.reduce((a, v) => a + kgOf(e, v.row.counts), 0) };
  }).filter((r) => r.stops > 0);

  return (
    <Console kind="fuel" tab="Run plan" dialog={ex ? <ResolveDialog id={ex.id} onClose={() => setResolving(null)} /> : null}>
      <Banner icon="wifioff" title={crew ? `As of the crew phone's last sync, ${crew}.` : "The crew phone hasn't synced yet."}>
        Nothing on site is live. Done, not done and problems show here once the crew syncs at the wifi box.
      </Banner>

      <div className="gx-spread" style={{ alignItems: "end" }}>
        <div style={{ minWidth: 220 }}>
          <Select label="Delivery day" value={day} onChange={setDay}
            options={e.days.map((d) => ({ value: d, label: d === state.clock.day ? `${d}, today` : d }))} />
        </div>
        <span className="gx-row">
          {runTotals.map((r) => <Chip key={r.run}>{r.run}: {r.stops} {r.stops === 1 ? "stop" : "stops"}, {r.kg} kg</Chip>)}
          <Q code="G7" text="run plan" />
        </span>
      </div>

      <div className="grid2">
        {SLOTS.map((slot) => {
          const list = visits(state, day, slot);
          return (
            <Card key={slot} className="gx-stack">
              <div className="gx-spread"><h3>{SLOT_LABEL[slot]}</h3><span className="gx-hint">{SLOT_TIME[slot]}</span></div>
              {list.length ? (
                <Table head={["Camp", "ERF", "Cylinders", "kg", "Run", "Done"]} rows={list.map(({ order, row }) => {
                  const camp = campOf(state, order.campId);
                  const h = handoverFor(state, camp.id, day, slot);
                  const problem = problemAt(camp.id, slot);
                  return {
                    key: camp.id,
                    cells: [
                      <b key="n">{camp.name}</b>,
                      camp.erf,
                      countsText(e, row.counts),
                      <span key="k" className="gx-num">{kgOf(e, row.counts)}</span>,
                      <select key="r" className="gx-input" style={{ minWidth: 96 }} aria-label={`Run for ${camp.name}, ${SLOT_LABEL[slot].toLowerCase()}`}
                        value={runOf(state, day, slot, camp.id)}
                        onChange={(ev) => { dispatch({ type: "SET_RUN", day, slot, campId: camp.id, run: ev.target.value }); toast(`${camp.name} is on ${ev.target.value}.`); }}>
                        {RUNS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>,
                      h ? <Chip key="d" tone="success">Done {shortStamp(h.at, day)}</Chip>
                        : problem ? <Chip key="d" tone="danger">Problem</Chip>
                        : <Chip key="d">Not done</Chip>,
                    ],
                  };
                })} />
              ) : <Empty>No visits planned this {SLOT_LABEL[slot].toLowerCase()}.</Empty>}
            </Card>
          );
        })}
      </div>
      <p className="gx-hint">Only orders that are approved and paid, or let through, are on the plan. Morning visits start on Run A and afternoon visits on Run B. <Q code="P" /></p>

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Changes asked after the cut-off</h3><span className="gx-row"><Q code="G8" /><Q code="RQ4" /></span></div>
        {asked.length ? (
          <Table head={["Camp", "Asked", "By", "Change", ""]} rows={asked.map(({ o, c }) => {
            const camp = campOf(state, o.campId);
            const next = withChange(o, c);
            const peak = planPeakKg(e, o.own, next);
            const reason = peak > e.limitKg ? `That takes the camp to ${peak} kg, over ${e.limitKg} kg.`
              : !withinOrder(o.lines, next) ? "That places more than the camp ordered. There are no top-ups." : null;
            return {
              key: c.id,
              cells: [
                <b key="n">{camp.name}</b>,
                <span key="a" style={{ whiteSpace: "nowrap" }}>{c.at}</span>,
                c.who,
                c.what,
                <span key="x">
                  <span className="gx-row" style={{ flexWrap: "nowrap" }}>
                    <Btn disabled={!!reason} onClick={() => { dispatch({ type: "DECIDE_CHANGE", ref: o.ref, changeId: c.id, accept: true }); toast(`Accepted. ${camp.name}'s plan is changed.`); }}>Accept</Btn>
                    <Btn variant="secondary" onClick={() => { dispatch({ type: "DECIDE_CHANGE", ref: o.ref, changeId: c.id, accept: false }); toast(`Declined. ${camp.name}'s plan stays as it was.`); }}>Decline</Btn>
                  </span>
                  {reason ? <span className="gx-btn-reason">{reason}</span> : null}
                </span>,
              ],
            };
          })} />
        ) : <Empty>No changes are waiting for you.</Empty>}
        <p className="gx-hint">Camps change the next day&apos;s numbers until {e.cutoff} the day before. After that, a change waits here for you.</p>
      </Card>

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Problems from the crew</h3><Q code="G7" text="missed stops" /></div>
        {state.exceptions.length ? (
          <Table head={["Camp", "When", "Problem", "What the crew said", ""]} rows={state.exceptions.map((x) => ({
            key: x.id,
            className: x.resolved ? undefined : "flagged",
            cells: [
              <b key="n">{campOf(state, x.campId).name}</b>,
              <span key="a" style={{ whiteSpace: "nowrap" }}>{x.at}</span>,
              EXCEPTION_LABEL[x.kind],
              x.note,
              x.resolved
                ? <span key="r" className="gx-stack" style={{ gap: 2 }}><Chip tone="success">Resolved</Chip><span className="gx-hint">{x.resolved}</span></span>
                : <Btn key="r" variant="secondary" onClick={() => setResolving(x.id)}>Resolve</Btn>,
            ],
          }))} />
        ) : <Empty>No problems reported.</Empty>}
        <p className="gx-hint">A missed stop doesn&apos;t move on by itself. Fuel Management agrees a new day with the camp and reschedules it.</p>
      </Card>
    </Console>
  );
}

function ResolveDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const [note, setNote] = useState("");
  const x = state.exceptions.find((y) => y.id === id);
  if (!x) return null;
  const camp = campOf(state, x.campId);
  return (
    <Dialog title={`Resolve the problem at ${camp.name}`} onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn disabled={!note.trim()} onClick={() => { dispatch({ type: "RESOLVE_EXCEPTION", id: x.id, note: note.trim() }); onClose(); toast(`Resolved the problem at ${camp.name}.`); }}>Resolve</Btn>
    </>}>
      <p><b>{EXCEPTION_LABEL[x.kind]}</b>, {x.at}. {x.note}</p>
      <Field label="What did you do?" multiline value={note} onChange={setNote}
        placeholder="For example: agreed a new delivery with the camp for Wednesday morning."
        hint="If a stop was missed, say when it's rescheduled. It doesn't move on by itself." />
    </Dialog>
  );
}
