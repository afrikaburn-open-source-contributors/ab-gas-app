"use client";

import { Console } from "@/components/frames.tsx";
import { byCamp, countByProduct, CountGrid } from "@/components/fuel.tsx";
import { Banner, Btn, Card, Empty, Q, Table } from "@/components/ui.tsx";
import { campOf, countsText, heldKg, kgOf, orderFor, ownKg } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { CylState, Edition, State } from "@/lib/types.ts";

export default function FuelStock() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const load = state.load;
  const tagged = countByProduct(state.cylinders.filter((c) => !c.spare && c.state !== "ordered"));
  const matches = load ? e.products.every((p) => (tagged[p.id] ?? 0) === (load.counts[p.id] ?? 0)) : true;
  const canReceive = !!load && !load.received;
  const crewSync = state.devices.crew.lastSync;
  const backIn = countByProduct(state.cylinders.filter((c) => c.state === "collected"));

  return (
    <Console kind="fuel" tab="Stock"
      action={canReceive ? <Btn onClick={() => { dispatch({ type: "RECEIVE_LOAD" }); toast("Counted in. Every tagged cylinder is at the compound now."); }}>Count it in</Btn> : null}>
      <Card className="gx-stack">
        <div className="gx-spread"><h3>Gas24&apos;s load</h3><Q code="G5" text="one load" /></div>
        {!load ? (
          <>
            <Empty>Gas24 hasn&apos;t brought its load yet. It comes once, 12 to 24 hours before the first delivery on {e.firstDelivery}.</Empty>
            <p className="gx-hint">Tagged so far: {countsText(e, tagged)}.</p>
          </>
        ) : (
          <>
            {canReceive && matches ? <Banner title={`The load arrived ${load.at}.`}>It matches what Gas24 tagged. Count it in to take it into stock at the compound.</Banner> : null}
            {canReceive && !matches ? (
              <Banner tone="warning" icon="alert" title={`The load arrived ${load.at}, but it doesn't match what Gas24 tagged.`}>
                Agree the difference with Gas24 before you count it in.
              </Banner>
            ) : null}
            {load.received ? <Banner tone="success" icon="check" title={`Counted in at the compound ${load.received}.`} /> : null}
            <CountGrid edition={e} left={tagged} right={load.counts} leftLabel="Tagged by Gas24" rightLabel="In the load" label="Gas24's load against what was tagged" />
          </>
        )}
        <p className="gx-hint">
          How cylinders are checked isn&apos;t decided: tags have no QR code. This demo counts the load by product here, and the crew ticks tags by number, such as DHA 3/8. <Q code="RQ5" />
        </p>
      </Card>

      <Card className="gx-stack">
        <h3>At the compound, by camp</h3>
        <CampTable s={state} st="compound" empty={load?.received ? "Nothing is waiting at the compound." : "Nothing is at the compound until the load is counted in."} />
        {Object.keys(backIn).length ? <p className="gx-hint">Also back at the compound from camps: {countsText(e, backIn)}. These go back to Gas24 after the event.</p> : null}
      </Card>

      <Card className="gx-stack">
        <h3>At camps</h3>
        <CampTable s={state} st="camp" atCamp empty="No Gas24 cylinders are at camps." />
        <p className="gx-asof">
          {crewSync ? `As of the crew phone's last sync, ${crewSync}.` : "The crew phone hasn't synced yet."} Nothing on site is live: a handover shows here once the crew syncs at the wifi box.
        </p>
      </Card>
    </Console>
  );
}

function CampTable({ s, st, atCamp, empty }: { s: State; st: CylState; atCamp?: boolean; empty: string }) {
  const e: Edition = s.edition;
  const groups = byCamp(s, st);
  if (!groups.length) return <Empty>{empty}</Empty>;
  const all = countByProduct(groups.flatMap((g) => g.cyls));
  const products = e.products.filter((p) => (all[p.id] ?? 0) > 0);
  const head = ["Camp", "ERF", ...products.map((p) => p.label), "Cylinders", "kg", ...(atCamp ? ["Own kg", "Holds now"] : [])];
  const rows = groups.map(({ campId, cyls }) => {
    const camp = campOf(s, campId);
    const c = countByProduct(cyls);
    const o = orderFor(s, campId);
    const held = heldKg(s, campId);
    return {
      key: campId,
      cells: [
        <b key="n">{camp.name}</b>,
        camp.erf,
        ...products.map((p) => <span key={p.id} className="gx-num">{c[p.id] ?? "·"}</span>),
        <span key="t" className="gx-num">{cyls.length}</span>,
        <span key="k" className="gx-num">{kgOf(e, c)}</span>,
        ...(atCamp ? [
          <span key="o" className="gx-num">{o ? ownKg(o.own) : 0}</span>,
          <span key="h" className="gx-num">{held} of {e.limitKg} kg{held > e.limitKg ? ", over the limit" : ""}</span>,
        ] : []),
      ],
    };
  });
  return <Table head={head} rows={rows} />;
}
