"use client";

import { SiteApp } from "@/components/frames.tsx";
import { currentVisit, GASLEAD_CAMP, HandoverCard, handoverCode, TagList } from "@/components/onsite.tsx";
import { Alt, Banner, Card, Empty, Icon, Q, QBox } from "@/components/ui.tsx";
import { atCompound, campOf, countsText, handoverFor, onSite, orderFor, SLOT_LABEL, SLOT_TIME } from "@/lib/model.ts";
import { withQueue } from "@/lib/reducer.ts";
import { useStore } from "@/lib/store.tsx";
import type { ProductId, Slot, State } from "@/lib/types.ts";

export default function SignHandover() {
  const { state, dispatch } = useStore();
  const s = withQueue(state, "gaslead");
  const e = s.edition;
  const camp = campOf(s, GASLEAD_CAMP);
  const o = orderFor(s, camp.id);
  const signOn: State["demo"]["signOn"] = state.demo.signOn;
  const today = s.clock.day;

  const switcher = (
    <QBox code="RQ3">
      <p>Where does the camp sign for a handover? Switch to compare.</p>
      <Alt value={signOn} options={[["tablet", "Fuel Management tablet"], ["camp phone", "Camp Gas Lead's phone"]]}
        onChange={(v) => dispatch({ type: "SET_SIGN_ON", signOn: v })} />
    </QBox>
  );

  if (!o) {
    return (
      <SiteApp device="gaslead" title="Sign for a handover" back="/onsite">
        {switcher}
        <Empty>Camp 404 hasn&apos;t ordered gas yet.</Empty>
      </SiteApp>
    );
  }

  const onDays = s.phase === "operations" || s.phase === "settling";
  const row = onDays ? currentVisit(o, today, s.clock.minutes) : undefined;
  const atCamp = onSite(s, camp.id);
  const finalVisit = onDays && !row && today === e.finalCollection && (atCamp.length > 0 || !!handoverFor(s, camp.id, today, "am"));
  const slot: Slot | undefined = row?.slot ?? (finalVisit ? "am" : undefined);
  const done = slot ? handoverFor(s, camp.id, today, slot) : undefined;
  const bringing = row
    ? (Object.entries(row.counts) as [ProductId, number | undefined][]).flatMap(([id, n]) => atCompound(s, camp.id, id).slice(0, n ?? 0).map((c) => c.id))
    : [];
  const past = s.handovers.filter((h) => h.campId === camp.id).slice().reverse();

  const visitLine = slot ? `${today}, ${SLOT_LABEL[slot].toLowerCase()}, ${SLOT_TIME[slot]}` : "";

  return (
    <SiteApp device="gaslead" title="Sign for a handover" back="/onsite">
      {switcher}

      {!slot ? (
        <Banner title="No visit for Camp 404 right now.">{onDays ? "Today's plan has no visit for your camp." : `Deliveries start ${e.firstDelivery}.`}</Banner>
      ) : done ? (
        <Banner tone="success" icon="check" title="This visit is signed for.">{visitLine}. See it below.</Banner>
      ) : signOn === "tablet" ? (
        <Card className="gx-stack">
          <h3>This visit: {visitLine}</h3>
          <p>{row ? countsText(e, row.counts) : "Final collection: nothing to deliver."}</p>
          <Banner icon="phone" title="Nothing happens on this phone.">
            The crew carries a Fuel Management tablet. When they reach Camp 404, Ren checks the tags and signs on the tablet.
          </Banner>
        </Card>
      ) : (
        <Card className="gx-stack">
          <h3>This visit: {visitLine}</h3>
          <div className="gx-stack" style={{ gap: 4, textAlign: "center" }}>
            <span className="gx-label">Handover code</span>
            <span className="gx-erf gx-num" aria-label={`Handover code ${handoverCode(today, slot, camp.id).split("").join(" ")}`}>
              {handoverCode(today, slot, camp.id)}
            </span>
            <span className="gx-hint">Check the cylinders first. Then show this code to the crew: they type it into their phone to sign for Camp 404. <Q code="P" /></span>
          </div>
          <div>
            <span className="gx-label">The crew brings</span>
            <div style={{ marginTop: 4 }}>{row ? <>{countsText(e, row.counts)}: <TagList s={s} ids={bringing} none="Tags not known yet" /></> : "Nothing. This is the final collection."}</div>
          </div>
          <div>
            <span className="gx-label">Hand back your empties</span>
            <div style={{ marginTop: 4 }}><TagList s={s} ids={atCamp.map((c) => c.id)} none="No Gas24 cylinders at your camp" /></div>
            <span className="gx-hint">The crew takes what you hand back and notes for each one whether it&apos;s sealed full, part used or empty.</span>
          </div>
          <p className="gx-hint">
            <Icon name="wifioff" size={16} /> This phone can&apos;t hear from the crew&apos;s phone out here, so this is the plan as of your last sync. Check the tag numbers on the cylinders: there is no QR code. <Q code="RQ5" />
          </p>
        </Card>
      )}

      <section className="gx-stack" aria-labelledby="past">
        <h3 id="past">Past handovers</h3>
        {past.length ? past.map((h) => <HandoverCard key={h.id} s={s} h={h} />) : <Empty>No handovers yet.</Empty>}
        <p className="gx-hint">Only handovers that reached the wifi box show here. The crew&apos;s phone sends them when it syncs.</p>
      </section>
    </SiteApp>
  );
}
