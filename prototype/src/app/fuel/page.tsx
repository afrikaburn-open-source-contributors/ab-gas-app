"use client";

import { Console } from "@/components/frames.tsx";
import { Card, Empty, Stat, Table, TextLink } from "@/components/ui.tsx";
import { countOf, isPaid, kgOf } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function FuelActivity() {
  const { state } = useStore();
  const e = state.edition;
  const orders = state.orders;
  const cylinders = orders.reduce((a, o) => a + countOf(o.lines), 0);
  const kg = orders.reduce((a, o) => a + kgOf(e, o.lines), 0);
  const approvedPaid = orders.filter((o) => o.approval === "approved" && isPaid(state, o)).length;
  const openProblems = state.exceptions.filter((x) => !x.resolved).length;
  const waiting = orders.reduce((a, o) => a + o.changes.filter((c) => c.state === "asked").length, 0);

  return (
    <Console kind="fuel" tab="Activity">
      <div className="gx-tally">
        <Stat v={orders.length} k={`orders, of ${state.camps.length} projects`} />
        <Stat v={cylinders} k="cylinders ordered" />
        <Stat v={`${kg} kg`} k="gas ordered" />
        <Stat v={approvedPaid} k="approved and paid" />
        <Stat v={openProblems} k="open problems from the crew" tone={openProblems ? "bad" : ""} />
        <Stat v={waiting} k="changes waiting for you" tone={waiting ? "warn" : ""} />
      </div>
      {openProblems || waiting ? (
        <p className="gx-hint">Decide changes and resolve problems on the <TextLink href="/fuel/runs">run plan</TextLink>.</p>
      ) : null}

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Activity</h3><span className="gx-hint">Newest first</span></div>
        {state.log.length ? (
          <Table head={["When", "Who", "What"]} rows={state.log.map((l, i) => ({
            key: `${i}-${l.at}`,
            cells: [<span key="at" className="gx-num" style={{ whiteSpace: "nowrap" }}>{l.at}</span>, l.who, l.what],
          }))} />
        ) : <Empty>Nothing has happened yet this year.</Empty>}
        <p className="gx-hint">What the crew and Camp Gas Leads do on site shows here only once their phones sync at the wifi box.</p>
      </Card>
    </Console>
  );
}
