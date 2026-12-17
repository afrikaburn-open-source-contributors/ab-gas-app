"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Dialog, Field, KV, Q, Table, Tag } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import type { Action } from "@/lib/reducer.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Edition, Slot } from "@/lib/types.ts";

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
}

function formOf(e: Edition): Form {
  return {
    dates: { orderingOpens: e.orderingOpens, orderingCloses: e.orderingCloses, paymentDeadline: e.paymentDeadline, firstDelivery: e.firstDelivery, finalCollection: e.finalCollection },
    cutoff: e.cutoff,
    deliveryCharge: String(e.deliveryCharge / 100),
    sparesPerCamp: String(e.sparesPerCamp),
    sparePool: String(e.sparePool),
  };
}

const whole = (v: string) => /^\d+$/.test(v.trim());

export default function FuelSetup() {
  const { state } = useStore();
  const e = state.edition;
  const [confirming, setConfirming] = useState(false);
  const inSetup = state.phase === "setup";
  const canOpen = inSetup && e.pricesConfirmed;

  // Remount the form when the saved values change (another tab, or a new moment in the demo bar).
  const formKey = [state.scenario, ...DATES.map(([k]) => e[k]), e.cutoff, e.deliveryCharge, e.sparesPerCamp, e.sparePool].join("|");

  return (
    <Console kind="fuel" tab="Setup"
      action={inSetup ? <Btn disabled={!canOpen} onClick={() => setConfirming(true)}>Open ordering</Btn> : null}
      dialog={confirming && canOpen ? <OpenDialog onClose={() => setConfirming(false)} /> : null}>
      {inSetup && !e.pricesConfirmed ? (
        <Banner tone="warning" icon="alert" title={`Ordering can't open yet: Gas24 hasn't confirmed its ${e.year} prices.`}>
          Gas24 sets and confirms prices on its own console. Once it has, open ordering here.
        </Banner>
      ) : null}
      {canOpen ? <Banner tone="success" icon="check" title={`Gas24 has confirmed its ${e.year} prices.`}>Check the dates and slots, then open ordering.</Banner> : null}
      {!inSetup ? <Banner title={`Ordering opened ${e.orderingOpens}.`}>The settings below are fixed now, because camps plan against them. <Q code="P" /></Banner> : null}

      <SetupForm key={formKey} editable={inSetup} />
    </Console>
  );
}

function SetupForm({ editable }: { editable: boolean }) {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const [f, setF] = useState<Form>(() => formOf(e));
  const saved = formOf(e);

  const errors = {
    cutoff: /^([01]\d|2[0-3]):[0-5]\d$/.test(f.cutoff.trim()) ? null : "Write the time as 18:00.",
    deliveryCharge: /^\d+(\.\d{1,2})?$/.test(f.deliveryCharge.trim()) ? null : "Write an amount in rand, such as 60.",
    sparesPerCamp: whole(f.sparesPerCamp) ? null : "Write a whole number.",
    sparePool: whole(f.sparePool) ? null : "Write a whole number.",
  };
  const blankDate = DATES.some(([k]) => !f.dates[k].trim());
  const valid = !blankDate && Object.values(errors).every((x) => !x);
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
            <h3>Charges and the limit</h3>
            <Field label="Delivery charge per full cylinder, in rand" value={f.deliveryCharge} readOnly={ro} inputMode="decimal"
              error={editable ? errors.deliveryCharge : undefined} hint={!errors.deliveryCharge ? `${rand(Math.round(Number(f.deliveryCharge) * 100))} on every cylinder delivered.` : undefined}
              onChange={editable ? (v) => set({ deliveryCharge: v }) : undefined} />
            <KV rows={[
              ["Limit at a camp", <span key="l">{e.limitKg} kg, fixed <Q code="G6" /></span>],
              ["Handling fee on gas credit", <span key="f">{e.creditFeePct}% <Q code="G17" /></span>],
            ]} />
            <p className="gx-hint">Every cylinder counts at its full size, the camp&apos;s own ones too. The app blocks anything over the limit.</p>
          </Card>
        </div>
      </div>

      {editable ? (
        <div className="gx-row">
          <Btn disabled={!dirty || !valid} onClick={save}>Save settings</Btn>
          {dirty ? <Btn variant="ghost" onClick={() => setF(saved)}>Undo changes</Btn> : null}
          <span className="gx-hint">{dirty ? (valid ? "You have unsaved changes." : "Fix the fields marked above to save.") : "Everything is saved."}</span>
        </div>
      ) : null}

      <Card className="gx-stack">
        <div className="gx-spread">
          <h3>Products and prices</h3>
          <span className="gx-row">
            {e.pricesConfirmed ? <Chip tone="success">Confirmed by Gas24</Chip> : <Chip tone="warning">Not confirmed by Gas24 yet</Chip>}
            <Q code="G20" />
          </span>
        </div>
        <Table head={["Product", "Size", "Gas per cylinder", "Deposit per cylinder"]} rows={e.products.map((p) => ({
          key: p.id,
          cells: [p.label, `${p.kg} kg`, <span key="g" className="gx-num">{rand(p.gas)}</span>, <span key="d" className="gx-num">{rand(p.deposit)}</span>],
        }))} />
        <p className="gx-hint">Gas24 sets these on its own console. Fuel Management can&apos;t change them here.</p>
      </Card>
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
        <li>Prices confirmed by Gas24</li>
        <li>Ordering runs {e.orderingOpens} to {e.orderingCloses}, payment by {e.paymentDeadline}</li>
        <li>Deliveries {e.firstDelivery} to {e.finalCollection}, cut-off {e.cutoff} the day before</li>
      </ul>
      <p>Every Camp Lead gets an email that ordering is open. After this the dates and slots are fixed.</p>
    </Dialog>
  );
}
