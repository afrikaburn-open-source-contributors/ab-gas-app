/* The demo's starting point: the 2027 edition in setup, before ordering opens. Every person,
   camp and number is made up (AGENTS.md: the fixed cast). Prices are the examples from the
   scope pack's 07-gas24.md, not Gas24's 2027 price list. */

import type { Camp, Edition, Person, Product, State } from "./types.ts";

export const STORAGE_KEY = "ab-gas-demo-v2";

export const PRODUCTS: Product[] = [
  { id: "lpg9", label: "LPG 9 kg", short: "LPG 9", kg: 9, gas: 32_000, deposit: 45_000 },
  { id: "lpg19", label: "LPG 19 kg", short: "LPG 19", kg: 19, gas: 64_000, deposit: 75_000 },
  { id: "pro9", label: "Propane 9 kg", short: "Pro 9", kg: 9, gas: 36_000, deposit: 45_000 },
  { id: "pro19", label: "Propane 19 kg", short: "Pro 19", kg: 19, gas: 72_000, deposit: 75_000 },
];

/** Delivery days of the 2027 edition (decision 030, proposed). */
export const DAYS = ["Fri 23 Apr", "Sat 24 Apr", "Sun 25 Apr", "Mon 26 Apr", "Tue 27 Apr", "Wed 28 Apr", "Thu 29 Apr", "Fri 30 Apr", "Sat 1 May", "Sun 2 May", "Mon 3 May"];

export const EDITION: Edition = {
  year: 2027,
  products: PRODUCTS,
  prices: "draft",
  deliveryCharge: 6_000,
  orderingOpens: "Mon 1 Mar",
  orderingCloses: "Tue 13 Apr",
  paymentDeadline: "Tue 13 Apr",
  firstDelivery: "Fri 23 Apr",
  finalCollection: "Mon 3 May",
  days: DAYS,
  cutoff: "18:00",
  sparesPerCamp: 4,
  sparePool: 40,
};

export const PEOPLE: Record<string, Person> = {
  alice: { id: "alice", name: "Alice Hatter", email: "alice@example.com", phone: "+27 00 000 0001" },
  ren: { id: "ren", name: "Ren Notfound", email: "ren@example.com", phone: "+27 00 000 0002" },
  kim: { id: "kim", name: "Kim van Zyl", email: "kim@example.com", phone: "+27 00 000 0003" },
  jabu: { id: "jabu", name: "Jabu", email: "jabu@example.com", phone: "+27 00 000 0004" },
  kk: { id: "kk", name: "Karoo Kombuis lead", email: "kombuis@example.com", phone: "+27 00 000 0011" },
  db: { id: "db", name: "Dust Bunnies lead", email: "bunnies@example.com", phone: "+27 00 000 0012" },
  ldi: { id: "ldi", name: "Long Drop Inn lead", email: "longdrop@example.com", phone: "+27 00 000 0013" },
  vvc: { id: "vvc", name: "Vuurvlieg lead", email: "vuurvlieg@example.com", phone: "+27 00 000 0014" },
  ss: { id: "ss", name: "Stofpad Saloon lead", email: "stofpad@example.com", phone: "+27 00 000 0015" },
};

/** No project is placed yet when the year starts: the ERF, camp code and address come later (040). */
export const CAMPS: Camp[] = [
  { id: "camp-404", name: "Camp 404", kind: "Theme camp", leadId: "alice" },
  { id: "karoo-kombuis", name: "Karoo Kombuis", kind: "Theme camp", leadId: "kk" },
  { id: "dust-bunnies", name: "Dust Bunnies", kind: "Theme camp", leadId: "db" },
  { id: "long-drop-inn", name: "The Long Drop Inn", kind: "Theme camp", leadId: "ldi" },
  { id: "vuurvlieg", name: "Vuurvlieg Collective", kind: "Artwork", leadId: "vvc" },
  { id: "stofpad-saloon", name: "Stofpad Saloon", kind: "Mutant vehicle", leadId: "ss" },
];

/** What placement gives each project, used by the moments after placement. */
export const PLACED: Record<string, { erf: string; code: string; address: string }> = {
  "camp-404": { erf: "DHA005", code: "DHA", address: "8ish & F" },
  "karoo-kombuis": { erf: "KK002", code: "KK", address: "4 & C" },
  "dust-bunnies": { erf: "DB011", code: "DB", address: "6ish & D" },
  "long-drop-inn": { erf: "LDI003", code: "LDI", address: "9 & B" },
  vuurvlieg: { erf: "VVC004", code: "VVC", address: "Binnekring, 7" },
  "stofpad-saloon": { erf: "SS007", code: "SS", address: "3 & E" },
};

export function seed(): State {
  return {
    version: 2,
    scenario: "setup",
    clock: { day: "Mon 15 Feb", minutes: 9 * 60 },
    phase: "setup",
    edition: structuredClone(EDITION),
    people: structuredClone(PEOPLE),
    camps: structuredClone(CAMPS),
    orders: [],
    cylinders: [],
    handovers: [],
    exceptions: [],
    runs: {},
    emails: [],
    devices: {
      gaslead: { online: false, lastSync: "", queue: [] },
      crew: { online: false, lastSync: "", queue: [] },
    },
    activeCampId: "camp-404",
    log: [],
    seq: 1,
    demo: { auth: false, theme: "light", signposts: true, feePct: 15 },
  };
}
