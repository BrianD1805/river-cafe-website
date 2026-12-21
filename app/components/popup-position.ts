export type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
export type PopupPlacement = "right" | "below" | "above";

// All coordinates are relative to the viewport used by position:fixed.
export function popupPosition(anchor: Box, bounds: Box, requestedWidth: number, naturalHeight: number, preferRight: boolean) {
  const gap = 8;
  const margin = 8;
  const leftLimit = bounds.left + margin, rightLimit = bounds.right - margin;
  const topLimit = bounds.top + margin, bottomLimit = bounds.bottom - margin;
  const availableHeight = Math.max(0, bottomLimit - topLimit);
  const width = Math.max(0, Math.min(requestedWidth, rightLimit - leftLimit));
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  if (preferRight && anchor.right + gap + width <= rightLimit) {
    const height = Math.min(naturalHeight, availableHeight);
    return { placement: "right" as const, width, left: anchor.right + gap, top: clamp(anchor.top, topLimit, bottomLimit - height), maxHeight: availableHeight };
  }
  const below = Math.max(0, bottomLimit - anchor.bottom - gap);
  const above = Math.max(0, anchor.top - gap - topLimit);
  const placement: PopupPlacement = below >= naturalHeight || below >= above ? "below" : "above";
  const room = placement === "below" ? below : above;
  const height = Math.min(naturalHeight, room);
  return {
    placement, width, left: clamp(anchor.left, leftLimit, rightLimit - width),
    top: placement === "below" ? anchor.bottom + gap : anchor.top - gap - height,
    maxHeight: room,
  };
}
