import { test } from "node:test";
import assert from "node:assert/strict";
import { rand } from "../src/lib/format.ts";
import { placePopover } from "../src/lib/popover.ts";
import { reducer, withQueue, withinOrder, type Action } from "../src/lib/reducer.ts";
import { buildScenario, SCENARIOS } from "../src/lib/scenarios.ts";
import { EDITION, seed } from "../src/lib/seed.ts";
import {
  changeOpen,
  cleared,
  heldKg,
  nextDay,
  orderFor,
  orderTotals,
  planPeakKg,
  statement,
  stopCheck,
} from "../src/lib/model.ts";
import type { State } from "../src/lib/types.ts";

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

test("an order's total is gas, deposits and a delivery charge per cylinder, less the camp's credit", () => {
  // Two LPG 9 kg and six LPG 19 kg, as Camp 404 orders in the demo.
  const t = orderTotals(EDITION, { lpg9: 2, lpg19: 6 });
  assert.equal(t.gas, 2 * 320_00 + 6 * 640_00);
  assert.equal(t.deposits, 2 * 450_00 + 6 * 750_00);
  assert.equal(t.delivery, 8 * EDITION.deliveryCharge);
  assert.equal(rand(t.total), "R 10 360");
  assert.equal(orderTotals(EDITION, { lpg9: 2, lpg19: 6 }, 544_00).total, t.total - 544_00);
});

test("ordering can't open until Gas24 confirms its prices", () => {
  const s = play(seed(), { type: "OPEN_ORDERING" });
  assert.equal(s.phase, "setup");
  assert.equal(play(s, { type: "CONFIRM_PRICES" }, { type: "OPEN_ORDERING" }).phase, "ordering");
});

test("a day plan over 100 kg can't be placed, own cylinders included (decisions 003 and 019)", () => {
  let s = play(seed(), { type: "CONFIRM_PRICES" }, { type: "OPEN_ORDERING" }, { type: "DRAFT_START", campId: "dust-bunnies" });
  const own = [{ id: "own-lpg-48", label: "LPG", kg: 48, qty: 1 }];
  // 48 kg of the camp's own plus three 19 kg at once is 105 kg.
  const plan = [{ day: "Fri 23 Apr", slot: "am" as const, counts: { lpg19: 3 } }];
  assert.equal(planPeakKg(s.edition, own, plan), 105);
  s = play(s, { type: "DRAFT_UPDATE", patch: { lines: { lpg19: 3 }, own, plan, terms: true } }, { type: "PLACE_ORDER" });
  assert.equal(orderFor(s, "dust-bunnies"), undefined);
  // Split across two visits it fits: the second visit swaps for the first.
  const split = [{ day: "Fri 23 Apr", slot: "am" as const, counts: { lpg19: 2 } }, { day: "Mon 26 Apr", slot: "am" as const, counts: { lpg19: 1 } }];
  s = play(s, { type: "DRAFT_UPDATE", patch: { plan: split } }, { type: "PLACE_ORDER" });
  assert.ok(orderFor(s, "dust-bunnies"));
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
  const forced = play(s, { type: "APPROVE", ref: waiting.ref }, { type: "OVERRIDE", ref: waiting.ref, reason: "Paying on site" }, { type: "PRINT_TAGS", ref: waiting.ref });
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

test("the crew can't leave a camp over 100 kg at a stop (decision 019)", () => {
  const s = play(buildScenario("event"), { type: "DEVICE_ONLINE", device: "crew", online: true });
  const campId = "camp-404";
  const held = heldKg(s, campId);
  // Deliver every cylinder still at the compound for Camp 404 at once.
  const compound = s.cylinders.filter((c) => c.campId === campId && c.state === "compound").map((c) => c.id);
  const check = stopCheck(s, campId, [], compound);
  assert.equal(check.ok, false, `${check.after} kg`);
  const after = play(s, { type: "CREW_HANDOVER", record: { campId, day: "Tue 27 Apr", slot: "am", delivered: compound, collected: [], signedBy: "test", signedOn: "tablet" } });
  assert.equal(heldKg(after, campId), held);
});

test("a crew handover made offline counts only once the phone syncs", () => {
  let s = buildScenario("event");
  s = play(s, { type: "DEVICE_ONLINE", device: "crew", online: false });
  const id = s.cylinders.find((c) => c.campId === "camp-404" && c.state === "camp")!.id;
  s = play(s, { type: "CREW_HANDOVER", record: { campId: "camp-404", day: "Tue 27 Apr", slot: "am", delivered: [], collected: [{ id, seal: "empty" }], signedBy: "Ren Notfound", signedOn: "tablet" } });
  assert.equal(s.cylinders.find((c) => c.id === id)!.state, "camp");
  assert.equal(withQueue(s, "crew").cylinders.find((c) => c.id === id)!.state, "collected");
  s = play(s, { type: "DEVICE_ONLINE", device: "crew", online: true });
  assert.equal(s.cylinders.find((c) => c.id === id)!.state, "collected");
  assert.equal(s.handovers.at(-1)!.synced, true);
});

test("the statement pays back deposits, and sealed gas less the 15% fee (decision 012)", () => {
  const s = buildScenario("settle");
  for (const o of s.orders) {
    const st = statement(s, o);
    const sum = st.lines.reduce((a, l) => a + l.amount, 0);
    assert.equal(sum, st.back, o.ref);
    assert.ok(st.back > 0, o.ref);
  }
  const ldi = statement(s, orderFor(s, "long-drop-inn")!);
  assert.ok(ldi.lines.some((l) => l.label.startsWith("Not back yet")), "two cylinders are still at The Long Drop Inn");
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
