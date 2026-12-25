"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { FeeSwitch, StatementTable, Stepper } from "@/components/gas.tsx";
import { Gas24Note, leadOf } from "@/components/supplier.tsx";
import { Banner, Btn, Card, Chip, Code, Dialog, Field, Photo, Q, Signpost, Stat, Timeline } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, paid, product, statement } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Order, ProductId, ReturnCount } from "@/lib/types.ts";

type Edit = Partial<Pick<ReturnCount, "counted" | "photos" | "note">>;

export default function Gas24Returns() {
  const { state, dispatch, toast } = useStore();
  const [refunding, setRefunding] = useState<string | null>(null);
  const e = state.edition;
  // Only what Gas24 has changed lives here; the rest comes from the returns as sent.
  const [edits, setEdits] = useState<Partial<Record<ProductId, Edit>>>({});
  const returns = state.returns;

  if (!returns) {
    const out = state.cylinders.filter((c) => !c.spare && c.state !== "gas24").length;
    return (
      <Console kind="gas24" tab="Returns">
        <Gas24Note />
        <Card className="gx-stack">
          <h3>Nothing has come back yet</h3>
          <Timeline items={[
            { state: "now", title: `Final collection, ${e.finalCollection}`, small: "Fuel Management collects the last cylinders from the camps and chases any still out." },
            { state: "todo", title: "Fuel Management sends every cylinder back to you", small: "Empty, part used and sealed full, plus any that never left the compound." },
            { state: "todo", title: "You count what came back, by product", small: "Note any difference, with photos. Differences are settled case by case." },
            { state: "todo", title: "You sign off each statement and refund it", small: "Deposits back for every cylinder returned, and gas back for sealed full ones, less the handling fee. Then you add your full invoice." },
          ]} />
          {out ? <p className="gx-hint">{out} tagged {out === 1 ? "cylinder is" : "cylinders are"} out with Fuel Management or the camps now.</p> : null}
          <p className="gx-hint">A camp can also bring a cylinder back to you itself, at any time, for its deposit. <Q code="G10" /> <Q code="G11" /></p>
        </Card>
      </Console>
    );
  }

  const confirmed = returns.confirmed;
  const rows: ReturnCount[] = returns.counts.map((r) => ({ ...r, ...edits[r.product] }));
  const set = (id: ProductId, patch: Edit) => setEdits((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
  const differ = rows.filter((r) => r.counted !== r.expected);
  const missing = differ.filter((r) => !r.note.trim() || r.photos === 0);
  const expected = rows.reduce((a, r) => a + r.expected, 0);
  const counted = rows.reduce((a, r) => a + r.counted, 0);
  const orders = state.orders.filter((o) => paid(o) > 0 || o.tagsPrinted);
  const closedOut = orders.filter((o) => o.refund).length;
  const target = state.orders.find((o) => o.ref === refunding);

  return (
    <Console kind="gas24" tab="Returns" dialog={target ? <RefundDialog key={target.ref} o={target} onClose={() => setRefunding(null)} /> : null}>
      <Gas24Note />
      <div className="gx-tally">
        <Stat v={expected} k="cylinders sent back" />
        <Stat v={counted} k={confirmed ? "counted by you" : "counted so far"} />
        <Stat v={differ.length} k={differ.length === 1 ? "product differs" : "products differ"} tone={differ.length ? "warn" : ""} />
      </div>

      {confirmed
        ? <Banner tone="success" icon="check" title={`You confirmed the count on ${confirmed}.`}>Each camp&apos;s statement is below.</Banner>
        : <Banner title={`Fuel Management sent these back on ${returns.at}.`}>Count them by product. Where your count differs, add a note and at least one photo. <Q code="G11" /></Banner>}

      {rows.map((r) => {
        const p = product(e, r.product);
        const diff = r.counted - r.expected;
        return (
          <Card key={r.product} className="gx-stack">
            <div className="gx-spread">
              <h3>{p.label}</h3>
              {diff === 0 ? <Chip tone="success">Matches</Chip> : <Chip tone="warning">{diff > 0 ? `${diff} more` : `${-diff} fewer`} than sent</Chip>}
            </div>
            <div className="grid3">
              <div className="gx-stack" style={{ gap: 4 }}><span className="gx-label">Sent back</span><b className="gx-num">{r.expected}</b></div>
              <div className="gx-stack" style={{ gap: 4 }}>
                <span className="gx-label">You counted</span>
                {confirmed ? <b className="gx-num">{r.counted}</b> : <Stepper label={`${p.label} counted`} value={r.counted} max={r.expected + 20} onChange={(n) => set(r.product, { counted: n })} />}
              </div>
              <div className="gx-stack" style={{ gap: 4 }}>
                <span className="gx-label">Photos</span>
                <div className="gx-row" style={{ gap: 6 }}>
                  {Array.from({ length: r.photos }, (_, i) => <div key={i} style={{ width: 64 }}><Photo label={`Photo ${i + 1}`} has /></div>)}
                  {confirmed ? (r.photos ? null : <span className="muted">None</span>) : (
                    <div style={{ width: 64 }}><Photo label={`Photo ${r.photos + 1}`} req={diff !== 0 && r.photos === 0} onToggle={() => set(r.product, { photos: r.photos + 1 })} /></div>
                  )}
                </div>
              </div>
            </div>
            {confirmed ? (r.note ? <p className="gx-hint">Note: {r.note}</p> : null) : (
              <div className={`gx-field${diff !== 0 && !r.note.trim() ? " invalid" : ""}`}>
                <label htmlFor={`note-${r.product}`}>Note{diff !== 0 ? "" : ", if anything needs saying"}</label>
                <textarea id={`note-${r.product}`} className="gx-input" rows={2} value={r.note} onChange={(ev) => set(r.product, { note: ev.target.value })}
                  placeholder={diff !== 0 ? "What's different, and what you think happened" : undefined} />
                {diff !== 0 && !r.note.trim() ? <span className="gx-error">Say what&apos;s different.</span> : null}
              </div>
            )}
          </Card>
        );
      })}

      {confirmed ? null : (
        <div>
          <Btn disabled={missing.length > 0} onClick={() => {
            dispatch({ type: "COUNT_RETURNS", counts: rows.map((r) => ({ ...r, note: r.note.trim() })) });
            setEdits({});
            toast(differ.length ? "Confirmed the count. Fuel Management sees the differences and your photos." : "Confirmed the count. Everything sent back is here.");
          }}>Confirm the count</Btn>
          {missing.length ? <span className="gx-btn-reason">Add a note and a photo for {missing.map((r) => product(e, r.product).label).join(", ")} first.</span> : null}
        </div>
      )}

      {confirmed ? (
        <>
          <div className="gx-spread">
            <h2>Statements and refunds</h2>
            <span className="gx-hint">{closedOut} of {orders.length} refunded</span>
          </div>
          <p className="muted">
            Sign off each statement and it can&apos;t change. Then refund the camp the way it paid, and add your full invoice. Every refund is closed out before the year is. <Q code="G12" />
          </p>
          <FeeSwitch />
          <div className="grid2">
            {orders.map((o) => {
              const camp = campOf(state, o.campId);
              const lead = leadOf(state, o);
              const back = statement(state, o).back;
              return (
                <Card key={o.ref} className="gx-stack">
                  <div className="gx-spread"><span className="gx-row"><h3>{camp.name}</h3><Code code={o.ref} /></span>
                    <Chip tone={o.refund ? "success" : o.signedOff ? "warning" : undefined}>{o.refund ? "Refunded" : o.signedOff ? "Refund due" : "To sign off"}</Chip></div>
                  <p className="gx-hint">{lead.name}, {lead.email}</p>
                  <StatementTable s={state} o={o} />
                  {o.signedOff ? <p className="gx-hint">Signed off {o.signedOff.at}.{o.refund ? ` Refunded ${o.refund.at}, reference ${o.refund.reference}.` : ""}</p> : null}
                  <div className="gx-row">
                    {o.signedOff ? null : <Btn onClick={() => { dispatch({ type: "SIGN_OFF", ref: o.ref }); toast(`Signed off ${camp.name}'s statement. The Camp Lead gets an email.`); }}>Sign off {rand(back)}</Btn>}
                    {o.signedOff && !o.refund ? <Btn onClick={() => setRefunding(o.ref)}>Mark refund as paid</Btn> : null}
                    {o.invoice ? <span className="gx-hint">Your invoice was added {o.invoice.at}.</span>
                      : state.phase === "settling" ? <Btn variant="secondary" onClick={() => { dispatch({ type: "UPLOAD_INVOICE", ref: o.ref }); toast("Added your invoice. In this demo nothing uploads."); }}>Upload full invoice</Btn> : null}
                  </div>
                </Card>
              );
            })}
          </div>
          <Signpost id="invoice-differs" />
        </>
      ) : (
        <><p className="gx-hint">Each camp&apos;s statement follows once you confirm the count.</p><Signpost id="invoice-differs" /></>
      )}
    </Console>
  );
}

function RefundDialog({ o, onClose }: { o: Order; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const [reference, setReference] = useState("");
  const camp = campOf(state, o.campId);
  const method = o.payments[0]?.method;
  return (
    <Dialog title={`Refund ${camp.name}`} onClose={onClose} actions={<>
      <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      <Btn disabled={!reference.trim()} onClick={() => {
        dispatch({ type: "REFUNDED", ref: o.ref, reference: reference.trim() });
        toast(`Recorded ${camp.name}'s refund. The Camp Lead gets an email.`);
        onClose();
      }}>Record refund</Btn>
    </>}>
      <p>{rand(o.signedOff?.amount ?? 0)} back to {camp.name}, {method === "Gateway" ? "to the card it paid with" : "by EFT"}. The app only records it: you make the payment yourself. <Q code="G1" /></p>
      {method === "Gateway" ? null : <p className="gx-hint">Ask the Camp Lead for bank details yourself. Don&apos;t type them here.</p>}
      <Field label="Your refund reference" value={reference} onChange={setReference} placeholder={`${o.ref} refund`} />
    </Dialog>
  );
}
