"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { ApprovalChip, PayChip, UseSummary } from "@/components/gas.tsx";
import { Banner, Btn, Card, Choice, Code, Dialog, Empty, Field, KV, Q, Signpost } from "@/components/ui.tsx";
import { campOf, countsText, kgOf, usesText } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Order } from "@/lib/types.ts";

function Decide({ o, decline, onClose }: { o: Order; decline: boolean; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const camp = campOf(state, o.campId);
  const [note, setNote] = useState("");
  const [spoke, setSpoke] = useState(false);
  const [planned, setPlanned] = useState(false);
  const flame = o.uses.includes("flame");
  const missing = decline ? !note.trim() : flame && !(spoke && planned);

  const go = () => {
    if (missing) return;
    if (decline) {
      dispatch({ type: "DECLINE", ref: o.ref, note: note.trim() });
      toast(`Declined ${o.ref}. The Camp Lead gets an email with your note.`);
    } else {
      dispatch({ type: "APPROVE", ref: o.ref, ...(note.trim() ? { note: note.trim() } : {}) });
      toast(`Approved ${o.ref}. The camp can pay Gas24 now.`);
    }
    onClose();
  };

  return (
    <Dialog title={`${decline ? "Decline" : "Approve"} ${camp.name}'s gas order?`} onClose={onClose} actions={<>
      <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      <Btn variant={decline ? "danger" : undefined} disabled={missing} onClick={go}>{decline ? "Decline the order" : "Approve the order"}</Btn>
    </>}>
      <p><Code code={o.ref} /> {countsText(state.edition, o.lines)}, for {usesText(o.uses, o.useNote).toLowerCase()}.</p>
      <p className="muted">
        {decline
          ? "The Camp Lead gets an email with your note. The order gets no tags and no deliveries."
          : "The Camp Lead gets an email to pay Gas24, and Gas24 hears it's approved. Tags are printed only once it's paid."}
      </p>
      {!decline && flame ? (
        <>
          <Choice label="I've checked in with the project" sub="I know what they're doing with the gas" selected={spoke} onToggle={() => setSpoke(!spoke)} />
          <Choice label="They've planned their gas sign-off" sub="A fire safety officer signs off each effect at the event" selected={planned} onToggle={() => setPlanned(!planned)} />
        </>
      ) : null}
      <Field label={decline ? "Why, for the Camp Lead" : "Note, if you want one"} value={note} onChange={setNote} multiline
        error={decline && !note.trim() ? "Say why, so the camp knows what to fix." : undefined}
        hint={decline ? undefined : "For example, when you spoke to the project."} />
    </Dialog>
  );
}

export default function Approvals() {
  const { state } = useStore();
  const e = state.edition;
  const [deciding, setDeciding] = useState<{ ref: string; decline: boolean } | null>(null);

  const waiting = state.orders.filter((o) => o.approval === "pending");
  const rest = state.orders.filter((o) => o.approval !== "pending");
  const target = deciding ? state.orders.find((o) => o.ref === deciding.ref) : undefined;
  const dialog = deciding && target ? <Decide o={target} decline={deciding.decline} onClose={() => setDeciding(null)} /> : null;

  const card = (o: Order) => {
    const camp = campOf(state, o.campId);
    const lead = state.people[camp.leadId];
    return (
      <Card key={o.ref} className="gx-stack">
        <div className="gx-spread">
          <span className="gx-row"><h3>{camp.name}</h3><Code code={o.ref} /></span>
          <span className="gx-row"><ApprovalChip o={o} />{o.approval === "approved" ? <PayChip s={state} o={o} /> : null}</span>
        </div>
        <div className="grid2" style={{ alignItems: "start" }}>
          <KV rows={[
            ["Kind", camp.kind],
            ["Address", camp.placement?.address ?? "Not placed yet"],
            ["ERF", camp.placement?.erf ?? "Not placed yet"],
            ["Camp Lead", `${lead.name}, ${lead.email}`],
            ["Ordered", o.placedAt],
            ["Order", countsText(e, o.lines)],
            ["Gas24 kg ordered", `${kgOf(e, o.lines)} kg`],
          ]} />
          <UseSummary o={o} />
        </div>
        {o.approvalNote ? <p className="gx-hint">{o.approval === "declined" ? "Why it was declined" : "Note"}: {o.approvalNote}</p> : null}
        {o.approval === "pending" ? (
          <div>
            <span className="gx-row">
              <Btn onClick={() => setDeciding({ ref: o.ref, decline: false })}>Approve</Btn>
              <Btn variant="secondary" onClick={() => setDeciding({ ref: o.ref, decline: true })}>Decline</Btn>
            </span>
          </div>
        ) : null}
      </Card>
    );
  };

  return (
    <Console kind="ab" tab="Approvals" dialog={dialog}>
      <p className="muted">
        Check what each order&apos;s gas is for. Kitchen gas is approved automatically; every other order waits here before the camp can pay Gas24. There is no limit on how much a project orders. <Q code="G6" /> <Q code="AB" />{" "}
        AfrikaBurn staff also get a read-only role and a finance role in the Gas App (decision 022).
      </p>

      {waiting.length && state.phase !== "ordering" ? (
        <Banner tone="warning" title="Ordering has closed.">These orders still need a decision before Gas24 can tag them.</Banner>
      ) : null}
      <div className="grid2"><Signpost id="approval-who" at="none" /><Signpost id="order-declined" at="none" /></div>
      <h2>Waiting for you{waiting.length ? `: ${waiting.length}` : ""}</h2>
      {waiting.length
        ? waiting.map(card)
        : <Card><Empty>{state.orders.length ? "Nothing waits for approval." : state.phase === "setup" ? `No orders yet. Ordering opens on ${e.orderingOpens}.` : "No orders yet."}</Empty></Card>}

      {rest.length ? (
        <>
          <h2>Already decided</h2>
          {rest.map(card)}
        </>
      ) : null}

    </Console>
  );
}
