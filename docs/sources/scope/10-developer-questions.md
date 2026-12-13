# 10 — Questions for the developer

Please answer these, or come back with your view, before starting M1. Where you disagree with something in the
spec, say so. The goal is a build that a volunteer team can keep running.

## Platform
1. **Shared spine** (S2): can this app use the Quagga Portal's login, camps, ERFs and roles from day one, or
   should it start with a camp import and switch later? What would switching later cost?
2. **Supplier accounts** (S4): can Gas24's login live in the Portal's Suppliers app, with the Gas App adding
   its two roles?
3. **One field app for Containers and Gas** (S1): is it realistic to build the crew app as a second view in the
   Container App's driver app? What would you share (sign-in, offline queue, sync, scanning, signatures, photo
   upload) and what stays separate?
4. **Stack, hosting and data location:** your proposal, and any POPIA concerns (bank details especially).

## On-site and offline
5. **Installable web app or native?** Cover: QR scanning offline with the phone camera (speed in sun and dust),
   iOS clearing stored data, staying signed in 14+ days offline, signatures and photos, distribution. Your
   recommendation, and a **one-week spike** to prove it before M5. If S1 goes ahead, one spike for both apps.
6. **Offline queue and sync:** unique action IDs, device times, exactly-once on the server, conflicts per
   [`03`](03-status-rules.md) track C. How will you test a multi-day offline crew phone, and two phones scanning
   the same cylinder?
7. **Offline 100 kg check:** the crew's phone has to calculate held kg from its own copy. How do you keep that
   copy right through a day of swaps on two vehicles?
8. **Download size:** every camp and every cylinder on every crew phone, under 2 MB. Realistic?

## Tags and printing
9. **Tag PDFs:** generating 100 × 70 mm labels and A4 sheets of 8 that print true to size from a browser, or
   server-side PDF? Which QR library, and what error-correction level for dusty, scratched tags?
10. **Label printers:** if Gas24 or Fuel Management uses a thermal-transfer label printer (⚠ G4, option B for
    top-ups), what would printing from a phone, offline, take?

## Money
11. **Gas24's gateway** (⚠ G1): once Gas24 shares its API, what does confirming payments and refunding cards
    involve? Until then, is the bank-statement CSV matching in [`07`](07-gas24.md) §7.4 worth building, or is
    marking by hand enough?
12. **Statements:** they're calculated from the cylinder log. Would you store statement lines, recalculate
    them on the fly until sign-off, or both? (They must not change after sign-off.)
13. **Bank details:** how will you encrypt them, limit who can see them, and prove they're deleted?

## Email
14. Which provider? Can we send from an AfrikaBurn domain? How will you handle bounces?

## Plan
15. **Estimates** for each milestone (M1–M6 in the [README](README.md)). Given the event date (⚠ G14), what
    would you cut or defer first? (Candidates: CSV payment matching, planned top-ups, the demand grid, Gas24
    scanning returns, the compound count.)
16. Anything here that looks over-engineered for a volunteer project?
