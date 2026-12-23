"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Card, Code, Empty, KV, Q, Select, Signpost, Table, TextLink, Timeline } from "@/components/ui.tsx";
import { campOf, product, SEAL_LABEL, STATE_LABEL, tagText } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { CylState, Cylinder } from "@/lib/types.ts";

const PLACES: CylState[] = ["tagged", "compound", "camp", "collected", "gas24"];

/** Every cylinder, tracked by its tag (GOAL-003, decision 039). */
export default function Cylinders() {
  const { state } = useStore();
  const [find, setFind] = useState("");
  const [place, setPlace] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const e = state.edition;
  const crew = state.devices.crew.lastSync;
  const words = find.trim().toLowerCase();
  const where = (c: Cylinder) => (c.state === "camp" ? `At ${campOf(state, c.campId).name}` : STATE_LABEL[c.state]);
  const list = state.cylinders.filter((c) => {
    const camp = campOf(state, c.campId);
    return (!place || c.state === place) && (!words || `${tagText(camp, c)} ${camp.name}`.toLowerCase().includes(words));
  });
  const picked = state.cylinders.find((c) => c.id === open);

  return (
    <Console kind="fuel" tab="Cylinders">
      <p className="muted">Every cylinder is tracked by its tag, from Gas24&apos;s yard until Gas24 has it back. {crew ? `What happened on site is as of the crew phone's last sync, ${crew}.` : null} <Q code="RQ5" /></p>
      <div className="filters">
        <div className="gx-field"><label htmlFor="find-tag">Tag or camp</label><input id="find-tag" className="gx-input" value={find} onChange={(ev) => setFind(ev.target.value)} placeholder="DHA 3" /></div>
        <Select label="Where it is" value={place} onChange={setPlace} options={[{ value: "", label: "Anywhere" }, ...PLACES.map((p) => ({ value: p, label: STATE_LABEL[p] }))]} />
      </div>
      <div className="cols">
        <Card className="gx-stack">
          <div className="gx-spread"><h3>Cylinders</h3><span className="gx-hint">{list.length} of {state.cylinders.length}</span></div>
          {list.length ? (
            <Table head={["Tag", "Camp", "Gas and size", "Where it is", "Since", ""]} rows={list.map((c) => ({
              key: c.id,
              cells: [
                <Code key="t" code={tagText(campOf(state, c.campId), c)} />,
                campOf(state, c.campId).name,
                product(e, c.product).label,
                <span key="w">{where(c)}{c.seal ? <><br /><span className="gx-hint">{SEAL_LABEL[c.seal]}</span></> : null}</span>,
                c.moves[c.moves.length - 1]?.at,
                <TextLink key="x" onClick={() => setOpen(c.id)}>History</TextLink>,
              ],
            }))} />
          ) : <Empty>{state.cylinders.length ? "No cylinder matches." : "No cylinders are tagged yet. They appear once Gas24 prints tags."}</Empty>}
        </Card>
        <div className="gx-stack">
          <Card className="gx-stack">
            {picked ? (
              <>
                <div className="gx-spread"><h3>History</h3><Code code={tagText(campOf(state, picked.campId), picked)} /></div>
                <KV rows={[["Cylinder", product(e, picked.product).label], ["Camp", campOf(state, picked.campId).name], ["Now", where(picked)]]} />
                <Timeline items={picked.moves.map((m, i) => ({ state: i === picked.moves.length - 1 ? "now" : "done", title: m.what, small: m.at }))} />
              </>
            ) : <Empty>Choose History to see every move a cylinder made.</Empty>}
          </Card>
          <Signpost id="cylinder-lost" />
        </div>
      </div>
    </Console>
  );
}
