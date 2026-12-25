"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Dialog, Field, KV, Q, Signpost, Table, Tag } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import type { Action } from "@/lib/reducer.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Edition, PriceState, ProductId, Slot } from "@/lib/types.ts";

type Patch = Extract<Action, { type: "SET_EDITION" }>["patch"];

const DATES = [
  ["orderingOpens", "Ordering opens"],
  ["orderingCloses", "Ordering closes"],
  ["paymentDeadline", "Payment deadline"],
  ["firstDelivery", "First delivery"],
  ["finalCollection", "Final collection and return deadline"],
] as const;

type DateKey = (typeof DATES)[number][0];

interface Form {
  dates: Record<DateKey, string>;
  cutoff: string;
  deliveryCharge: string;
  sparesPerCamp: string;
  sparePool: string;
  deposits: Record<ProductId, string>;
}

function formOf(e: Edition): Form {
  return {
    dates: { orderingOpens: e.orderingOpens, orderingCloses: e.orderingCloses, paymentDeadline: e.paymentDeadline, firstDelivery: e.firstDelivery, finalCollection: e.finalCollection },
    cutoff: e.cutoff,
    deliveryCharge: String(e.deliveryCharge / 100),
    sparesPerCamp: String(e.sparesPerCamp),
    sparePool: String(e.sparePool),
    deposits: Object.fromEntries(e.products.map((p) => [p.id, String(p.deposit / 100)])) as Record<ProductId, string>,
  };
}

const PRICE_CHIP: Record<PriceState, { text: string; tone: "success" | "warning" | "danger" | "info" }> = {
  draft: { text: "Not sent by Gas24 yet", tone: "warning" },
  sent: { text: "Sent, not locked yet", tone: "info" },
  rejected: { text: "You rejected these", tone: "danger" },
  locked: { text: "Locked", tone: "success" },
};

const amount = (v: string) => /^\d+(\.\d{1,2})?$/.test(v.trim());
const whole = (v: string) => /^\d+$/.test(v.trim());

export default function FuelSetup() {
  const { state } = useStore();
  const e = state.edition;
  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const inSetup = state.phase === "setup";
  const canOpen = inSetup && e.prices === "locked";

  // Remount the form when the saved values change (another tab, or a new moment in the demo bar).
  const formKey = [state.scenario, ...DATES.map(([k]) => e[k]), e.cutoff, e.deliveryCharge, e.sparesPerCamp, e.sparePool, ...e.products.map((p) => p.deposit)].join("|");

  return (
    <Console kind="fuel" tab="Setup"
      action={inSetup ? <Btn disabled={!canOpen} onClick={() => setConfirming(true)}>Open ordering</Btn> : null}
      dialog={confirming && canOpen ? <OpenDialog onClose={() => setConfirming(false)} /> : rejecting && e.prices === "sent" ? <RejectDialog onClose={() => setRejecting(false)} /> : null}>
      {inSetup && e.prices !== "locked" ? (
        <Banner tone="warning" icon="alert" title={`Ordering can't open yet: Gas24 hasn't locked its ${e.year} prices.`}>
          {e.prices === "sent" ? "Gas24 has sent them. Look at them below, and reject them if they're too expensive." : e.prices === "rejected" ? "Gas24 has to change them and send them again." : "Gas24 enters its prices on its own console, then sends them to you."}
        </Banner>
      ) : null}
      {canOpen ? <Banner tone="success" icon="check" title={`Gas24 has locked its ${e.year} prices.`}>Check the dates, slots and deposits, then open ordering.</Banner> : null}
      {!inSetup ? <Banner title={`Ordering opened ${e.orderingOpens}.`}>The settings below are fixed now, because camps plan against them. <Q code="P" /></Banner> : null}

      <SetupForm key={formKey} editable={inSetup} onReject={() => setRejecting(true)} />
    </Console>
  );
}

function SetupForm({ editable, onReject }: { editable: boolean; onReject: () => void }) {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const [f, setF] = useState<Form>(() => formOf(e));
  const saved = formOf(e);

  const errors = {
    cutoff: /^([01]\d|2[0-3]):[0-5]\d$/.test(f.cutoff.trim()) ? null : "Write the time as 18:00.",
    deliveryCharge: amount(f.deliveryCharge) ? null : "Write an amount in rand, such as 60.",
    sparesPerCamp: whole(f.sparesPerCamp) ? null : "Write a whole number.",
    sparePool: whole(f.sparePool) ? null : "Write a whole number.",
  };
  const blankDate = DATES.some(([k]) => !f.dates[k].trim());
  const valid = !blankDate && Object.values(errors).every((x) => !x) && Object.values(f.deposits).every(amount);
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);

  const save = () => {
    const patch: Patch = {
      cutoff: f.cutoff.trim(),
      deliveryCharge: Math.round(Number(f.deliveryCharge) * 100),
      sparesPerCamp: Number(f.sparesPerCamp),
      sparePool: Number(f.sparePool),
    };
    for (const [k] of DATES) patch[k] = f.dates[k].trim();
    dispatch({ type: "SET_EDITION", patch });
    if (JSON.stringify(f.deposits) !== JSON.stringify(saved.deposits)) {
      dispatch({ type: "SET_DEPOSITS", deposits: Object.fromEntries(e.products.map((p) => [p.id, Math.round(Number(f.deposits[p.id]) * 100)])) });
    }
    toast("Saved the edition settings.");
  };

  const set = (patch: Partial<Form>) => setF({ ...f, ...patch });
  const ro = !editable;

  return (
    <>
      <div className="cols">
        <div className="gx-stack">
          <Card className="gx-stack">
            <div className="gx-spread"><h3>Dates</h3><Q code="G14" text="example dates" /></div>
            <div className="grid2">
              {DATES.map(([k, label]) => (
                <Field key={k} label={label} value={f.dates[k]} readOnly={ro} error={editable && !f.dates[k].trim() ? "Add a date." : undefined}
                  onChange={editable ? (v) => set({ dates: { ...f.dates, [k]: v } }) : undefined} />
              ))}
            </div>
          </Card>

          <Card className="gx-stack">
            <div className="gx-spread"><h3>Deliveries</h3><Q code="G7" /></div>
            <div className="gx-stack" style={{ gap: 6 }}>
              <span className="gx-label">Delivery days</span>
              <span className="wrap-row">{e.days.map((d) => <Tag key={d}>{d}</Tag>)}</span>
              <span className="gx-hint">{e.days.length} days, from the first delivery to the final collection.</span>
            </div>
            <KV rows={(["am", "pm"] as Slot[]).map((s) => [`${SLOT_LABEL[s]} slot`, SLOT_TIME[s]])} />
            <Field label="Cut-off for the next day's numbers" value={f.cutoff} readOnly={ro} inputMode="numeric"
              error={editable ? errors.cutoff : undefined}
              hint={<>Camps change tomorrow&apos;s numbers until this time today. After it, a change waits for Fuel Management. <Q code="G7" text="cut-off not set" /></>}
              onChange={editable ? (v) => set({ cutoff: v }) : undefined} />
          </Card>
        </div>

        <div className="gx-stack">
          <Card className="gx-stack">
            <div className="gx-spread"><h3>Tags and spares</h3><Q code="G4" /></div>
            <p className="gx-hint">Gas24 prints tie-on tags, with no QR code. Each camp gets spares for lost tags.</p>
            <div className="grid2">
              <Field label="Spares per camp" value={f.sparesPerCamp} readOnly={ro} inputMode="numeric" error={editable ? errors.sparesPerCamp : undefined}
                onChange={editable ? (v) => set({ sparesPerCamp: v }) : undefined} />
              <Field label="Spare pool at the compound" value={f.sparePool} readOnly={ro} inputMode="numeric" error={editable ? errors.sparePool : undefined}
                onChange={editable ? (v) => set({ sparePool: v }) : undefined} />
            </div>
          </Card>

          <Card className="gx-stack">
            <h3>Charges</h3>
            <Field label="Delivery charge per full cylinder, in rand" value={f.deliveryCharge} readOnly={ro} inputMode="decimal"
              error={editable ? errors.deliveryCharge : undefined} hint={!errors.deliveryCharge ? `${rand(Math.round(Number(f.deliveryCharge) * 100))} on every cylinder delivered.` : undefined}
              onChange={editable ? (v) => set({ deliveryCharge: v }) : undefined} />
            <KV rows={[
              ["Handling fee on unused gas", <span key="f">{state.demo.feePct}% <Q code="G17" /></span>],
            ]} />
            <p className="gx-hint">There is no limit on how much a camp orders. Your gas team keeps stores to 100 kg together on site. <Q code="G6" /></p>
          </Card>
        </div>
      </div>

      <Card className="gx-stack">
        <div className="gx-spread">
          <h3>Products and prices</h3>
          <span className="gx-row">
            <Chip tone={PRICE_CHIP[e.prices].tone}>{PRICE_CHIP[e.prices].text}</Chip>
            <Q code="G20" />
          </span>
        </div>
        <Table head={["Product", "Size", "Gas per cylinder", "Deposit per cylinder"]} rows={e.products.map((p) => ({
          key: p.id,
          cells: [p.label, `${p.kg} kg`, <span key="g" className="gx-num">{rand(p.gas)}</span>, editable ? (
            <span key="d" className="gx-row" style={{ gap: 6, flexWrap: "nowrap" }}>
              <span aria-hidden="true">R</span>
              <input className="gx-input gx-num" style={{ width: 110 }} inputMode="decimal" aria-label={`${p.label} deposit, in rand`} aria-invalid={!amount(f.deposits[p.id]) || undefined}
                value={f.deposits[p.id]} onChange={(ev) => set({ deposits: { ...f.deposits, [p.id]: ev.target.value } })} />
              {amount(f.deposits[p.id]) ? null : <span className="gx-error">Not an amount</span>}
            </span>
          ) : <span key="d" className="gx-num">{rand(p.deposit)}</span>],
        }))} />
        <p className="gx-hint">Gas24 enters the gas prices on its own console. You set the deposits, and can reject the prices until Gas24 locks them. <Q code="RQ9" /></p>
        {e.prices === "sent" ? <div><Btn variant="danger" onClick={onReject}>Reject the prices</Btn></div> : null}
      </Card>
      <Signpost id="deposits-who" />

      {editable ? (
        <div className="gx-row">
          <Btn disabled={!dirty || !valid} onClick={save}>Save settings</Btn>
          {dirty ? <Btn variant="ghost" onClick={() => setF(saved)}>Undo changes</Btn> : null}
          <span className="gx-hint">{dirty ? (valid ? "You have unsaved changes." : "Fix the fields marked above to save.") : "Everything is saved."}</span>
        </div>
      ) : null}
    </>
  );
}

function OpenDialog({ onClose }: { onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const e = state.edition;
  return (
    <Dialog title={`Open gas ordering for ${e.year}?`} onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn onClick={() => {
        dispatch({ type: "OPEN_ORDERING" });
        onClose();
        toast(`Ordering is open. ${state.camps.length} Camp Leads were emailed.`);
        go("/fuel/orders");
      }}>Open ordering</Btn>
    </>}>
      <ul className="checklist">
        <li>Prices locked by Gas24</li>
        <li>Ordering runs {e.orderingOpens} to {e.orderingCloses}, payment by {e.paymentDeadline}</li>
        <li>Deliveries {e.firstDelivery} to {e.finalCollection}, cut-off {e.cutoff} the day before</li>
      </ul>
      <p>Every Camp Lead gets an email that ordering is open. After this the dates, slots and deposits are fixed.</p>
    </Dialog>
  );
}

function RejectDialog({ onClose }: { onClose: () => void }) {
  const { dispatch, toast } = useStore();
  const [note, setNote] = useState("");
  return (
    <Dialog title="Reject Gas24's prices?" onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn variant="danger" disabled={!note.trim()} onClick={() => {
        dispatch({ type: "REJECT_PRICES", note: note.trim() });
        onClose();
        toast("Rejected. Gas24 gets an email with your reason.");
      }}>Reject the prices</Btn>
    </>}>
      <p>Gas24 changes its prices and sends them again. Ordering stays closed until they&apos;re locked.</p>
      <Field label="What's wrong with them?" multiline value={note} onChange={setNote} placeholder="For example: 19 kg LPG costs a third more than last year." hint="Gas24 sees this." />
    </Dialog>
  );
}
