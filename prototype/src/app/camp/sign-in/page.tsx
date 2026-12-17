"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Btn, QBox } from "@/components/ui.tsx";
import { useGo, useStore } from "@/lib/store.tsx";

export default function SignIn() {
  const { dispatch } = useStore();
  const go = useGo();
  const enter = () => {
    dispatch({ type: "SET_AUTH", auth: true });
    dispatch({ type: "SET_ACTIVE_CAMP", campId: "camp-404" });
    go("/camp");
  };
  return (
    <PhoneApp bare>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 56 }}>
        <div style={{ textAlign: "center" }}>
          <span className="gx-emblem" style={{ width: 64, height: 64, fontSize: 22, margin: "0 auto 16px" }}>AB</span>
          <h1>Gas</h1>
          <p className="muted" style={{ marginTop: 8 }}>Order your camp&apos;s gas from Gas24 once, before the event. Fuel Management brings it to your camp, a few cylinders at a time.</p>
        </div>
        <div className="gx-stack">
          <Btn block onClick={enter}>Continue with your AfrikaBurn account</Btn>
          <p className="gx-hint" style={{ textAlign: "center" }}>The same login as the Contributors App. Your camp, its code and your ERF come from there. In this demo it signs you in as Alice Hatter, Camp Lead of Camp 404.</p>
        </div>
        <QBox code="G19">
          <p style={{ fontSize: 14 }}>If the Contributors App link isn&apos;t ready in time, the Gas App waits for it: there&apos;s no separate sign-up.</p>
        </QBox>
      </div>
    </PhoneApp>
  );
}
