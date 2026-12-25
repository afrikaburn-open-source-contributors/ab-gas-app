"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { EXCEPTION_LABEL } from "@/components/fuel.tsx";
import { HandoverCard, handoverWaiting } from "@/components/onsite.tsx";
import { Banner, Btn, Card, Choice, Code, Empty, Field, Photo, Q, Select, Signpost, TextLink } from "@/components/ui.tsx";
import { atCompound, countsText, handoverFor, onSite, orderFor, planRow, product, SEAL_LABEL, SLOT_LABEL, SLOT_TIME, tagText } from "@/lib/model.ts";
import { withQueue } from "@/lib/reducer.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";
import type { Exception, ProductId, Seal, Slot } from "@/lib/types.ts";

const SEALS: Seal[] = ["sealed", "part", "empty"];

export default function CrewStop() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const campId = useParam("camp");
  const slot: Slot = useParam("slot") === "pm" ? "pm" : "am";
  const [deliverSel, setDeliverSel] = useState<string[] | null>(null);
  const [collectSel, setCollectSel] = useState<Record<string, Seal> | null>(null);
  const [signed, setSigned] = useState(false);
  const [nameSel, setNameSel] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [kind, setKind] = useState<Exception["kind"]>("missed");
  const [note, setNote] = useState("");

  const s = withQueue(state, "crew");
  const e = s.edition;
  const today = s.clock.day;
  const camp = s.camps.find((c) => c.id === campId);
  const o = camp ? orderFor(s, camp.id) : undefined;
  const active = s.phase === "operations" || s.phase === "settling";
  const row = o ? planRow(o, today, slot) : undefined;
  const finalVisit = !row && today === e.finalCollection;

  if (!camp || !o || !active || (!row && !finalVisit)) {
    return (
      <SiteApp device="crew" title="Stop" back="/crew">
        <Empty>{camp ? `No ${SLOT_LABEL[slot].toLowerCase()} visit to ${camp.name} today.` : "That stop isn't in this moment of the demo."}</Empty>
        <Btn block variant="secondary" href="/crew">Back to today&apos;s runs</Btn>
      </SiteApp>
    );
  }

  const tag = (id: string) => {
    const c = s.cylinders.find((x) => x.id === id);
    return c ? tagText(camp, c) : id;
  };

  const done = handoverFor(s, camp.id, today, slot);
  const header = (
    <div style={{ textAlign: "center" }}>
      <h1>{camp.name}</h1>
      <div className="gx-erf">{camp.placement?.erf}</div>
      <div><b>{camp.placement?.address}</b></div>
      <div>{today}, {SLOT_LABEL[slot].toLowerCase()}, {SLOT_TIME[slot]}</div>
    </div>
  );

  if (done) {
    return (
      <SiteApp device="crew" title="Stop" back="/crew">
        {header}
        <Banner tone="success" icon="check" title="Handed over.">{handoverWaiting(state, camp.id, today, slot) ? "It waits on this phone until the wifi box." : "Fuel Management has it."}</Banner>
        <HandoverCard s={s} h={done} waiting={handoverWaiting(state, camp.id, today, slot)} />
        <Btn block big href="/crew">Back to today&apos;s runs</Btn>
      </SiteApp>
    );
  }

  const products = row ? (Object.keys(row.counts) as ProductId[]).filter((id) => (row.counts[id] ?? 0) > 0) : [];
  const candidates = products.flatMap((id) => atCompound(s, camp.id, id));
  const planned = products.flatMap((id) => atCompound(s, camp.id, id).slice(0, row?.counts[id] ?? 0)).map((c) => c.id);
  const deliver = deliverSel ?? planned;
  const atCamp = onSite(s, camp.id);
  const collect: Record<string, Seal> = collectSel ?? (finalVisit ? Object.fromEntries(atCamp.map((c) => [c.id, "empty" as Seal])) : {});
  const collectIds = Object.keys(collect);

  const signer = nameSel ?? o.gasLead.name;
  const isSigned = refused ? photo : signed && signer.trim().length > 0;
  const nothing = !deliver.length && !collectIds.length;

  const needsPhoto = kind === "damaged" || kind === "leak";
  const reason = nothing ? "Tick at least one cylinder to deliver or collect."
      : !isSigned ? (refused ? "Take a photo first." : "The camp needs to sign, with a name.") : "";

  const toggleDeliver = (id: string) => setDeliverSel(deliver.includes(id) ? deliver.filter((x) => x !== id) : [...deliver, id]);
  const toggleCollect = (id: string) => {
    const next = { ...collect };
    if (id in next) delete next[id];
    else next[id] = "empty";
    setCollectSel(next);
  };

  const confirm = () => {
    dispatch({ type: "CREW_HANDOVER", record: {
      campId: camp.id, day: today, slot, delivered: deliver,
      collected: collectIds.map((id) => ({ id, seal: collect[id] })),
      signedBy: refused ? "" : signer.trim(), proof: refused ? "photo" : "signature",
    } });
    toast(state.devices.crew.online ? `Handover at ${camp.name} sent.` : `Handover at ${camp.name} saved. It waits on this phone until the wifi box.`);
    go("/crew");
  };

  const report = () => {
    dispatch({ type: "CREW_EXCEPTION", campId: camp.id, kind, note: note.trim() });
    toast(state.devices.crew.online ? "Problem sent to Fuel Management." : "Problem saved. It reaches Fuel Management at the wifi box.");
    go("/crew");
  };

  return (
    <SiteApp device="crew" title="Stop" back="/crew">
      {header}

      <Card className="gx-stack">
        <h3>Deliver</h3>
        {row ? <p>Planned: {countsText(e, row.counts)}</p> : <p className="muted">Final collection: nothing to deliver.</p>}
        {candidates.map((c) => (
          <Choice key={c.id} label={<Code code={tagText(camp, c)} />} sub={product(e, c.product).label}
            selected={deliver.includes(c.id)} onToggle={() => toggleDeliver(c.id)} />
        ))}
        {row && candidates.length < planned.length ? <span className="gx-error">Some planned cylinders aren&apos;t at the compound.</span> : null}
        {row && !candidates.length ? <span className="gx-error">None of this camp&apos;s cylinders are at the compound. Tell Fuel Management.</span> : null}
      </Card>

      <Card className="gx-stack">
        <h3>Collect</h3>
        {atCamp.length ? atCamp.map((c) => {
          const picked = c.id in collect;
          return (
            <div key={c.id} className="gx-stack" style={{ gap: 6 }}>
              <Choice label={<Code code={tagText(camp, c)} />} sub={product(e, c.product).label} selected={picked} onToggle={() => toggleCollect(c.id)} />
              {picked ? (
                <Select label={`State of ${tag(c.id)}`} value={collect[c.id]}
                  options={SEALS.map((x) => ({ value: x, label: SEAL_LABEL[x] }))}
                  onChange={(v) => setCollectSel({ ...collect, [c.id]: v as Seal })} />
              ) : null}
            </div>
          );
        }) : <p className="muted">No Gas24 cylinders at this camp.</p>}
        <p className="gx-hint">Tick each cylinder by its tag number: tags have no QR code. <Q code="RQ5" /></p>
      </Card>

      <Signpost id="stop-tags" />
      {o.uses.includes("flame") ? <Signpost id="stop-flame" /> : null}

      <Card className="gx-stack">
        <h3>Sign-off <Q code="RQ3" /></h3>
        <p className="gx-hint">Hand this phone or tablet to the Camp Gas Lead. They check the tags above, then sign here.</p>
        {refused ? (
          <div className="gx-photos"><Photo label="Cylinders at the camp" has={photo} req onToggle={() => setPhoto(!photo)} /></div>
        ) : (
          <>
            <button type="button" className="gx-sig photo-btn" onClick={() => setSigned(!signed)} aria-pressed={signed}
              aria-label={signed ? "Signed. Tap to clear the signature." : "Tap to sign"}>
              {signed ? <span style={{ fontFamily: "cursive", fontSize: 32, color: "var(--ink)" }}>{signer || "Signed"}</span> : "Camp Gas Lead signs here (tap to sign)"}
            </button>
            <Field label="Signed by" value={signer} onChange={setNameSel} />
          </>
        )}
        <TextLink onClick={() => { setRefused(!refused); setSigned(false); setPhoto(false); }}>{refused ? "They will sign after all" : "They won't sign: take a photo instead"}</TextLink>
        <Signpost id="stop-signer" at="parent" />
        <Signpost id="stop-photo" at="parent" />
      </Card>

      <div>
        <Btn block big disabled={!!reason} onClick={confirm}>Confirm handover</Btn>
        {reason ? <span className="gx-btn-reason">{reason}</span> : <span className="gx-btn-reason">{state.devices.crew.online ? "Sends now." : "Saved on this phone. It sends at the wifi box."}</span>}
      </div>

      {reporting ? (
        <Card className="gx-stack" style={{ border: "2px solid var(--danger)" }}>
          <h3>Report a problem</h3>
          <Select label="What's wrong?" value={kind} onChange={(v) => { setKind(v as Exception["kind"]); setPhoto(false); }}
            options={(Object.keys(EXCEPTION_LABEL) as Exception["kind"][]).map((k) => ({ value: k, label: EXCEPTION_LABEL[k] }))} />
          {kind === "leak" ? <Banner tone="danger" icon="alert" title="Do this first.">Turn off the valve, move people away, and go to the emergency point or Rangers. <Q code="P" /></Banner> : null}
          {needsPhoto ? <div className="gx-photos"><Photo label="The cylinder" has={photo} req onToggle={() => setPhoto(!photo)} /></div> : null}
          <Field label="What happened" value={note} onChange={setNote} multiline placeholder="For example: nobody was at the camp, so we delivered nothing." />
          <p className="gx-hint">This records the problem, not a handover. Fuel Management reschedules a missed stop.</p>
          <Btn block variant="danger" disabled={!note.trim() || (needsPhoto && !photo)} onClick={report}>Send to Fuel Management</Btn>
          <Btn block variant="ghost" onClick={() => setReporting(false)}>Cancel</Btn>
        </Card>
      ) : <Btn block variant="secondary" onClick={() => { setReporting(true); setPhoto(false); }}>Report a problem</Btn>}
    </SiteApp>
  );
}
