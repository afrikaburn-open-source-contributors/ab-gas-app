"use client";

/* Pieces the Fuel Management console's screens share: counts by product, cylinders grouped by
   camp, the expected-against-counted grid and a camp's tie-on tags. */

import { Fragment, type ReactNode } from "react";
import { campOf, tagText } from "@/lib/model.ts";
import type { Counts, CylState, Cylinder, Edition, Exception, Slot, State } from "@/lib/types.ts";
import { Code } from "./ui.tsx";

export const EXCEPTION_LABEL: Record<Exception["kind"], string> = {
  missed: "Nobody at the camp",
  access: "Couldn't get there",
  damaged: "Damaged cylinder",
  leak: "Leaking cylinder",
  count: "Count doesn't match",
  other: "Something else",
};

export const RUNS = ["Run A", "Run B", "Run C"];

export function countByProduct(cyls: Cylinder[]): Counts {
  const out: Counts = {};
  for (const c of cyls) out[c.product] = (out[c.product] ?? 0) + 1;
  return out;
}

/** Cylinders in one state, grouped by camp in the camps' own order. Camps with none are left out. */
export function byCamp(s: State, st: CylState): { campId: string; cyls: Cylinder[] }[] {
  return s.camps
    .map((c) => ({ campId: c.id, cyls: s.cylinders.filter((x) => x.campId === c.id && x.state === st).sort((a, b) => a.n - b.n) }))
    .filter((g) => g.cyls.length > 0);
}

/** "Tue 27 Apr, 14:40" falls in the afternoon slot. */
export function slotOf(at: string): Slot {
  const time = at.split(", ")[1] ?? "00:00";
  return Number(time.split(":")[0]) < 12 ? "am" : "pm";
}

/** Two numbers for each product, in the gx-count layout: what was expected against what is there.
 *  A difference is written out in words, never shown by colour alone. */
export function CountGrid({ edition, left, right, leftLabel, rightLabel, label }: {
  edition: Edition; left: Counts; right: Counts; leftLabel: string; rightLabel: string; label: string;
}) {
  const products = edition.products.filter((p) => (left[p.id] ?? 0) > 0 || (right[p.id] ?? 0) > 0);
  const sum = (c: Counts) => products.reduce((a, p) => a + (c[p.id] ?? 0), 0);
  const diffText = (l: number, r: number): ReactNode => (l === r ? null : <span className="diff"> {Math.abs(l - r)} {r < l ? "short" : "extra"}</span>);
  return (
    <div className="gx-count" role="group" aria-label={label}>
      <span className="gx-hint">Product</span><span className="gx-hint">{leftLabel}</span><span className="gx-hint">{rightLabel}</span>
      {products.map((p) => {
        const l = left[p.id] ?? 0;
        const r = right[p.id] ?? 0;
        return (
          <Fragment key={p.id}>
            <span>{p.label}{diffText(l, r)}</span><b>{l}</b><b>{r}</b>
          </Fragment>
        );
      })}
      <span><b style={{ fontSize: 14, textAlign: "left" }}>All products</b>{diffText(sum(left), sum(right))}</span><b>{sum(left)}</b><b>{sum(right)}</b>
    </div>
  );
}

/** A camp's cylinders as their tie-on tags, "DHA 3/8". */
export function TagList({ s, cyls }: { s: State; cyls: Cylinder[] }) {
  return (
    <span className="wrap-row">
      {cyls.map((c) => <Code key={c.id} code={tagText(campOf(s, c.campId), c)} />)}
    </span>
  );
}
