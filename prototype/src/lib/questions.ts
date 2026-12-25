/* Open product questions and proposals for the Gas App, from the decisions record
   (docs/requirements/decisions-record.md) as it stood on 23 Dec 2026. Status and answer come
   from Graeme's product forms of 14 Dec 2026, his demo feedback of 20 Dec and his answers of 22 Dec; "decision" is the repo's decision record.
   Answered questions are kept so a screen can show which decision a rule comes from. */

export type QStatus = "answered" | "partly" | "open";

export interface Question {
  title: string;
  question: string;
  status?: QStatus;
  answer?: string;
  decision?: string;
}

const RAW: Record<string, string[]> = {
  G1: ["Gas24's payment gateway", "Gas24's API: documentation, test access, how payments are confirmed, refunds and reversals, foreign cards.", "open", "Not answered yet. Until Gas24's API is confirmed, Gas24 marks payments and refunds by hand (tracked mode). The gateway must take foreign cards.", "Decision 004 (accepted)"],
  G2: ["Invoices", "Does the app make the invoice, or does Gas24 upload its own? When?", "answered", "Gas24 uploads its own invoices, with VAT, and gives every camp a full invoice after the event.", "Decisions 018 and 031 (accepted)"],
  G3: ["Who can order", "Theme camps only, or artworks and mutant vehicles too?", "answered", "Every kind of project can order gas.", "Decision 017 (accepted)"],
  G4: ["Tags", "Sticker or tie-on, who prints, QR code or not, spares.", "answered", "Tie-on tags, printed by Gas24, with no QR code. Each camp gets 4 spares, and Fuel Management keeps a pool of 40.", "Decision 007 (accepted)"],
  G5: ["Gas24's load", "How long before the first delivery does Gas24 bring the stock? How many loads? Can Fuel Management call for more during the event?", "partly", "Proposed: one load, 12 to 24 hours before the first delivery. Fuel Management hasn't confirmed it.", "Decision 028 (proposed)"],
  G6: ["The 100 kg rule", "Does the app limit how much gas a camp orders or receives?", "answered", "No. A project orders as much as it needs. No more than 100 kg may be stored together on site, and Fuel Management's gas team arranges that with each camp.", "Decision 033 (accepted)"],
  G7: ["Deliveries", "Days, slots, cut-offs, vehicles, who owns the daily schedule, and whether a missed stop moves on by itself.", "partly", "Proposed: a morning and an afternoon slot each day, and Fuel Management owns the run plan. A missed stop is rescheduled by Fuel Management. The cut-off time (18:00 the day before, in this demo) isn't set yet.", "Decision 027 (proposed)"],
  G8: ["Gas on site", "How do camps get more gas on site, with no signal?", "answered", "There are no top-ups. The camp orders everything up front, Fuel Management holds it at the compound, and the camp sets its daily numbers. The Camp Lead changes the next day's numbers at the wifi box; after the cut-off Fuel Management decides.", "Decision 015 (accepted)"],
  G10: ["Cylinders not returned", "What happens to a cylinder that isn't back by the return deadline?", "answered", "A camp can return a cylinder to Gas24 at any time for its deposit, also after the event. Fuel Management still chases cylinders until the deadline.", "Decision 016 (accepted)"],
  G11: ["Returns", "How does Gas24 confirm what came back, and whose count wins?", "answered", "Gas24 counts returns by product. A difference is settled case by case, with photos.", "Decision 024 (accepted)"],
  G12: ["Credit or refund", "Can a camp keep what it's owed as credit for next year?", "answered", "No credit carries over. Every camp is refunded, and every refund is closed out within the year.", "Decision 035 (accepted)"],
  G13: ["Unpaid orders", "After the payment deadline: no tags and no delivery, or deliver and invoice?", "answered", "No tags and no deliveries for unpaid orders. Fuel Management can let a named camp go ahead, with a reason.", "Decision 011 (accepted)"],
  G14: ["2027 dates", "Event dates, ordering window, lock date, payment deadline, first delivery and final collection. Every date here is an example.", "partly", "Proposed: ordering 1 Mar to 13 Apr, payment by 13 Apr, first deliveries 23 Apr, final collection and return deadline 3 May. The event dates and lock date are still to confirm.", "Decision 030 (proposed)"],
  G15: ["Signal at the compound", "Is there signal at the Fuel Management compound?", "answered", "No. The crew syncs at the central wifi box.", "Decision 023 (accepted)"],
  G17: ["The handling fee and transport", "Is the fee on unused sealed gas 10% or 15%? Does the transport charge mean the order's delivery charge, or a further charge for taking the cylinder back?", "partly", "Gas24 refunds unused sealed gas less a handling fee, and charges for the transport. The brief says 15%; Graeme answered yes to 15% and then wrote 10%. The demo starts at 15% and lets you try 10%.", "Decision 035 (accepted, figures to confirm)"],
  G19: ["ERF, camp code and address", "Where do they come from?", "answered", "From placement: automatically from the Contributors App if possible, otherwise a theme camp wrangler enters them, or the Camp Lead once placement gives them out.", "Decision 040 (accepted)"],
  G20: ["Products", "Which sizes and gases?", "partly", "LPG 9 kg and 19 kg, and propane. Still open: which propane sizes. The demo shows propane 9 kg and 19 kg.", "Decision 021 (accepted)"],
  G21: ["Gas terms", "The wording of the terms camps accept when ordering, and who owns it.", "partly", "The project lead owns the gas terms. The wording isn't written yet: the demo's is a placeholder.", "Decision 026 (accepted)"],
  AB: ["AfrikaBurn approval", "What does AfrikaBurn check before a gas order is accepted?", "answered", "What the gas is for. Kitchen gas is approved automatically. For flame effects, AfrikaBurn checks in with the project and makes sure it has planned its gas sign-off. Who approves is still open (RQ8).", "Decisions 025 and 034 (accepted)"],
  S1: ["One field app", "Build the crew's phone app as a view in the Container App's driver app?", "open", "Recommended in the scope pack, for the platform meeting (Ryan, Graeme, Stefan, Fin). The demo's crew phone works the same way as the container driver's."],
  S2: ["The shared spine", "What the Quagga Portal exposes (login, camps, ERFs, roles, supplier accounts) and by when.", "partly", "Login and camp data come from the Contributors App (ENG-002). If the link isn't ready, the ERF, code and address are entered by hand (decision 040). What else it exposes, and by when, is open."],
  S4: ["Gas24's login", "A supplier account in the Quagga Portal's Suppliers app, with two roles: orders and tags, and finance.", "open", "Proposed in the scope pack. Nobody has confirmed it."],
  RQ3: ["Where the camp signs", "Whose device does the Camp Gas Lead sign on?", "answered", "Always the crew's phone or tablet, at the camp and offline, never their own. If they won't sign, the crew takes a photo.", "Decision 032 (accepted)"],
  RQ4: ["Changing an order", "Can an order change after it's placed? Graeme's form says amounts can't change once ordered; the brief lets orders change until the lock date.", "open", "Not decided. The demo lets the camp change its daily numbers but not how many cylinders it ordered."],
  RQ5: ["What the crew checks", "Tags have no QR code, but the pack has the crew scan cylinders. How does the crew record a tag quickly?", "partly", "Every cylinder is tracked by its tag label. How the crew records it is still open: the demo has them tick tags by number, such as DHA 3/8.", "Decision 039 (accepted)"],
  RQ6: ["Extra Gas24 stock", "Can Gas24 give a camp extra stock on site? The camp signs, Fuel Management adds it and Gas24 invoices it separately.", "open", "Graeme wants this confirmed with Gas24 and talked through in a meeting. Not in the demo."],
  RQ8: ["Who approves, and what", "Who approves orders, can they reduce or reject one, and which uses besides a kitchen are approved automatically?", "open", "Not decided. In the demo everything except a kitchen waits for AfrikaBurn staff, who approve or decline.", "Decision 034 (accepted)"],
  RQ9: ["Gas24's prices", "Who can reject Gas24's prices, and who sets the deposits?", "open", "Graeme wrote 'we can reject them'. The requirements take 'we' as Fuel Management, which also sets the deposits.", "Decision 036 (accepted)"],
  RQ10: ["Flame effects", "Does anything besides flame effects need a gas safety plan? Does the app record the fire safety officer's sign-off at the event?", "open", "Not decided. The demo asks for a plan only for flame effects, and doesn't record the sign-off.", "Decision 037 (accepted)"],
  RQ11: ["When placement is done", "Tags show the ERF and address. What if placement isn't done when Gas24 prints them?", "open", "Not decided. In the demo an order's tags wait until its project is placed.", "Decision 040 (accepted)"],
  P: ["Proposed", "Drafted for this demo as a proposal. Needs a yes from the product owners."],
};

export const QUESTIONS: Record<string, Question> = Object.fromEntries(
  Object.entries(RAW).map(([code, [title, question, status, answer, decision]]) => [
    code,
    { title, question, status: status as QStatus | undefined, answer, decision },
  ]),
);

export const Q_STATUS_LABEL: Record<QStatus, string> = { answered: "Answered", partly: "Partly answered", open: "Still open" };
