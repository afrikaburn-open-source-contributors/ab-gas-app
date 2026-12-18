"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { KgMeter } from "@/components/gas.tsx";
import { GASLEAD_CAMP, HandoverCard, handoverCode, handoverWaiting } from "@/components/onsite.tsx";
import { Banner, Btn, Card, Choice, Code, Empty, Field, Q, Select, TextLink } from "@/components/ui.tsx";
import { atCompound, countsText, handoverFor, heldKg, onSite, orderFor, ownKg, planRow, product, SEAL_LABEL, SLOT_LABEL, SLOT_TIME, stopCheck, tagText } from "@/lib/model.ts";
import { withQueue } from "@/lib/reducer.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";
import type { ProductId, Seal, Slot } from "@/lib/types.ts";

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
  const [code, setCode] = useState("");
  const [noteSel, setNoteSel] = useState<string | null>(null);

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
  const kgOfIds = (ids: string[]) => ids.reduce((a, id) => {
    const c = s.cylinders.find((x) => x.id === id);
    return a + (c ? product(e, c.product).kg : 0);
  }, 0);

  const done = handoverFor(s, camp.id, today, slot);
  const header = (
    <div style={{ textAlign: "center" }}>
      <h1>{camp.name}</h1>
      <div className="gx-erf">{camp.erf}</div>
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

  const own = ownKg(o.own);
  const held = heldKg(s, camp.id);
  const check = stopCheck(s, camp.id, collectIds, deliver);
  const signer = nameSel ?? o.gasLead.name;
  const byPhone = state.demo.signOn === "camp phone";
  const isSigned = byPhone ? /^\d{4}$/.test(code) : signed && signer.trim().length > 0;
  const nothing = !deliver.length && !collectIds.length;
  const note = noteSel ?? `${camp.name} would hold ${check.after} kg after this stop. The crew delivered nothing.`;

  const reason = !check.ok
    ? `That takes ${camp.name} to ${check.after} kg, over ${e.limitKg} kg. Collect more, deliver less, or report a problem.`
    : nothing ? "Tick at least one cylinder to deliver or collect."
      : !isSigned ? (byPhone ? "Type the 4-digit code from the Camp Gas Lead's phone." : "The camp needs to sign, with a name.") : "";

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
      signedBy: byPhone ? o.gasLead.name : signer.trim(), signedOn: state.demo.signOn,
    } });
    toast(state.devices.crew.online ? `Handover at ${camp.name} sent.` : `Handover at ${camp.name} saved. It waits on this phone until the wifi box.`);
    go("/crew");
  };

  const report = () => {
    dispatch({ type: "CREW_EXCEPTION", campId: camp.id, kind: "over_limit", note: note.trim() });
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

      <KgMeter label={`At ${camp.name} after this stop`} own={own} held={Math.max(0, held - own - kgOfIds(collectIds))} add={kgOfIds(deliver)} limit={e.limitKg}>
        <span className="gx-hint">Every cylinder counts at its full size, and so do the camp&apos;s own. <Q code="G6" /></span>
      </KgMeter>

      {!check.ok ? (
        <Card className="gx-stack" style={{ border: "2px solid var(--danger)" }}>
          <h3>Can&apos;t go ahead</h3>
          <p>The camp would be over {e.limitKg} kg. Collect more empties, deliver less, or report it and move on. Fuel Management sorts it out. <Q code="G6" /></p>
          <Field label="What happened" value={note} onChange={setNoteSel} multiline />
          <Btn block variant="danger" disabled={!note.trim()} onClick={report}>Report a problem</Btn>
        </Card>
      ) : (
        <Card className="gx-stack">
          <h3>Sign-off <Q code="RQ3" /></h3>
          {byPhone ? (
            <>
              <Field label={`Handover code from ${o.gasLead.name}'s phone`} value={code} inputMode="numeric" placeholder="4 digits"
                onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 4))}
                hint={camp.id === GASLEAD_CAMP ? `Any 4 digits work in this demo. Ren's phone shows ${handoverCode(today, slot, camp.id)}.` : "Any 4 digits work in this demo."} />
              <p className="gx-hint">The Camp Gas Lead checks the cylinders, then shows the code on their own phone. <TextLink href="/onsite/handover">See Ren&apos;s phone</TextLink></p>
            </>
          ) : (
            <>
              <button type="button" className="gx-sig photo-btn" onClick={() => setSigned(!signed)} aria-pressed={signed}
                aria-label={signed ? "Signed. Tap to clear the signature." : "Tap to sign"}>
                {signed ? <span style={{ fontFamily: "cursive", fontSize: 32, color: "var(--ink)" }}>{signer || "Signed"}</span> : "Camp Gas Lead signs here on the tablet (tap to sign)"}
              </button>
              <Field label="Signed by" value={signer} onChange={setNameSel} />
            </>
          )}
        </Card>
      )}

      <div>
        <Btn block big disabled={!!reason} onClick={confirm}>Confirm handover</Btn>
        {reason ? <span className="gx-btn-reason">{reason}</span> : <span className="gx-btn-reason">{state.devices.crew.online ? "Sends now." : "Saved on this phone. It sends at the wifi box."}</span>}
      </div>
    </SiteApp>
  );
}
