const EDGE = 8;

/**
 * Where a popover goes: under its button, or above it when there is no room below, and
 * always inside the window. Fixed to the window, so a frame that clips its content
 * (the phone, the console, a table) can't cut it off.
 */
export function placePopover(btn: { left: number; top: number; bottom: number }, pop: { width: number; height: number }, view: { width: number; height: number }): { left: number; top: number } {
  const left = Math.max(EDGE, Math.min(btn.left, view.width - pop.width - EDGE));
  const below = btn.bottom + 4;
  const above = btn.top - 4 - pop.height;
  const top = below + pop.height <= view.height - EDGE || above < EDGE ? below : above;
  return { left, top: Math.max(EDGE, Math.min(top, view.height - pop.height - EDGE)) };
}

const ARROW_GAP = 10;
const ARROW_INSET = 16;

/**
 * Where a demo note (a signpost, components/ui.tsx) goes beside its pin: under it, or above it
 * when there is no room below, and always inside the window. `arrow` is how far from the note's
 * left edge its arrow sits, so the arrow points at the middle of the pin.
 */
export function placeNote(pin: { left: number; right: number; top: number; bottom: number }, note: { width: number; height: number }, view: { width: number; height: number }): { left: number; top: number; side: "below" | "above"; arrow: number } {
  const middle = (pin.left + pin.right) / 2;
  const left = Math.max(EDGE, Math.min(middle - note.width / 2, view.width - note.width - EDGE));
  const below = pin.bottom + ARROW_GAP;
  const above = pin.top - ARROW_GAP - note.height;
  const side = below + note.height <= view.height - EDGE || above < EDGE ? "below" : "above";
  const top = Math.max(EDGE, Math.min(side === "below" ? below : above, view.height - note.height - EDGE));
  const arrow = Math.max(ARROW_INSET, Math.min(middle - left, note.width - ARROW_INSET));
  return { left: Math.round(left), top: Math.round(top), side, arrow: Math.round(arrow) };
}
