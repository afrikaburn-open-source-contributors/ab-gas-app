"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Gas24Note, randInput, toCents } from "@/components/supplier.tsx";
import { Banner, Btn, Card, Chip, Dialog, Q, Signpost, Table } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { useStore } from "@/lib/store.tsx";
import type { PriceState, Product } from "@/lib/types.ts";

const PRICE_CHIP: Record<PriceState, { text: string; tone: "success" | "warning" | "danger" | "info" }> = {
  draft: { text: "Not sent yet", tone: "warning" },
  sent: { text: "Sent to Fuel Management", tone: "info" },
  rejected: { text: "Rejected", tone: "danger" },
  locked: { text: "Locked", tone: "success" },
};

/** Gas24 enters its gas prices, sends them, and locks them once nobody rejects them (036). */
export default function Gas24Prices() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const locked = e.prices === "locked";
  // Only fields being typed in live here; everything else shows the saved price.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const invalid = Object.values(drafts).some((v) => toCents(v) === null);

  const commit = (p: Product) => {
    const v = drafts[p.id];
    if (v === undefined) return;
    const cents = toCents(v);
    if (cents === null) return; // stays in the field, marked, until it's an amount
    setDrafts((d) => {
      const next = { ...d };
      delete next[p.id];
      return next;
    });
    if (cents === p.gas) return;
    dispatch({ type: "SET_PRICE", id: p.id, gas: cents });
    toast(`Saved the ${p.label} gas price: ${rand(cents)}.${e.prices === "sent" ? " Send your prices again." : ""}`);
  };

  const input = (p: Product) => {
    if (locked) return <span className="gx-num">{rand(p.gas)}</span>;
    const v = drafts[p.id] ?? randInput(p.gas);
    const bad = toCents(v) === null;
    return (
      <span className="gx-row" style={{ gap: 6, flexWrap: "nowrap" }}>
        <span aria-hidden="true">R</span>
        <input className="gx-input gx-num" style={{ width: 110 }} inputMode="decimal" aria-label={`${p.label} gas price, in rand`} aria-invalid={bad || undefined}
          value={v} onChange={(ev) => setDrafts((d) => ({ ...d, [p.id]: ev.target.value }))} onBlur={() => commit(p)}
          onKeyDown={(ev) => { if (ev.key === "Enter") commit(p); }} />
        {bad ? <span className="gx-error">Not an amount</span> : null}
      </span>
    );
  };

  const dialog = confirming ? (
    <Dialog title={`Lock your ${e.year} prices?`} onClose={() => setConfirming(false)} actions={<>
      <Btn variant="ghost" onClick={() => setConfirming(false)}>Not yet</Btn>
      <Btn onClick={() => {
        dispatch({ type: "LOCK_PRICES" });
        setConfirming(false);
        toast(`Locked your ${e.year} prices. Fuel Management can open ordering now.`);
      }}>Lock prices</Btn>
    </>}>
      <p>Every order is worked out from these prices. Once locked, they don&apos;t change while ordering is open. <Q code="RQ9" /></p>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {e.products.map((p) => <li key={p.id}>{p.label}: {rand(p.gas)}</li>)}
      </ul>
    </Dialog>
  ) : null;

  return (
    <Console kind="gas24" tab="Prices" dialog={dialog}>
      <Gas24Note />
      {e.prices === "draft" ? <Banner tone="warning" title={`Enter your ${e.year} gas prices, then send them to Fuel Management.`}>Ordering opens on {e.orderingOpens} at the earliest, and only once your prices are locked.</Banner> : null}
      {e.prices === "sent" ? <Banner title="Fuel Management has your prices.">It can reject them until you lock them. Changing a price means sending them again. <Q code="RQ9" /></Banner> : null}
      {e.prices === "rejected" ? <Banner tone="danger" icon="alert" title="Fuel Management rejected your prices.">&ldquo;{e.priceNote}&rdquo; Change them, then send them again.</Banner> : null}
      {locked ? <Banner tone="success" icon="check" title={`Your ${e.year} prices are locked.`}>{state.phase === "setup" ? `Fuel Management opens ordering on ${e.orderingOpens}.` : "Camps order at these prices."}</Banner> : null}

      <Card className="gx-stack">
        <div className="gx-spread"><h3>Gas prices</h3><Chip tone={PRICE_CHIP[e.prices].tone}>{PRICE_CHIP[e.prices].text}</Chip></div>
        <Table head={["Product", "Your gas price", "Deposit", "A camp pays per cylinder"]} rows={e.products.map((p) => ({
          key: p.id,
          cells: [
            <span key="n"><b>{p.label}</b>{p.id.startsWith("pro") ? <> <Q code="G20" /></> : null}</span>,
            input(p),
            <span key="d" className="gx-num">{rand(p.deposit)}</span>,
            <span key="t" className="gx-num">{rand(p.gas + p.deposit + e.deliveryCharge)}</span>,
          ],
        }))} />
        <p className="gx-hint">
          Fuel Management sets the deposit, which goes back to the camp when you have the cylinder back, and the {rand(e.deliveryCharge)} delivery charge per cylinder in the last column.
        </p>
      </Card>

      {locked ? null : (
        <div className="gx-row">
          <Btn variant={e.prices === "sent" ? "secondary" : undefined} disabled={invalid || e.prices === "sent"} onClick={() => { dispatch({ type: "SEND_PRICES" }); toast("Sent your prices to Fuel Management."); }}>Send to Fuel Management</Btn>
          <Btn disabled={invalid || e.prices !== "sent"} onClick={() => setConfirming(true)}>Lock prices</Btn>
          <span className="gx-btn-reason">{invalid ? "Fix the amount marked above first." : e.prices === "sent" ? "Sent. You can lock them now." : "Send them before you lock them."}</span>
        </div>
      )}
      <div className="grid2"><Signpost id="prices-accept" /><Signpost id="prices-wrong" /></div>
    </Console>
  );
}
