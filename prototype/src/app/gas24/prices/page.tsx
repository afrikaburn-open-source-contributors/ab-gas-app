"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Gas24Note, randInput, toCents } from "@/components/supplier.tsx";
import { Banner, Btn, Card, Dialog, Q, Table } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { useStore } from "@/lib/store.tsx";
import type { Product } from "@/lib/types.ts";

type Part = "gas" | "deposit";

export default function Gas24Prices() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const locked = e.pricesConfirmed;
  // Only fields being typed in live here; everything else shows the saved price.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);

  const key = (p: Product, part: Part) => `${p.id}.${part}`;
  const shown = (p: Product, part: Part) => drafts[key(p, part)] ?? randInput(p[part]);
  const invalid = Object.values(drafts).some((v) => toCents(v) === null);

  const commit = (p: Product, part: Part) => {
    const v = drafts[key(p, part)];
    if (v === undefined) return;
    const cents = toCents(v);
    if (cents === null) return; // stays in the field, marked, until it's an amount
    setDrafts((d) => {
      const next = { ...d };
      delete next[key(p, part)];
      return next;
    });
    if (cents === p[part]) return;
    dispatch({ type: "SET_PRICE", id: p.id, gas: part === "gas" ? cents : p.gas, deposit: part === "deposit" ? cents : p.deposit });
    toast(`Saved the ${p.label} ${part === "gas" ? "gas price" : "deposit"}: ${rand(cents)}.`);
  };

  const input = (p: Product, part: Part) => {
    const v = shown(p, part);
    const bad = toCents(v) === null;
    const label = `${p.label} ${part === "gas" ? "gas price" : "deposit"}, in rand`;
    if (locked) return <span className="gx-num">{rand(p[part])}</span>;
    return (
      <span className="gx-row" style={{ gap: 6, flexWrap: "nowrap" }}>
        <span aria-hidden="true">R</span>
        <input className="gx-input gx-num" style={{ width: 110 }} inputMode="decimal" aria-label={label} aria-invalid={bad || undefined}
          value={v} onChange={(ev) => setDrafts((d) => ({ ...d, [key(p, part)]: ev.target.value }))} onBlur={() => commit(p, part)}
          onKeyDown={(ev) => { if (ev.key === "Enter") commit(p, part); }} />
        {bad ? <span className="gx-error">Not an amount</span> : null}
      </span>
    );
  };

  const rows = e.products.map((p) => ({
    key: p.id,
    cells: [
      <span key="n"><b>{p.label}</b>{p.id.startsWith("pro") ? <> <Q code="G20" /></> : null}</span>,
      input(p, "gas"),
      input(p, "deposit"),
      <span key="t" className="gx-num">{rand(p.gas + p.deposit + e.deliveryCharge)}</span>,
    ],
  }));

  const dialog = confirming ? (
    <Dialog title={`Confirm ${e.year} prices?`} onClose={() => setConfirming(false)} actions={<>
      <Btn variant="ghost" onClick={() => setConfirming(false)}>Not yet</Btn>
      <Btn onClick={() => {
        dispatch({ type: "CONFIRM_PRICES" });
        setConfirming(false);
        toast(`Confirmed ${e.year} prices. Fuel Management can open ordering now.`);
      }}>Confirm prices</Btn>
    </>}>
      <p>Camps see these prices when they order, and every order is worked out from them. Once you confirm, the prices are fixed for {e.year}. <Q code="P" /></p>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {e.products.map((p) => <li key={p.id}>{p.label}: {rand(p.gas)} gas, {rand(p.deposit)} deposit</li>)}
      </ul>
    </Dialog>
  ) : null;

  return (
    <Console kind="gas24" tab="Prices" dialog={dialog}>
      <Gas24Note />
      {locked ? (
        <Banner tone="success" icon="check" title={`${e.year} prices are confirmed.`}>
          {state.phase === "setup" ? `Fuel Management opens ordering on ${e.orderingOpens}.` : "Camps order at these prices."} If a price is wrong, ask Fuel Management. <Q code="P" />
        </Banner>
      ) : (
        <Banner tone="warning" title={`Set your ${e.year} gas prices and deposits, then confirm them.`}>
          Fuel Management opens ordering only once you&apos;ve confirmed, on {e.orderingOpens} at the earliest.
        </Banner>
      )}

      <Card className="gx-stack">
        <h3>Products</h3>
        <Table head={["Product", "Gas price", "Deposit", "A camp pays per cylinder"]} rows={rows} />
        <p className="gx-hint">
          The deposit comes back to the camp when the cylinder goes back to you. The last column adds the delivery charge. Propane sizes aren&apos;t settled yet: the demo shows 9 kg and 19 kg. <Q code="G20" />
        </p>
      </Card>

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Delivery charge</h3><b className="gx-num">{rand(e.deliveryCharge)}</b></div>
        <p className="gx-hint">Per full cylinder delivered from the compound to a camp. Fuel Management sets it, so you can&apos;t change it here.</p>
      </Card>

      <div>
        <Btn disabled={locked || invalid} onClick={() => setConfirming(true)}>Confirm {e.year} prices</Btn>
        {locked ? <span className="gx-btn-reason">Already confirmed.</span> : invalid ? <span className="gx-btn-reason">Fix the amount marked above first.</span> : null}
      </div>
    </Console>
  );
}
