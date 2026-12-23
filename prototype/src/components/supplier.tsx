"use client";

/* Pieces the Gas24 console's screens share: the note about Gas24's login, the Camp Lead of an
   order, what's still owing, why an order can't be tagged yet, its tag print file, and rand
   amounts typed into a field. */

import { rand } from "@/lib/format.ts";
import { campOf, countOf, isPaid, orderDue, paid, tagText } from "@/lib/model.ts";
import type { Order, Person, ProductId, State } from "@/lib/types.ts";
import { Lite, Q } from "./ui.tsx";

/** Shown on every Gas24 screen: how Gas24 signs in, and what it sees of the camps. */
export function Gas24Note() {
  return (
    <Lite icon="lock">
      Gas24 signs in with a supplier account in the Quagga Portal, with one role for orders and tags and one for finance. <Q code="S4" />{" "}
      Gas24 sees each Camp Lead&apos;s name and email, and the Camp Gas Lead&apos;s name and number (decision 020).
    </Lite>
  );
}

export function leadOf(s: State, o: Order): Person {
  return s.people[campOf(s, o.campId).leadId];
}

export function owing(s: State, o: Order): number {
  return Math.max(0, orderDue(s, o) - paid(o));
}

/** Why Gas24 can't print an order's tags yet (decisions 011, 034 and 040), or null when it can. */
export function notClearedReason(s: State, o: Order): string | null {
  if (o.approval === "declined") return "AfrikaBurn declined this order, so it gets no tags.";
  if (o.approval === "pending") return "Waiting for AfrikaBurn to approve this order.";
  if (!isPaid(s, o) && !o.override) return `Unpaid: ${rand(owing(s, o))} still owing.`;
  if (!campOf(s, o.campId).placement) return "Not placed yet: the tags need its ERF, camp code and address.";
  return null;
}

export interface TagLine {
  text: string;
  product: ProductId;
}

/** An order's tag print file: one tag per cylinder ("DHA 3/8"), as printed or as they will be
 *  printed, then the camp's spares numbered on from the total ("DHA 9" to "DHA 12"). */
export function tagFile(s: State, o: Order): { tags: TagLine[]; spares: string[]; printed: boolean } {
  const camp = campOf(s, o.campId);
  const code = camp.placement?.code;
  if (!code) return { tags: [], spares: [], printed: false };
  const total = countOf(o.lines);
  const made = s.cylinders.filter((c) => c.campId === o.campId && !c.spare).sort((a, b) => a.n - b.n);
  const printed = o.tagsPrinted && made.length > 0;
  let tags: TagLine[];
  if (printed) {
    tags = made.map((c) => ({ text: tagText(camp, c), product: c.product }));
  } else {
    // The same numbering Gas24's print run uses: products in list order, then 1 to the total.
    tags = [];
    let n = 0;
    for (const p of s.edition.products) {
      for (let i = 0; i < (o.lines[p.id] ?? 0); i++) {
        n += 1;
        tags.push({ text: `${code} ${n}/${total}`, product: p.id });
      }
    }
  }
  const spares = Array.from({ length: s.edition.sparesPerCamp }, (_, i) => `${code} ${total + i + 1}`);
  return { tags, spares, printed };
}

/** "2760", "2760.50", "R 2 760" or "2 760,50" to cents; null when it isn't an amount. */
export function toCents(v: string): number | null {
  const t = v.replace(/[\sR]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}

/** Cents as a plain number for an input: 276000 is "2760", 276050 is "2760.50". */
export function randInput(cents: number): string {
  return cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100);
}
