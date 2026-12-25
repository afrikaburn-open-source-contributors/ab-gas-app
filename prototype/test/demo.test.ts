import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { rand } from "../src/lib/format.ts";
import { placeNote, placePopover } from "../src/lib/popover.ts";
import { reducer, withQueue, withinOrder, type Action } from "../src/lib/reducer.ts";
import { buildScenario, SCENARIOS } from "../src/lib/scenarios.ts";
import { EDITION, seed } from "../src/lib/seed.ts";
import { SIGNPOSTS } from "../src/lib/signposts.ts";
import {
  changeOpen,
  cleared,
  heldKg,
  nextDay,
  orderFor,
  orderTotals,
  refundsOpen,
  statement,
  tagFields,
} from "../src/lib/model.ts";
import type { GasUse, State } from "../src/lib/types.ts";

const play = (s: State, ...actions: Action[]): State => actions.reduce(reducer, s);
const ref = (s: State, campId: string) => orderFor(s, campId)!.ref;

test("every moment builds, in the order the year runs", () => {
  const phases = SCENARIOS.map((sc) => {
    const s = buildScenario(sc.id);
    assert.equal(s.scenario, sc.id);
    return s.phase;
  });
  assert.deepEqual(phases, ["setup", "ordering", "locked", "locked", "operations", "settling", "settling"]);
});

test("an order's total is gas, deposits and a delivery charge per cylinder", () => {
  // Two LPG 9 kg and six LPG 19 kg, as Camp 404 orders in the demo.
  const t = orderTotals(EDITION, { lpg9: 2, lpg19: 6 });
  assert.equal(t.gas, 2 * 320_00 + 6 * 640_00);
  assert.equal(t.deposits, 2 * 450_00 + 6 * 750_00);
  assert.equal(t.delivery, 8 * EDITION.deliveryCharge);
  assert.equal(rand(t.total), "R 10 360");
});

const OPEN: Action[] = [{ type: "SEND_PRICES" }, { type: "LOCK_PRICES" }, { type: "OPEN_ORDERING" }];

test("ordering can't open until Gas24 locks its prices, and Fuel Management can reject them first (decision 036)", () => {
  assert.equal(play(seed(), { type: "OPEN_ORDERING" }).phase, "setup");
  assert.equal(play(seed(), { type: "LOCK_PRICES" }).edition.prices, "draft", "prices are sent before they lock");
  const rejected = play(seed(), { type: "SEND_PRICES" }, { type: "REJECT_PRICES", note: "Too expensive" }, { type: "LOCK_PRICES" }, { type: "OPEN_ORDERING" });
  assert.equal(rejected.edition.prices, "rejected");
  assert.equal(rejected.phase, "setup");
  const open = play(rejected, ...OPEN);
  assert.equal(open.phase, "ordering");
  // Locked: the price stays as it is while ordering is open.
  const gas = open.edition.products[0].gas;
  assert.equal(play(open, { type: "SET_PRICE", id: open.edition.products[0].id, gas: 1 }).edition.products[0].gas, gas);
});

test("a camp orders and receives as much as it needs, over 100 kg too (decision 033)", () => {
  const plan = [{ day: "Fri 23 Apr", slot: "am" as const, counts: { lpg19: 8 } }];
  const s = play(seed(), ...OPEN, { type: "DRAFT_START", campId: "dust-bunnies" },
    { type: "DRAFT_UPDATE", patch: { lines: { lpg19: 8 }, uses: ["water"], plan, terms: true } }, { type: "PLACE_ORDER" });
  assert.ok(orderFor(s, "dust-bunnies"), "152 kg in one visit is fine");

  const e = play(buildScenario("event"), { type: "DEVICE_ONLINE", device: "crew", online: true });
  // Every Vuurvlieg cylinder at once: 9 of 19 kg. The crew's stop isn't blocked.
  const all = e.cylinders.filter((c) => c.campId === "vuurvlieg").map((c) => c.id);
  const after = play(e, { type: "CREW_HANDOVER", record: { campId: "vuurvlieg", day: "Tue 27 Apr", slot: "pm", delivered: all, collected: [], signedBy: "test", proof: "signature" } });
  assert.equal(heldKg(after, "vuurvlieg"), 171);
});

test("only an all-kitchen order is approved automatically (decision 034)", () => {
  const order = (uses: GasUse[]) => orderFor(play(seed(), ...OPEN, { type: "DRAFT_START", campId: "camp-404" },
    { type: "DRAFT_UPDATE", patch: { lines: { lpg9: 1 }, uses, terms: true } }, { type: "PLACE_ORDER" }), "camp-404");
  assert.equal(order(["kitchen"])?.approval, "approved");
  assert.equal(order(["kitchen"])?.approvedBy, "automatic");
  assert.equal(order(["kitchen", "water"])?.approval, "pending");
  assert.equal(order([]), undefined, "a camp says what the gas is for");
});

test("flame effects can't be ordered without a full gas safety plan (decision 037)", () => {
  const s = play(seed(), ...OPEN, { type: "DRAFT_START", campId: "vuurvlieg" },
    { type: "DRAFT_UPDATE", patch: { lines: { pro19: 1 }, uses: ["flame"], terms: true } }, { type: "PLACE_ORDER" });
  assert.equal(orderFor(s, "vuurvlieg"), undefined);
  const safety = { system: "Two burners", protection: "Fenced", equipment: "Gas hose", photos: 1, drawings: 1, schematic: true };
  const o = orderFor(play(s, { type: "DRAFT_UPDATE", patch: { safety } }, { type: "PLACE_ORDER" }), "vuurvlieg");
  assert.equal(o?.approval, "pending");
  assert.deepEqual(o?.safety, safety);
});

test("tags wait for placement, and carry all seven fields (decisions 038 and 040)", () => {
  let s = buildScenario("locked");
  const waiting = s.orders.find((o) => !s.camps.find((c) => c.id === o.campId)!.placement)!;
  s = play(s, { type: "OVERRIDE", ref: waiting.ref, reason: "test" });
  assert.equal(orderFor(play(s, { type: "PRINT_TAGS", ref: waiting.ref }), waiting.campId)!.tagsPrinted, false);
  const place = (code: string): Action => ({ type: "PLACE", campId: waiting.campId, erf: "ZZZ001", code, address: "9 & B", from: "wrangler" });
  // One camp code, one project.
  assert.equal(play(s, place("DHA")).camps.find((c) => c.id === waiting.campId)!.placement, undefined);
  s = play(s, place("ZZZ"), { type: "PRINT_TAGS", ref: waiting.ref });
  const c = s.cylinders.find((x) => x.campId === waiting.campId)!;
  const fields = tagFields(s, c);
  assert.equal(fields.length, 7);
  assert.ok(fields.every(([, v]) => v), JSON.stringify(fields));
  // The tags carry the placement, so it can't move now.
  assert.equal(play(s, place("YYY")).camps.find((x) => x.id === waiting.campId)!.placement!.code, "ZZZ");
});

test("the plan can't place more cylinders than the order holds: no top-ups (decision 015)", () => {
  assert.equal(withinOrder({ lpg19: 2 }, [{ day: "Fri 23 Apr", slot: "am", counts: { lpg19: 2 } }]), true);
  assert.equal(withinOrder({ lpg19: 2 }, [{ day: "Fri 23 Apr", slot: "am", counts: { lpg19: 2 } }, { day: "Sun 25 Apr", slot: "am", counts: { lpg19: 1 } }]), false);
  const s = buildScenario("ordering");
  const before = orderFor(s, "karoo-kombuis")!.plan;
  const after = play(s, { type: "CHANGE_PLAN", ref: ref(s, "karoo-kombuis"), day: "Thu 29 Apr", slot: "am", counts: { lpg19: 1 }, who: "test" });
  assert.deepEqual(orderFor(after, "karoo-kombuis")!.plan, before);
});

test("no tags are printed until AfrikaBurn approves and the camp pays, unless Fuel Management overrides (011, 025)", () => {
  const s = buildScenario("ordering");
  const waiting = s.orders.find((o) => !cleared(s, o))!;
  assert.ok(waiting, "the ordering moment has an order still waiting");
  const tried = play(s, { type: "PRINT_TAGS", ref: waiting.ref });
  assert.equal(tried.cylinders.filter((c) => c.campId === waiting.campId).length, 0);
  const forced = play(s, { type: "PLACE", campId: waiting.campId, erf: "ZZZ001", code: "ZZZ", address: "9 & B", from: "wrangler" }, { type: "APPROVE", ref: waiting.ref }, { type: "OVERRIDE", ref: waiting.ref, reason: "Paying on site" }, { type: "PRINT_TAGS", ref: waiting.ref });
  assert.ok(forced.cylinders.some((c) => c.campId === waiting.campId));
});

test("a change after the cut-off becomes a request for Fuel Management", () => {
  const s = buildScenario("event");
  // Tue 27 Apr 07:30: Wednesday is still open, today isn't.
  assert.equal(changeOpen(s, "Wed 28 Apr"), true);
  assert.equal(changeOpen(s, "Tue 27 Apr"), false);
  const asked = orderFor(s, "karoo-kombuis")!.changes.find((c) => c.state === "asked");
  assert.ok(asked, "Karoo Kombuis asked after Monday's cut-off");
  const late = play(s, { type: "SET_CLOCK", day: "Tue 27 Apr", minutes: 19 * 60 }, { type: "CHANGE_PLAN", ref: ref(s, "camp-404"), day: "Wed 28 Apr", slot: "am", counts: {}, who: "test" });
  assert.equal(orderFor(late, "camp-404")!.changes[0].state, "asked");
});

test("Ren's change waits on the phone until it reaches the wifi box", () => {
  const s = buildScenario("event");
  const row = (x: State) => orderFor(x, "camp-404")!.plan.find((r) => r.day === "Wed 28 Apr" && r.slot === "am");
  assert.equal(s.devices.gaslead.queue.length, 1);
  assert.equal(row(s), undefined, "the shared state doesn't have it yet");
  assert.ok(row(withQueue(s, "gaslead")), "the phone shows it");
  const synced = play(s, { type: "DEVICE_ONLINE", device: "gaslead", online: true });
  assert.equal(synced.devices.gaslead.queue.length, 0);
  assert.ok(row(synced));
});

test("a crew handover made offline counts only once the phone syncs", () => {
  let s = buildScenario("event");
  s = play(s, { type: "DEVICE_ONLINE", device: "crew", online: false });
  const id = s.cylinders.find((c) => c.campId === "camp-404" && c.state === "camp")!.id;
  s = play(s, { type: "CREW_HANDOVER", record: { campId: "camp-404", day: "Tue 27 Apr", slot: "am", delivered: [], collected: [{ id, seal: "empty" }], signedBy: "Ren Notfound", proof: "signature" } });
  assert.equal(s.cylinders.find((c) => c.id === id)!.state, "camp");
  assert.equal(withQueue(s, "crew").cylinders.find((c) => c.id === id)!.state, "collected");
  s = play(s, { type: "DEVICE_ONLINE", device: "crew", online: true });
  assert.equal(s.cylinders.find((c) => c.id === id)!.state, "collected");
  assert.equal(s.handovers.at(-1)!.synced, true);
});

test("the statement pays back deposits, and sealed gas less the fee (decisions 012 and 035)", () => {
  const s = buildScenario("settle");
  for (const o of s.orders) {
    const st = statement(s, o);
    const sum = st.lines.reduce((a, l) => a + l.amount, 0);
    assert.equal(sum, st.back, o.ref);
    assert.ok(st.back > 0, o.ref);
  }
  const ldi = statement(s, orderFor(s, "long-drop-inn")!);
  assert.ok(ldi.lines.some((l) => l.label.startsWith("Not back yet")), "two cylinders are still at The Long Drop Inn");
  const sealed = s.orders.find((o) => statement(s, o).lines.some((l) => l.label.startsWith("Handling fee")))!;
  assert.ok(statement(play(s, { type: "SET_FEE", pct: 10 }), sealed).back > statement(s, sealed).back, "a 10% fee pays back more than 15%");
});

test("the year closes only once every statement is signed off and refunded (decision 035)", () => {
  let s = buildScenario("settle");
  const one = s.orders[0].ref;
  assert.equal(orderFor(play(s, { type: "SIGN_OFF", ref: one }), s.orders[0].campId)!.signedOff, undefined, "Gas24 counts first");
  s = play(s, { type: "COUNT_RETURNS", counts: s.returns!.counts });
  s = play(s, { type: "REFUNDED", ref: one, reference: "x" });
  assert.equal(s.orders[0].refund, undefined, "a refund needs a sign-off");
  s = play(s, ...s.orders.map((o): Action => ({ type: "SIGN_OFF", ref: o.ref })));
  // Signed off: a later change to the fee doesn't touch it.
  const before = statement(s, s.orders[0]);
  assert.deepEqual(statement(play(s, { type: "SET_FEE", pct: 10 }), s.orders[0]), before);
  assert.notEqual(play(s, { type: "CLOSE_YEAR" }).phase, "closed");
  s = play(s, ...s.orders.map((o): Action => ({ type: "REFUNDED", ref: o.ref, reference: "x" })));
  assert.equal(refundsOpen(s).length, 0);
  assert.equal(play(s, { type: "CLOSE_YEAR" }).phase, "closed");
});

test("a cylinder's history follows it from tagging to Gas24 (decision 039)", () => {
  let s = buildScenario("settle");
  s = play(s, { type: "COUNT_RETURNS", counts: s.returns!.counts });
  const c = s.cylinders.find((x) => x.state === "gas24" && x.moves.some((m) => m.what.startsWith("Delivered")))!;
  assert.deepEqual(c.moves.map((m) => m.what.split(" ")[0]), ["Tagged", "Counted", "Delivered", "Collected", "Counted"]);
});

test("every signpost is on a screen, and points to a moment that exists", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : f.name === "page.tsx" ? [join(dir, f.name)] : []));
  const app = join(import.meta.dirname, "../src/app");
  for (const [id, sp] of Object.entries(SIGNPOSTS)) {
    const page = readFileSync(join(app, sp.href.split("?")[0], "page.tsx"), "utf8");
    assert.ok(page.includes(`<Signpost id="${id}"`), `${id} isn't on ${sp.href}`);
    assert.ok(SCENARIOS.some((x) => x.id === sp.scenario), id);
  }
  const used = files(app).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/<Signpost id="([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...new Set(used)].sort(), Object.keys(SIGNPOSTS).sort());
});

test("every cylinder still at the compound goes back to Gas24 sealed", () => {
  const s = buildScenario("settle");
  assert.equal(s.cylinders.filter((c) => c.state === "compound").length, 0);
  assert.ok(s.returns);
});

test("the demo clock moves through the delivery days", () => {
  assert.equal(nextDay(EDITION, "Tue 27 Apr"), "Wed 28 Apr");
  assert.equal(nextDay(EDITION, "Fri 30 Apr"), "Sat 1 May");
  assert.equal(nextDay(EDITION, "Mon 3 May"), undefined);
});

test("a question popover stays inside the window", () => {
  const view = { width: 400, height: 800 };
  const pop = { width: 320, height: 200 };
  // A tag near the right edge: the popover moves left to fit.
  assert.deepEqual(placePopover({ left: 360, top: 100, bottom: 120 }, pop, view), { left: 72, top: 124 });
  // A tag near the bottom: the popover opens above it.
  assert.deepEqual(placePopover({ left: 10, top: 700, bottom: 720 }, pop, view), { left: 10, top: 496 });
  // A tag at the left edge keeps a margin.
  assert.equal(placePopover({ left: 0, top: 100, bottom: 120 }, pop, view).left, 8);
});

test("a signpost's note stays inside the window, with its arrow on the pin", () => {
  const view = { width: 400, height: 800 };
  const note = { width: 320, height: 200 };
  // A pin near the right edge: the note moves left to fit, and its arrow follows the pin.
  assert.deepEqual(placeNote({ left: 330, right: 390, top: 100, bottom: 130 }, note, view), { left: 72, top: 140, side: "below", arrow: 288 });
  // A pin near the bottom: the note opens above it.
  assert.deepEqual(placeNote({ left: 170, right: 230, top: 700, bottom: 730 }, note, view), { left: 40, top: 490, side: "above", arrow: 160 });
  // A pin at the left edge: the note keeps a margin, and the arrow stays off its rounded corner.
  assert.deepEqual(placeNote({ left: 0, right: 20, top: 100, bottom: 130 }, note, view), { left: 8, top: 140, side: "below", arrow: 16 });
});
