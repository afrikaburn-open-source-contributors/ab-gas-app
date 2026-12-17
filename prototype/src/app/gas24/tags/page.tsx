"use client";

import { Console } from "@/components/frames.tsx";
import { ApprovalChip, PayChip } from "@/components/gas.tsx";
import { Gas24Note, notClearedReason, tagFile } from "@/components/supplier.tsx";
import { Banner, Btn, Card, Chip, Code, Empty, Icon, Q, Table, Timeline } from "@/components/ui.tsx";
import { campOf, countOf, isPaid, kgOf, product } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Counts } from "@/lib/types.ts";

export default function Gas24Tags() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const orders = state.orders.filter((o) => o.approval !== "declined");
  const untagged = orders.filter((o) => !o.tagsPrinted);

  // What the load carries: every tagged cylinder still at Gas24.
  const tagged = state.cylinders.filter((c) => c.state === "tagged");
  const ready: Counts = {};
  for (const c of tagged) ready[c.product] = (ready[c.product] ?? 0) + 1;
  const load = state.load;
  const shownCounts = load ? load.counts : ready;

  const sendReason = load
    ? null
    : !tagged.length
      ? "Print at least one camp's tags first."
      : state.phase === "setup" || state.phase === "ordering"
        ? `Ordering is open until ${e.orderingCloses}. The load goes once it closes.`
        : null;

  return (
    <Console kind="gas24" tab="Tags and load">
      <Gas24Note />
      <p className="muted">
        You print a tie-on tag for every cylinder, with no QR code, and tie it on at your depot. <Q code="G4" /> The crew checks each tag by its number at loading, at the compound and at the camp. <Q code="RQ5" />
      </p>

      {orders.length === 0 ? <Card><Empty>No orders to tag yet.</Empty></Card> : null}

      {orders.map((o) => {
        const camp = campOf(state, o.campId);
        const file = tagFile(state, o);
        const why = notClearedReason(state, o);
        const total = countOf(o.lines);
        return (
          <Card key={o.ref} className="gx-stack">
            <div className="gx-spread">
              <span className="gx-row"><h3>{camp.name}</h3><Code code={o.ref} /></span>
              <span className="gx-row"><ApprovalChip o={o} /><PayChip s={state} o={o} />{file.printed ? <Chip tone="success">Tags printed</Chip> : null}</span>
            </div>
            <p className="gx-hint">
              {file.printed ? `Printed: ${total} tags and ${file.spares.length} spares.` : `Not printed yet. These are the numbers the ${total} tags and ${file.spares.length} spares will carry.`}
            </p>
            {e.products.filter((p) => file.tags.some((t) => t.product === p.id)).map((p) => (
              <div key={p.id} className="gx-row" style={{ gap: 8 }}>
                <span className="gx-label" style={{ minWidth: 110 }}>{p.label}</span>
                {file.tags.filter((t) => t.product === p.id).map((t) => <Code key={t.text} code={t.text} />)}
              </div>
            ))}
            <div className="gx-row" style={{ gap: 8 }}>
              <span className="gx-label" style={{ minWidth: 110 }}>Spares</span>
              {file.spares.map((t) => <Code key={t} code={t} />)}
            </div>
            {o.override && !isPaid(state, o) ? <p className="gx-hint">Fuel Management let this order go ahead unpaid: {o.override}</p> : null}
            {file.printed ? null : (
              <div>
                <Btn disabled={!!why} onClick={() => {
                  dispatch({ type: "PRINT_TAGS", ref: o.ref });
                  toast(`Printed ${total} tags and ${file.spares.length} spares for ${camp.name}. In this demo nothing prints.`);
                }}><Icon name="print" />Print tags</Btn>
                {why ? <span className="gx-btn-reason">{why} <Q code={o.approval === "pending" ? "AB" : "G13"} /></span> : null}
              </div>
            )}
          </Card>
        );
      })}

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Fuel Management&apos;s spare pool</h3><span className="gx-row"><Code code="FM 1" /> to <Code code={`FM ${e.sparePool}`} /></span></div>
        <p className="gx-hint">{e.sparePool} spare tags for Fuel Management to keep at the compound, for a tag that&apos;s lost or torn. Print them with the first camp&apos;s tags. <Q code="G4" /> The FM numbering is the demo&apos;s. <Q code="P" /></p>
      </Card>

      <Card className="gx-stack">
        <div className="gx-spread"><h3>The load to the compound</h3><Q code="G5" /></div>
        {load ? (
          <Timeline items={[
            { state: "done", title: "Sent to the compound", small: load.at },
            load.received
              ? { state: "done", title: "Received by Fuel Management", small: `Counted in at the compound, ${load.received}` }
              : { state: "now", title: "Waiting for Fuel Management to count it in", small: "Fuel Management counts every tag in at the compound." },
          ]} />
        ) : (
          <p className="gx-hint">One load, 12 to 24 hours before the first delivery on {e.firstDelivery}, is proposed. It carries every cylinder you&apos;ve tagged.</p>
        )}
        {countOf(shownCounts) ? (
          <Table head={["Product", "Cylinders", "kg"]} rows={[
            ...e.products.filter((p) => (shownCounts[p.id] ?? 0) > 0).map((p) => ({ key: p.id, cells: [p.label, shownCounts[p.id] ?? 0, (shownCounts[p.id] ?? 0) * product(e, p.id).kg] })),
            { key: "total", cells: [<b key="t">In all</b>, <b key="n">{countOf(shownCounts)}</b>, <b key="k">{kgOf(e, shownCounts)}</b>] },
          ]} />
        ) : null}
        {!load && untagged.length && tagged.length ? (
          <Banner tone="warning" title={`${untagged.length} ${untagged.length === 1 ? "order isn't" : "orders aren't"} tagged yet.`}>
            Their cylinders aren&apos;t in this load: {untagged.map((o) => campOf(state, o.campId).name).join(", ")}.
          </Banner>
        ) : null}
        {load ? null : (
          <div>
            <Btn disabled={!!sendReason} onClick={() => {
              dispatch({ type: "SEND_LOAD" });
              toast(`Sent ${countOf(ready)} cylinders to the compound. Fuel Management counts them in.`);
            }}><Icon name="truck" />Send the load to the compound</Btn>
            {sendReason ? <span className="gx-btn-reason">{sendReason}</span> : null}
          </div>
        )}
      </Card>
    </Console>
  );
}
