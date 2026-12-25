"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Dialog, Field, Q, Signpost, Stat, Table, TextLink } from "@/components/ui.tsx";
import { orderFor } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Camp, Placement } from "@/lib/types.ts";

const FROM: Record<Placement["from"], string> = {
  contributors: "Contributors App",
  wrangler: "Entered by a wrangler",
  lead: "Entered by the Camp Lead",
};

/** Where each project's ERF, camp code and address come from, and a way to enter them by hand
 *  when they don't arrive (decision 040). */
export default function PlacementPage() {
  const { state, dispatch, toast } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const waiting = state.camps.filter((c) => !c.placement);
  const urgent = waiting.filter((c) => orderFor(state, c.id));
  const toCheck = state.camps.filter((c) => c.placement && !c.placement.checked).length;
  const target = state.camps.find((c) => c.id === editing);

  const rows = state.camps.map((c) => {
    const p = c.placement;
    const o = orderFor(state, c.id);
    return {
      key: c.id,
      className: !p && o ? "flagged" : undefined,
      cells: [
        <span key="n"><b>{c.name}</b><br /><span className="gx-hint">{c.kind}</span></span>,
        p?.erf ?? "·", p?.code ?? "·", p?.address ?? "·",
        p ? <span key="f">{FROM[p.from]}<br /><span className="gx-hint">{p.at}</span></span> : <Chip key="f" tone={o ? "warning" : undefined}>Not placed yet</Chip>,
        o ? (o.tagsPrinted ? "Tags printed" : "Has ordered") : <span key="o" className="muted">No order</span>,
        <span key="x" className="gx-row" style={{ gap: 8 }}>
          {p && !p.checked ? <TextLink onClick={() => { dispatch({ type: "CHECK_PLACEMENT", campId: c.id }); toast(`${c.name}'s placement is checked.`); }}>Mark as checked</TextLink> : null}
          {o?.tagsPrinted ? <span className="gx-hint">Fixed</span> : <TextLink onClick={() => setEditing(c.id)}>{p ? "Change" : "Enter"}</TextLink>}
        </span>,
      ],
    };
  });

  return (
    <Console kind="placement" tab="Placement" dialog={target ? <PlaceDialog key={target.id} camp={target} onClose={() => setEditing(null)} /> : null}>
      <p className="muted">Each project&apos;s ERF, camp code and address come from placement. They arrive from the Contributors App when the two are linked. Enter any that don&apos;t. <Q code="G19" /></p>
      <div className="gx-tally">
        <Stat v={state.camps.length - waiting.length} k={`placed, of ${state.camps.length} projects`} />
        <Stat v={urgent.length} k="have ordered gas and aren't placed" tone={urgent.length ? "warn" : ""} />
        <Stat v={toCheck} k="to check, from Camp Leads" tone={toCheck ? "warn" : ""} />
      </div>
      {urgent.length && state.phase === "locked"
        ? <Banner tone="warning" title={`Gas24 can't print tags for ${urgent.map((c) => c.name).join(", ")}.`}>Every tag shows the ERF, camp code and address. The app emails you when ordering closes and any are missing. <Q code="RQ11" /></Banner>
        : null}
      <Card className="gx-stack">
        <h3>Every project</h3>
        <Table head={["Project", "ERF", "Camp code", "Address", "Where it came from", "Gas", ""]} rows={rows} />
      </Card>
      <div className="grid2">
        <Signpost id="placement-late" />
        <Signpost id="placement-check" />
        <Signpost id="placement-moved" />
        <Signpost id="placement-art" />
      </div>
    </Console>
  );
}

function PlaceDialog({ camp, onClose }: { camp: Camp; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const [erf, setErf] = useState(camp.placement?.erf ?? "");
  const [code, setCode] = useState(camp.placement?.code ?? "");
  const [address, setAddress] = useState(camp.placement?.address ?? "");
  const bad = code !== "" && !/^[A-Z]{2,5}$/.test(code);
  const taken = state.camps.find((c) => c.id !== camp.id && c.placement?.code === code);
  const ok = erf.trim() !== "" && address.trim() !== "" && code !== "" && !bad && !taken;
  return (
    <Dialog title={`Place ${camp.name}`} onClose={onClose} actions={<>
      <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
      <Btn disabled={!ok} onClick={() => {
        dispatch({ type: "PLACE", campId: camp.id, erf: erf.trim(), code, address: address.trim(), from: "wrangler" });
        toast(`${camp.name} is placed. Its Camp Lead gets an email.`);
        onClose();
      }}>Save</Btn>
    </>}>
      <Field label="ERF number" value={erf} upper onChange={setErf} placeholder="LDI003" />
      <Field label="Camp code" value={code} upper onChange={setCode} placeholder="LDI" hint="It starts every tag, such as LDI 1/6."
        error={bad ? "2 to 5 letters." : taken ? `${taken.name} has this code.` : undefined} />
      <Field label="Address" value={address} onChange={setAddress} placeholder="9 & B" />
    </Dialog>
  );
}
