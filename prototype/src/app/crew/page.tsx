"use client";

import { SiteApp } from "@/components/frames.tsx";
import { handoverWaiting, QueueList } from "@/components/onsite.tsx";
import { Card, Chip, Code, Empty, Q } from "@/components/ui.tsx";
import { plural } from "@/lib/format.ts";
import { atCompound, campOf, countsText, handoverFor, onSite, placeText, runOf, SLOT_LABEL, SLOT_TIME, tagText, visits } from "@/lib/model.ts";
import { withQueue } from "@/lib/reducer.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Counts, Cylinder, Order, PlanRow, ProductId, Slot, State } from "@/lib/types.ts";

interface Stop {
  order: Order;
  row: PlanRow;
  slot: Slot;
  /** Cylinders to take from the compound for this stop, by tag. */
  load: Cylinder[];
  short: number;
}

/** Tags to load for each stop not yet handed over, without listing one cylinder twice in a day. */
function stopsToday(s: State, day: string): Stop[] {
  const taken = new Set<string>();
  const out: Stop[] = [];
  for (const slot of ["am", "pm"] as Slot[]) {
    for (const { order, row } of visits(s, day, slot)) {
      const done = !!handoverFor(s, order.campId, day, slot);
      const load: Cylinder[] = [];
      let short = 0;
      if (!done) {
        for (const [id, n] of Object.entries(row.counts) as [ProductId, number | undefined][]) {
          const free = atCompound(s, order.campId, id).filter((c) => !taken.has(c.id)).slice(0, n ?? 0);
          free.forEach((c) => taken.add(c.id));
          load.push(...free);
          short += (n ?? 0) - free.length;
        }
      }
      out.push({ order, row, slot, load, short });
    }
  }
  return out;
}

function loadCounts(stops: Stop[]): Counts {
  const c: Counts = {};
  for (const st of stops) for (const cyl of st.load) c[cyl.product] = (c[cyl.product] ?? 0) + 1;
  return c;
}

export default function CrewRuns() {
  const { state } = useStore();
  const go = useGo();
  const s = withQueue(state, "crew");
  const e = s.edition;
  const today = s.clock.day;
  const active = s.phase === "operations" || s.phase === "settling";
  const stops = active ? stopsToday(s, today) : [];

  const runs = new Map<string, Stop[]>();
  for (const st of stops) {
    const name = runOf(s, today, st.slot, st.order.campId);
    runs.set(name, [...(runs.get(name) ?? []), st]);
  }
  const names = [...runs.keys()].sort();

  const finalDay = active && !stops.length && today === e.finalCollection;
  const finalCamps = finalDay ? s.camps.filter((c) => onSite(s, c.id).length > 0 || handoverFor(s, c.id, today, "am")) : [];

  return (
    <SiteApp device="crew" title="Today's runs">
      <div className="gx-spread"><h1>{today}</h1><span className="gx-hint">Jabu, Fuel Management crew</span></div>

      {!active ? (
        <Empty>No runs. Deliveries start {e.firstDelivery}, once Gas24&apos;s load is at the compound.</Empty>
      ) : finalDay ? (
        <section className="gx-stack" aria-labelledby="final">
          <h2 id="final">Final collection</h2>
          <p>No deliveries today. Collect every Gas24 cylinder still at a camp and note whether each is sealed full, part used or empty.</p>
          {finalCamps.length ? finalCamps.map((c) => {
            const out = onSite(s, c.id);
            const done = handoverFor(s, c.id, today, "am");
            return (
              <Card key={c.id} onClick={() => go(`/crew/stop?camp=${c.id}&slot=am`)}>
                <div className="gx-spread"><b>{c.name}</b>{done ? <Chip tone="success">Done</Chip> : <Chip tone="warning">To do</Chip>}</div>
                <span className="gx-hint">{placeText(c)} · {done && !out.length ? "Everything collected" : `${plural(out.length, "cylinder")} still at camp`}</span>
                {out.length ? <span className="gx-row" style={{ gap: 6 }}>{out.map((x) => <Code key={x.id} code={tagText(c, x)} />)}</span> : null}
              </Card>
            );
          }) : <Empty>Every cylinder is back at the compound.</Empty>}
        </section>
      ) : !stops.length ? (
        <Empty>No visits planned for today.</Empty>
      ) : names.map((name) => {
        const list = runs.get(name)!;
        const toLoad = list.filter((st) => st.load.length || st.short);
        const id = `run-${name.replace(/\W+/g, "-")}`;
        return (
          <section key={name} className="gx-stack" aria-labelledby={id}>
            <h2 id={id}>{name}</h2>
            <Card className="gx-stack">
              <div className="gx-spread"><h3>Load at the compound</h3><span className="gx-hint">{countsText(e, loadCounts(list))}</span></div>
              {toLoad.length ? toLoad.map((st) => (
                <div key={`${st.order.campId}-${st.slot}`} className="gx-stack" style={{ gap: 4 }}>
                  <b>{campOf(s, st.order.campId).name}</b>
                  <span className="gx-row" style={{ gap: 6 }}>{st.load.map((c) => <Code key={c.id} code={tagText(campOf(s, c.campId), c)} />)}</span>
                  {st.short ? <span className="gx-error">{plural(st.short, "cylinder")} short at the compound. Tell Fuel Management.</span> : null}
                </div>
              )) : <p className="muted">Nothing left to load for this run.</p>}
              <p className="gx-hint">Tags have no QR code: find and tick each cylinder by its tag number. <Q code="RQ5" /></p>
            </Card>
            {list.map((st) => {
              const camp = campOf(s, st.order.campId);
              const done = handoverFor(s, camp.id, today, st.slot);
              const waiting = handoverWaiting(state, camp.id, today, st.slot);
              const problem = s.exceptions.some((x) => x.campId === camp.id && !x.resolved && x.at.startsWith(today));
              return (
                <Card key={`${camp.id}-${st.slot}`} onClick={() => go(`/crew/stop?camp=${camp.id}&slot=${st.slot}`)}
                  style={done ? { opacity: 0.75 } : { border: "2px solid var(--primary)" }}>
                  <div className="gx-spread">
                    <b>{camp.name}</b>
                    <span className="gx-row" style={{ gap: 6 }}>
                      {problem ? <Chip tone="danger">Problem reported</Chip> : null}
                      {done ? <Chip tone={waiting ? "warning" : "success"}>{waiting ? "Done, waiting to send" : "Done"}</Chip> : <Chip tone="outline">To do</Chip>}
                    </span>
                  </div>
                  <span className="gx-hint">{placeText(camp)} · {SLOT_LABEL[st.slot]}, {SLOT_TIME[st.slot]}</span>
                  <span>Deliver {countsText(e, st.row.counts)}, collect the empties</span>
                </Card>
              );
            })}
          </section>
        );
      })}

      <section className="gx-stack" aria-labelledby="crew-queue">
        <h3 id="crew-queue">Waiting on this phone</h3>
        <QueueList state={state} device="crew" />
        <p className="gx-hint">There&apos;s no signal at the compound or the camps. This phone keeps every handover and sends it at the wifi box (decision 023). <Q code="G15" /></p>
      </section>
    </SiteApp>
  );
}
