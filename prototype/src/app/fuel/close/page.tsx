"use client";

import { useState, type ReactNode } from "react";
import { Console } from "@/components/frames.tsx";
import { byCamp, countByProduct, CountGrid, TagList } from "@/components/fuel.tsx";
import { Btn, Card, Dialog, Empty, Q, Signpost, Table, Timeline } from "@/components/ui.tsx";
import { campOf, countsText, erfText, refundsOpen, SEAL_LABEL } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Counts, ReturnCount, Seal } from "@/lib/types.ts";

type Step = "end" | "return" | "close";

const SEALS: Seal[] = ["sealed", "part", "empty"];

type TlState = "done" | "now" | "todo";
const DONE: TlState = "done";
const NOW: TlState = "now";
const TODO: TlState = "todo";

function returnCounts(list: ReturnCount[], key: "expected" | "counted"): Counts {
  const out: Counts = {};
  for (const r of list) out[r.product] = r[key];
  return out;
}

export default function FuelClose() {
  const { state, dispatch, toast } = useStore();
  const e = state.edition;
  const [confirm, setConfirm] = useState<Step | null>(null);
  const phase = state.phase;
  const returns = state.returns;

  const out = byCamp(state, "camp");
  const outCount = out.reduce((a, g) => a + g.cyls.length, 0);
  const owed = refundsOpen(state);
  const invoiceless = state.orders.filter((o) => o.signedOff && !o.invoice);
  const back = state.cylinders.filter((c) => c.state === "collected" || c.state === "gas24");
  const neverDelivered = countByProduct(state.cylinders.filter((c) => c.state === "compound"));
  const crewSync = state.devices.crew.lastSync;

  let action: ReactNode = null;
  if (phase === "operations") action = <Btn onClick={() => setConfirm("end")}>End deliveries</Btn>;
  else if (phase === "settling" && !returns) action = <Btn onClick={() => setConfirm("return")}>Send back to Gas24</Btn>;
  else if (returns && phase !== "closed") action = <Btn disabled={!returns.confirmed || owed.length > 0} onClick={() => setConfirm("close")}>Close the year</Btn>;

  const steps: { done: boolean; now: boolean; title: string; small: ReactNode }[] = [
    {
      done: phase === "settling" || phase === "closed", now: phase === "operations", title: "End deliveries",
      small: phase === "settling" || phase === "closed" ? "Done. Camps with cylinders still out were emailed." : `After the final collection on ${e.finalCollection}. Camps with cylinders still out get an email.`,
    },
    {
      done: !!returns, now: phase === "settling" && !returns, title: "Send everything collected back to Gas24",
      small: returns ? `Sent ${returns.at}.` : "Cylinders never delivered go back too, still sealed.",
    },
    {
      done: !!returns?.confirmed, now: !!returns && !returns.confirmed, title: "Gas24 counts what came back, by product",
      small: returns?.confirmed ? `Counted ${returns.confirmed}.` : returns ? <>Waiting for Gas24. The year can&apos;t close until it has counted. <Q code="G11" /></> : <>Gas24 counts on its own console. <Q code="G11" /></>,
    },
    {
      done: !!returns?.confirmed && !owed.length, now: !!returns?.confirmed && owed.length > 0, title: "Gas24 signs off and refunds every camp",
      small: returns?.confirmed && owed.length ? <>{owed.length} {owed.length === 1 ? "refund is" : "refunds are"} still open. The year can&apos;t close until every one is recorded. <Q code="G12" /></> : "Deposits, and unused sealed gas less the handling fee.",
    },
    {
      done: phase === "closed", now: !!returns?.confirmed && !owed.length && phase !== "closed", title: "Close the year",
      small: "Once every refund is closed out.",
    },
  ];

  const sealCounts = (s: Seal): Counts => countByProduct(back.filter((c) => c.seal === s));
  const bySeal = SEALS.map((s) => [s, sealCounts(s)] as const);
  const productsBack = e.products.filter((p) => back.some((c) => c.product === p.id));

  let dialog = null;
  if (confirm) {
    const content: Record<Step, { title: string; body: ReactNode; button: string; done: string; run: () => void }> = {
      end: {
        title: "End deliveries?",
        body: outCount
          ? <p>{outCount} {outCount === 1 ? "cylinder is" : "cylinders are"} still at {out.length} {out.length === 1 ? "camp" : "camps"}. Their Camp Leads get an email that Fuel Management is collecting them, and that they can return a cylinder to Gas24 themselves for its deposit.</p>
          : <p>Every cylinder is back from the camps. No more deliveries go out after this.</p>,
        button: "End deliveries", done: "Deliveries ended.", run: () => dispatch({ type: "END_DELIVERIES" }),
      },
      return: {
        title: "Send everything back to Gas24?",
        body: <p>{back.length} collected {back.length === 1 ? "cylinder goes" : "cylinders go"} back to Gas24{Object.keys(neverDelivered).length ? `, with ${countsText(e, neverDelivered)} never delivered, still sealed` : ""}. Cylinders still at camps stay out: those camps return them to Gas24 themselves.</p>,
        button: "Send back to Gas24", done: "Sent back. Gas24 counts them next.", run: () => dispatch({ type: "RETURN_TO_GAS24" }),
      },
      close: {
        title: `Close the ${e.year} gas year?`,
        body: <p>Every refund is recorded. {outCount ? `${outCount} ${outCount === 1 ? "cylinder is" : "cylinders are"} still out, with the deposit held. ` : ""}{invoiceless.length ? `Gas24 hasn't added its invoice for ${invoiceless.map((o) => campOf(state, o.campId).name).join(", ")}.` : "Every camp has Gas24's full invoice."}</p>,
        button: "Close the year", done: `The ${e.year} gas year is closed.`, run: () => dispatch({ type: "CLOSE_YEAR" }),
      },
    };
    const c = content[confirm];
    dialog = (
      <Dialog title={c.title} onClose={() => setConfirm(null)} actions={<>
        <Btn variant="secondary" onClick={() => setConfirm(null)}>Cancel</Btn>
        <Btn onClick={() => { c.run(); setConfirm(null); toast(c.done); }}>{c.button}</Btn>
      </>}>
        {c.body}
      </Dialog>
    );
  }

  return (
    <Console kind="fuel" tab="Close" action={action} dialog={dialog}>
      <div className="cols">
        <div className="gx-stack">
          <Card className="gx-stack">
            <div className="gx-spread"><h3>Still at camps</h3><Q code="G10" /></div>
            {out.length ? (
              <Table head={["Camp", "ERF", "Cylinders", "Tags"]} rows={out.map(({ campId, cyls }) => {
                const camp = campOf(state, campId);
                return { key: campId, cells: [<b key="n">{camp.name}</b>, erfText(camp), <span key="c" className="gx-num">{cyls.length}</span>, <TagList key="t" s={state} cyls={cyls} />] };
              })} />
            ) : <Empty>No Gas24 cylinders are out at camps.</Empty>}
            <p className="gx-hint">A camp can return a cylinder to Gas24 at any time for its deposit, also after the event. Fuel Management chases cylinders until {e.finalCollection}.</p>
            <p className="gx-asof">{crewSync ? `As of the crew phone's last sync, ${crewSync}.` : "The crew phone hasn't synced yet."}</p>
          </Card>

          <Card className="gx-stack">
            <div className="gx-spread"><h3>Collected</h3><span className="gx-hint">By product and seal</span></div>
            {back.length ? (
              <Table head={["Product", ...SEALS.map((s) => SEAL_LABEL[s]), "All"]} rows={productsBack.map((p) => ({
                key: p.id,
                cells: [p.label, ...bySeal.map(([s, c]) => <span key={s} className="gx-num">{c[p.id] ?? "·"}</span>), <b key="a" className="gx-num">{back.filter((x) => x.product === p.id).length}</b>],
              }))} />
            ) : <Empty>Nothing collected yet.</Empty>}
            {Object.keys(neverDelivered).length ? <p className="gx-hint">Never delivered, still at the compound: {countsText(e, neverDelivered)}. They go back to Gas24 sealed.</p> : null}
            <p className="gx-hint">Only sealed-full cylinders earn their gas back, less the handling fee. <Q code="G17" /></p>
          </Card>

          {returns ? (
            <Card className="gx-stack">
              <div className="gx-spread"><h3>Gas24&apos;s count</h3><Q code="G11" /></div>
              {returns.confirmed ? (
                <CountGrid edition={e} left={returnCounts(returns.counts, "expected")} right={returnCounts(returns.counts, "counted")}
                  leftLabel="Sent back" rightLabel="Gas24 counted" label="What went back against Gas24's count" />
              ) : (
                <p>Sent back {returns.at}: {countsText(e, returnCounts(returns.counts, "expected"))}. Waiting for Gas24 to count them.</p>
              )}
              {returns.counts.filter((r) => r.note).map((r) => <p key={r.product} className="gx-hint">{e.products.find((p) => p.id === r.product)?.label}: {r.note}</p>)}
            </Card>
          ) : null}
        </div>

        <Card className="gx-stack">
          <h3>Closing the year</h3>
          <Timeline items={steps.map((s) => ({ state: s.done ? DONE : s.now ? NOW : TODO, title: s.title, small: s.small }))} />
          {returns?.confirmed && owed.length ? (
            <Table head={["Refund still open", "Where it is"]} rows={owed.map((o) => ({ key: o.ref, cells: [campOf(state, o.campId).name, o.signedOff ? "Signed off, not paid yet" : "Waiting for Gas24's sign-off"] }))} />
          ) : null}
          <Signpost id="refund-deadline" at="parent" />
          {phase === "closed" ? <p className="gx-hint">The year is closed. Statements are with the Camp Leads.</p> : null}
        </Card>
      </div>
    </Console>
  );
}
