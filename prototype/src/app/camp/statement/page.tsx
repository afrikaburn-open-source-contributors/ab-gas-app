"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { ApprovalChip, OrderSummary, PayChip, StatementTable } from "@/components/gas.tsx";
import { Banner, Btn, Card, Code, Empty, KV, Q, Table } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campOf, orderDue, orderFor, paid, product, STATE_LABEL, statement, tagText } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function CampStatement() {
  const { state } = useStore();
  const camp = campOf(state, state.activeCampId);
  const e = state.edition;
  const o = orderFor(state, camp.id);

  if (!o) {
    return (
      <PhoneApp title="Statement" tab="statement">
        <Empty>You haven&apos;t ordered gas yet, so there&apos;s nothing to show.</Empty>
        {state.phase === "ordering" ? <Btn block href="/camp/order">Order gas</Btn> : null}
      </PhoneApp>
    );
  }

  const due = orderDue(state, o);
  const got = paid(o);
  const after = state.phase === "settling" || state.phase === "closed";

  if (!after) {
    return (
      <PhoneApp title="Statement" tab="statement">
        <div className="gx-spread"><h1>What you&apos;ve paid</h1><Code code={o.ref} /></div>
        <Card className="gx-stack">
          <div className="gx-spread"><h3>Your order</h3><span className="gx-row"><ApprovalChip o={o} /><PayChip s={state} o={o} /></span></div>
          <OrderSummary edition={e} lines={o.lines} own={o.own} credit={camp.credit} />
        </Card>
        <Card className="gx-stack">
          <h3>Payments to Gas24</h3>
          {o.payments.length ? (
            <Table head={["Date", "How", "Reference", "Amount"]}
              rows={o.payments.map((p) => [p.date, p.method === "Gateway" ? "Card" : "EFT", <Code key="r" code={p.reference} />, rand(p.amount)])} />
          ) : (
            <p>Nothing paid yet. {o.approval === "approved" ? `Pay Gas24 by ${e.paymentDeadline}.` : "You can pay once AfrikaBurn approves your order."} <Q code="AB" /></p>
          )}
          <KV rows={[["Paid", rand(got)], ["Still to pay", rand(Math.max(0, due - got))]]} />
          <p className="gx-hint">Gas24 sends its own invoice, with VAT. <Q code="G2" /></p>
        </Card>
        <p className="gx-hint">Your statement comes after the final collection on {e.finalCollection}: your deposits back for every cylinder returned, and gas back for sealed-full ones.</p>
      </PhoneApp>
    );
  }

  const st = statement(state, o);
  const out = state.cylinders.filter((c) => c.campId === camp.id && !c.spare && c.state !== "gas24" && c.state !== "collected")
    .sort((a, b) => a.n - b.n);
  const held = out.reduce((a, c) => a + product(e, c.product).deposit, 0);
  const counted = state.returns?.confirmed;

  return (
    <PhoneApp title="Statement" tab="statement">
      <div className="gx-spread"><h1>Your statement</h1><Code code={o.ref} /></div>

      {counted
        ? <Banner tone="success" title={`Gas24 counted the returns on ${counted}.`} icon="check">These are the final numbers. <Q code="G11" /></Banner>
        : <Banner title="Gas24 hasn't counted the returns yet." icon="clock">These numbers can still change once Gas24 counts what came back, by product. <Q code="G11" /></Banner>}

      <Card className="gx-stack">
        <h3>What comes back</h3>
        <StatementTable s={state} o={o} />
        <p className="gx-hint">Sealed-full cylinders earn their gas back, at the price you paid, less a {e.creditFeePct}% handling fee. Part-used and empty ones earn back only the deposit. <Q code="G17" /></p>
      </Card>

      <Card className="gx-stack">
        <h3>How you get it</h3>
        {o.refundPref === "refund"
          ? <p>Gas24 refunds {rand(st.back)} to you{counted ? "." : " once it has counted the returns."}</p>
          : <p>Gas24 keeps {rand(st.back)} as credit for {e.year + 1}. <Q code="G12" /></p>}
        <KV rows={[["You paid", rand(got)], ["Back to you", rand(st.back)]]} />
      </Card>

      <Card className="gx-stack">
        <h3>Not back yet</h3>
        {out.length ? <>
          <ul className="gx-stack" style={{ listStyle: "none", margin: 0, padding: 0, gap: 8 }}>
            {out.map((c) => (
              <li key={c.id} className="gx-spread">
                <span className="gx-row"><Code code={tagText(camp, c)} />{product(e, c.product).label}</span>
                <span className="gx-hint">{STATE_LABEL[c.state]}</span>
              </li>
            ))}
          </ul>
          <p>Gas24 holds {rand(held)} in deposits for {out.length === 1 ? "this cylinder" : "these cylinders"}. Return {out.length === 1 ? "it" : "them"} to Gas24 any time, also after the event, and you get the deposit back. <Q code="G10" /></p>
        </> : <p>All your cylinders are back. Thank you.</p>}
      </Card>
    </PhoneApp>
  );
}
