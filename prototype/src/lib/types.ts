/* The demo's data model. A simplified copy of the scope pack's data model
   (docs/requirements/scope/02-data-model.md), changed where Graeme's answers of 14 Dec 2026
   changed the rules: no top-ups (decision 015), own cylinders count (003), the limit blocks
   everywhere (019), tie-on tags with no QR code (007), AfrikaBurn approves purchases (025). */

export type ProductId = "lpg9" | "lpg19" | "pro9" | "pro19";

export interface Product {
  id: ProductId;
  label: string;
  short: string;
  kg: number;
  /** Gas price per cylinder, in cents. */
  gas: number;
  /** Deposit per cylinder, in cents. Refunded when the cylinder goes back to Gas24. */
  deposit: number;
}

export type Phase = "setup" | "ordering" | "locked" | "operations" | "settling" | "closed";

export type Slot = "am" | "pm";

export interface Edition {
  year: number;
  products: Product[];
  pricesConfirmed: boolean;
  /** Per full cylinder delivered, in cents. */
  deliveryCharge: number;
  /** Taken from the gas credit for a sealed-full cylinder (decision 012, G17). */
  creditFeePct: number;
  limitKg: number;
  orderingOpens: string;
  orderingCloses: string;
  paymentDeadline: string;
  firstDelivery: string;
  finalCollection: string;
  /** Delivery days, "Fri 23 Apr" to "Mon 3 May". */
  days: string[];
  /** Changes to tomorrow's numbers close at this time the day before (G7, proposed). */
  cutoff: string;
  sparesPerCamp: number;
  sparePool: number;
}

export type ProjectKind = "Theme camp" | "Artwork" | "Mutant vehicle";

export interface Person {
  id: string;
  name: string;
  email: string;
  phone: string;
}

/** A camp as the Contributors App holds it (ENG-002). The Gas App reads it, never copies it. */
export interface Camp {
  id: string;
  name: string;
  code: string;
  kind: ProjectKind;
  erf: string;
  leadId: string;
  /** Credit carried from 2026 at Gas24 (G12 open), in cents. */
  credit: number;
}

/** A camp's own cylinder, declared when ordering. It counts toward 100 kg (decision 003). */
export interface OwnCylinder {
  id: string;
  label: string;
  kg: number;
  qty: number;
}

/** How many full cylinders of each product arrive on one visit. */
export type Counts = Partial<Record<ProductId, number>>;

export interface PlanRow {
  day: string;
  slot: Slot;
  counts: Counts;
}

export type Approval = "pending" | "approved" | "declined";

export interface Payment {
  amount: number;
  method: "Gateway" | "EFT";
  reference: string;
  date: string;
}

export interface Order {
  ref: string;
  campId: string;
  placedAt: string;
  lines: Counts;
  own: OwnCylinder[];
  plan: PlanRow[];
  gasLead: { name: string; email: string; phone: string; self: boolean };
  refundPref: "refund" | "credit";
  approval: Approval;
  approvedBy?: string;
  approvalNote?: string;
  payments: Payment[];
  /** Fuel Management let tags or deliveries go ahead unpaid (decision 011), with a reason. */
  override?: string;
  tagsPrinted: boolean;
  changes: OrderChange[];
}

export interface OrderChange {
  id: string;
  at: string;
  who: string;
  what: string;
  /** "asked" changes wait for Fuel Management (after the cut-off). */
  state: "made" | "asked" | "accepted" | "declined";
  day?: string;
  slot?: Slot;
  counts?: Counts;
}

export type CylState = "ordered" | "tagged" | "compound" | "camp" | "collected" | "gas24";
export type Seal = "sealed" | "part" | "empty";

export interface Cylinder {
  id: string;
  campId: string;
  product: ProductId;
  /** Tag number and total, "DHA 3/6". A spare has no total. */
  n: number;
  of?: number;
  spare: boolean;
  state: CylState;
  seal?: Seal;
  deliveredAt?: string;
  collectedAt?: string;
}

export interface HandoverRecord {
  id: string;
  campId: string;
  day: string;
  slot: Slot;
  delivered: string[];
  collected: { id: string; seal: Seal }[];
  signedBy: string;
  signedOn: "tablet" | "camp phone";
  at: string;
  /** Recorded on the crew phone; true once that phone has synced at the wifi box. */
  synced: boolean;
}

export interface Exception {
  id: string;
  campId: string;
  at: string;
  kind: "over_limit" | "missed" | "no_empties" | "count";
  note: string;
  resolved?: string;
}

export interface ReturnCount {
  product: ProductId;
  expected: number;
  counted: number;
  photos: number;
  note: string;
}

export interface Load {
  at: string;
  counts: Counts;
  received?: string;
}

export interface Email {
  id: string;
  at: string;
  to: string;
  subject: string;
  body: string;
}

export type DeviceId = "gaslead" | "crew";

export type QueuedApply =
  | { kind: "handover"; record: HandoverRecord }
  | { kind: "change"; ref: string; day: string; slot: Slot; counts: Counts; who: string }
  | { kind: "exception"; exception: Exception };

export interface QueuedAction {
  id: string;
  at: string;
  what: string;
  apply: QueuedApply;
}

export interface Device {
  online: boolean;
  lastSync: string;
  queue: QueuedAction[];
}

export interface Clock {
  day: string;
  minutes: number;
}

export interface LogEntry {
  at: string;
  who: string;
  what: string;
}

export type DraftStep = "products" | "own" | "plan" | "contact" | "review";

export interface Draft {
  campId: string;
  step: DraftStep;
  lines: Counts;
  own: OwnCylinder[];
  plan: PlanRow[];
  gasLead: { name: string; email: string; phone: string; self: boolean };
  refundPref: "refund" | "credit";
  terms: boolean;
}

export interface State {
  version: 1;
  scenario: string;
  clock: Clock;
  phase: Phase;
  edition: Edition;
  people: Record<string, Person>;
  camps: Camp[];
  orders: Order[];
  cylinders: Cylinder[];
  handovers: HandoverRecord[];
  exceptions: Exception[];
  load?: Load;
  returns?: { at: string; counts: ReturnCount[]; confirmed?: string };
  /** Fuel Management's run plan: which visits a run carries (decision 027, proposed). Key: day|slot|campId, value: run name. */
  runs: Record<string, string>;
  emails: Email[];
  devices: Record<DeviceId, Device>;
  activeCampId: string;
  draft?: Draft;
  log: LogEntry[];
  seq: number;
  demo: { auth: boolean; theme: "light" | "dark" | "onsite"; signOn: "tablet" | "camp phone" };
}
