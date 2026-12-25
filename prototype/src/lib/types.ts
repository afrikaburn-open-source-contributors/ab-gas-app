/* The demo's data model. A simplified copy of the scope pack's data model
   (docs/requirements/scope/02-data-model.md), changed where the decision records changed the
   rules: no top-ups (015), tie-on tags with no QR code (007), signing on the crew's device (032),
   no order limit (033), approval by what the gas is for (034), refunds only (035), Gas24's own
   prices (036), gas safety plans (037), the seven fields on a tag (038), every cylinder tracked
   by its tag (039), and the ERF, camp code and address from placement (040). */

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

/** Gas24's prices: being written, sent to Fuel Management, turned down by it, or locked (036). */
export type PriceState = "draft" | "sent" | "rejected" | "locked";

export type Slot = "am" | "pm";

export interface Edition {
  year: number;
  products: Product[];
  prices: PriceState;
  /** Why Fuel Management turned the prices down. */
  priceNote?: string;
  /** Per full cylinder delivered, in cents. */
  deliveryCharge: number;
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

/** Where a project stands, from placement (decision 040). */
export interface Placement {
  erf: string;
  code: string;
  address: string;
  from: "contributors" | "wrangler" | "lead";
  at: string;
  /** A Camp Lead's own entry waits for a wrangler to check it. */
  checked: boolean;
}

/** A camp as the Contributors App holds it (ENG-002). */
export interface Camp {
  id: string;
  name: string;
  kind: ProjectKind;
  leadId: string;
  /** Missing until the project is placed. */
  placement?: Placement;
}

/** What the gas is for (decision 034). Kitchen gas is approved automatically. */
export type GasUse = "kitchen" | "water" | "flame" | "other";

/** The gas safety plan a flame-effect project adds to its order (decision 037). The demo
 *  counts pictures; nothing is uploaded. */
export interface SafetyPlan {
  system: string;
  protection: string;
  equipment: string;
  photos: number;
  drawings: number;
  schematic: boolean;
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
  uses: GasUse[];
  useNote: string;
  safety?: SafetyPlan;
  plan: PlanRow[];
  gasLead: { name: string; email: string; phone: string; self: boolean };
  approval: Approval;
  approvedBy?: string;
  approvalNote?: string;
  payments: Payment[];
  /** Fuel Management let tags or deliveries go ahead unpaid (decision 011), with a reason. */
  override?: string;
  tagsPrinted: boolean;
  changes: OrderChange[];
  /** Gas24's own full invoice after the event (decisions 018 and 031). */
  invoice?: { at: string };
  /** Gas24 signs off the statement, then refunds it outside the app and records it (035). */
  signedOff?: { at: string; amount: number; lines: { label: string; amount: number }[] };
  refund?: { at: string; reference: string };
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
  /** Every move, oldest first (decision 039). */
  moves: { at: string; what: string }[];
}

export interface HandoverRecord {
  id: string;
  campId: string;
  day: string;
  slot: Slot;
  delivered: string[];
  collected: { id: string; seal: Seal }[];
  signedBy: string;
  /** Always taken on the crew's phone or tablet (decision 032). A photo when the signer won't sign. */
  proof: "signature" | "photo";
  at: string;
  /** Recorded on the crew phone; true once that phone has synced at the wifi box. */
  synced: boolean;
}

export interface Exception {
  id: string;
  campId: string;
  at: string;
  kind: "missed" | "access" | "damaged" | "leak" | "count" | "other";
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

export type DraftStep = "products" | "use" | "plan" | "contact" | "review";

export interface Draft {
  campId: string;
  step: DraftStep;
  lines: Counts;
  uses: GasUse[];
  useNote: string;
  safety: SafetyPlan;
  plan: PlanRow[];
  gasLead: { name: string; email: string; phone: string; self: boolean };
  terms: boolean;
}

export interface State {
  version: 2;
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
  demo: { auth: boolean; theme: "light" | "dark" | "onsite"; signposts: boolean; feePct: 10 | 15 };
}
