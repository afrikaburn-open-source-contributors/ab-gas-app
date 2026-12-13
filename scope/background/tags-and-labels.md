# 02 — Cylinder tags: format and print file

> **Background.** This was the first-pass note (23 Nov 2026). The build scope in the folder above supersedes it; where they disagree, the spec wins.

**Answers Graeme's question:** "What format do they wish to print the sticker tags for each gas bottle, or
does that not matter? Can we print any size sticker?"

## Short answer

**Yes, the app can produce a print file at any size.** The size should follow Gas24's printer and label stock,
not the other way round. What does matter is that four things are agreed before developers build the print
file:

1. **Sticker or tie-on tag?**
2. **What prints them** (label printer, office laser printer, or handwritten)?
3. **The size** (any size from about 100 × 50 mm upwards works).
4. **Who makes tags for top-up cylinders during the event**, when Gas24's yard is far away (see below). This
   one matters more than size.

## What goes on each tag

| Field | Example | Why |
|---|---|---|
| Camp code and cylinder number, **large** | **DHA 3/10** | Readable from a couple of metres when loading the bakkie |
| Camp name | The Department of Homely Affairs | Human check |
| Gas and size | LPG · 19 kg | LPG and propane must not get mixed up. **Proposed:** propane printed in a solid black band |
| ERF / address | ERF DHA · 8ish & F | Delivery without a lookup |
| QR code (**Proposed**) | encodes `AB27-DHA-003` | Fuel Management scans it offline to receive, load, deliver and collect. Much faster and fewer typos than ticking lists |
| Cylinder ID in text | AB27-DHA-003 | Fallback if the QR is damaged |

```
┌──────────────────────────────────────────┐
│ DHA  3/10                    ▄▄▄▄▄▄▄▄    │
│ The Department of Homely     █ QR   █    │
│ Affairs                      █ code █    │
│ LPG · 19 kg                  ▀▀▀▀▀▀▀▀    │
│ ERF DHA · 8ish & F       AB27-DHA-003    │
└──────────────────────────────────────────┘
        about 100 × 70 mm
```

If tags are handwritten, everything still works without the QR code: Fuel Management types "DHA 3" to find
the cylinder. It's just slower at receiving and loading.

## Recommendation (to agree with Gas24 and Fuel Management)

- **Size:** about 100 × 70 mm (any size from 100 × 50 mm fits this layout).
- **Material:** weatherproof synthetic label (polypropylene or polyester), not paper. **Avoid direct-thermal
  paper labels** (the kind courier printers use without a ribbon): they darken and fade in heat and sun, and the
  Tankwa is hot. Thermal-transfer (with a ribbon) or laser-printed synthetic labels hold up.
- **Sticker vs tie-on:** Gas24 should choose. Stickers are cheaper; a tie-on tag on the cylinder collar is easy
  to remove after the event and doesn't leave glue on Gas24's cylinders.
- **The app produces three outputs**, so whoever prints can use what suits them:
  1. A PDF with one tag per page at the agreed size, for any label printer.
  2. A PDF of A4 sheets (for example 8 tags per sheet) for an office laser printer and synthetic A4 label sheets.
  3. A CSV (spreadsheet) of the same data, for Gas24's own label software or for writing tags by hand.
- Tags are **sorted by camp, then number**, with a one-page summary per camp so Gas24 can collate.

## Top-up cylinders during the event

Gas24 tags the first order before the event. Top-ups ordered during the event can't be tagged in Gas24's yard.
Three options:

| Option | How it works | Trade-off |
|---|---|---|
| **A. Spare tags (Proposed baseline)** | Gas24 brings extra cylinders with **spare tags**: a QR and ID but no camp yet. When Fuel Management loads one for a camp, they scan it, the app assigns it to the camp's next number (11/14), and they write the camp code on the tag with a marker | No printer or power needed. Slightly less tidy |
| **B. Label printer at the compound** | A small battery-powered label printer prints a full tag from the Fuel Management device, offline | Tidiest. One more device to charge and keep dust-free |
| **C. Handwritten** | Fuel Management writes the tag by hand | Works always. No scanning for these cylinders |

**Suggestion:** plan for A, add B if Fuel Management is keen to run a printer.

## What we need back

1. Sticker or tie-on, and who prints (Gas24 or Fuel Management).
2. The printer or label stock they have, and its label size.
3. Whether they want a QR code (we recommend it).
4. Which top-up option (A, B or C).
